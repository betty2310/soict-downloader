<div align="center">
    <br/>
    <p>
        <img src="web/static/favicon.png" title="SoICT downloader" alt="SoICT downloader logo" width="100" />
    </p>
    <h1>SoICT downloader</h1>
    <p>
        low-key your deadline sidekick
        <br/>
        drop a link, dodge the watermark, and download what you need before assignment panic kicks in.
    </p>
    <p>
        no watermark · youtube playlists · cobalt-based
    </p>
    <br/>
</div>

SoICT downloader is a fork of [cobalt](https://github.com/imputnet/cobalt), customized into my own downloader experience.
The original cobalt project deserves full credit for the foundation, architecture, and most of the heavy lifting behind this repo.

Paste the link, get the file, move on.
That simple.

### what it does
- downloads media from supported links with a streamlined frontend
- supports no-watermark downloads where available
- handles youtube playlist flows from the landing page experience
- keeps the project split into frontend, api, and shared packages inside one monorepo

### project structure
- [api tree & readme](/api/)
- [web tree & readme](/web/)
- [packages tree](/packages/)
- [docs tree](/docs/)

Helpful docs:
- [how to run an instance](/docs/run-an-instance.md)
- [how to protect an instance](/docs/protect-an-instance.md)
- [api environment variables](/docs/api-env-variables.md)
- [api documentation](/docs/api.md)

### local development
install dependencies with `pnpm install`.

for frontend work:
```bash
cd web
pnpm run dev
```

for backend work, make sure both `ffmpeg` and `yt-dlp` are installed and available in your `PATH` before starting the api.

```bash
cd api
pnpm start
```

### credit
this repository is based on cobalt, and this fork would not exist without the upstream project.
if you reuse this code, please credit both this fork and the original [imputnet/cobalt](https://github.com/imputnet/cobalt) project where appropriate.

### ethics
this project makes downloading public content easier, but the end user is responsible for what they download, how they use it, and how they distribute it.
it is not a piracy tool and should only be used for content that is free and publicly accessible.

### licenses
for package-specific licensing details, see the [api](api/README.md) and [web](web/README.md) READMEs.
unless specified otherwise, the remainder of this repository is licensed under [AGPL-3.0](LICENSE).
