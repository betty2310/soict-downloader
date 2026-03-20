import { writable } from "svelte/store";
import type { CobaltDownloadButtonState } from "$lib/types/omnibox";

export const link = writable("");
export const downloadButtonState = writable<CobaltDownloadButtonState>("idle");

const finalDownloadButtonStates = new Set<CobaltDownloadButtonState>(["done", "error"]);
const downloadButtonStateResetDelay = 1500;

let downloadButtonStateResetTimeout: ReturnType<typeof setTimeout> | undefined;

export const setDownloadButtonState = (state: CobaltDownloadButtonState) => {
    if (downloadButtonStateResetTimeout) {
        clearTimeout(downloadButtonStateResetTimeout);
        downloadButtonStateResetTimeout = undefined;
    }

    downloadButtonState.set(state);

    if (finalDownloadButtonStates.has(state)) {
        downloadButtonStateResetTimeout = setTimeout(() => {
            downloadButtonState.set("idle");
            downloadButtonStateResetTimeout = undefined;
        }, downloadButtonStateResetDelay);
    }
};
