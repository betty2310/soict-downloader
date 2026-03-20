import mime from "mime";
import { createReadStream } from "node:fs";
import { mkdtemp, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { nanoid } from "nanoid";
import { create as contentDisposition } from "content-disposition-header";

import Store from "../store/store.js";
import { env } from "../config.js";

const localYTCache = new Store("local-ytdlp");
const failedStatusCodes = new Set([400, 401, 403, 404]);
const defaultMaxHeight = 480;

const localYtDlpEnabled = () => env.youtubeLocalYtdlp;

export const shouldUseLocalYtDlp = (host, params) => {
    return localYtDlpEnabled()
        && host === "youtube"
        && params.downloadMode !== "audio"
        && params.downloadMode !== "mute";
}

export const createLocalYtDlpURL = async (request) => {
    const id = nanoid();

    await localYTCache.set(id, JSON.stringify({
        ...request,
        url: request.url.toString(),
    }), env.streamLifespan);

    const url = new URL("/yt-dlp-local", env.apiURL);
    url.searchParams.set("id", id);

    return url.toString();
}

const getStoredRequest = async (id) => {
    if (typeof id !== "string" || id.length !== 21) {
        return;
    }

    const cached = await localYTCache.get(id);
    if (!cached || typeof cached !== "string") {
        return;
    }

    try {
        return JSON.parse(cached);
    } catch {}
}

const getMaxHeight = (videoQuality) => {
    const parsed = Number(videoQuality);

    if (!Number.isFinite(parsed) || parsed <= 0) {
        return defaultMaxHeight;
    }

    return Math.min(parsed, defaultMaxHeight);
}

const createYtDlpArgs = ({ videoQuality }) => {
    const maxHeight = getMaxHeight(videoQuality);

    const args = [
        "--no-playlist",
        "--no-warnings",
        "--no-progress",
        "--ignore-config",
        "--retries", "3",
        "--concurrent-fragments", "8",
        "--merge-output-format", "mp4",
    ];

    args.push(
        "-f",
        `b[height<=${maxHeight}][ext=mp4]/b[height<=${maxHeight}]/bv*[height<=${maxHeight}][ext=mp4]+ba[ext=m4a]/bv*[height<=${maxHeight}]+ba/b`
    );

    return args;
}

const runYtDlp = async (request, workdir) => {
    return await new Promise((resolve, reject) => {
        const args = [
            ...createYtDlpArgs(request),
            "-o", join(workdir, "download.%(ext)s"),
            request.url,
        ];

        const process = spawn("yt-dlp", args, {
            stdio: ["ignore", "pipe", "pipe"],
        });

        let stderr = "";

        process.stdout.on("data", () => {});
        process.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });

        process.on("error", reject);
        process.on("close", (code) => {
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(stderr.trim() || `yt-dlp exited with code ${code}`));
            }
        });
    });
}

const pickDownloadedFile = async (workdir) => {
    const entries = await readdir(workdir);

    const candidates = [];
    for (const name of entries) {
        if (
            name.endsWith(".part")
            || name.endsWith(".ytdl")
            || name.endsWith(".json")
            || name.endsWith(".txt")
            || name.endsWith(".vtt")
            || name.endsWith(".jpg")
            || name.endsWith(".jpeg")
            || name.endsWith(".png")
            || name.endsWith(".webp")
        ) {
            continue;
        }

        const filePath = join(workdir, name);
        const info = await stat(filePath).catch(() => {});
        if (!info?.isFile() || info.size <= 0) {
            continue;
        }

        candidates.push({
            name,
            filePath,
            size: info.size,
        });
    }

    candidates.sort((a, b) => b.size - a.size);
    return candidates[0];
}

const cleanupWorkdir = async (workdir) => {
    await rm(workdir, { recursive: true, force: true }).catch(() => {});
}

export const handleLocalYtDlpDownload = async (req, res) => {
    const storedRequest = await getStoredRequest(String(req.query.id));
    if (!storedRequest?.url) {
        return res.sendStatus(404);
    }

    const workdir = await mkdtemp(join(tmpdir(), "cobalt-ytdlp-"));

    try {
        await runYtDlp(storedRequest, workdir);

        const downloaded = await pickDownloadedFile(workdir);
        if (!downloaded) {
            throw new Error("yt-dlp finished without producing a media file");
        }

        res.status(200);
        res.setHeader("Content-Disposition", contentDisposition(downloaded.name));
        res.setHeader("Content-Type", mime.getType(downloaded.filePath) || "application/octet-stream");
        res.setHeader("Content-Length", downloaded.size);

        const stream = createReadStream(downloaded.filePath);
        let cleanedUp = false;
        const done = async () => {
            if (cleanedUp) {
                return;
            }

            cleanedUp = true;
            stream.destroy();
            await cleanupWorkdir(workdir);
        }

        stream.on("error", async () => {
            if (!res.headersSent) {
                res.sendStatus(500);
            }
            await done();
        });

        res.once("close", done);
        res.once("finish", done);

        stream.pipe(res);
    } catch (error) {
        await cleanupWorkdir(workdir);

        const message = error?.code === "ENOENT"
            ? "yt-dlp is not installed or not available in PATH"
            : error?.message || "yt-dlp download failed";

        const statusCode = failedStatusCodes.has(error?.statusCode) ? error.statusCode : 500;
        return res.status(statusCode).type("text/plain").send(message);
    }
}
