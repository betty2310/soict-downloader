<script>
    import "@fontsource/redaction-10/400.css";

    import Omnibox from "$components/save/Omnibox.svelte";
    import SupportedServices from "$components/save/SupportedServices.svelte";

    import logo from "../../logo.txt?raw";

    const logoText = logo.trimEnd();
    const pageTitle = "SoICT downloader";
</script>

<svelte:head>
    <title>{pageTitle}</title>
    <meta property="og:title" content={pageTitle} />
</svelte:head>

<div id="cobalt-save-container" class="center-column-container">
    <div class="background-orb orb-a"></div>
    <div class="background-orb orb-b"></div>

    <main id="cobalt-save" tabindex="-1" data-first-focus>
        <section id="hero-stack">

            <header id="hero-copy">
                <p id="hero-tag">low-key your deadline sidekick</p>
                <h1>{pageTitle}</h1>
                <p class="description">
                    Drop a link, dodge the watermark, and download the whole vibe before your assignment panic kicks in. Yep, YouTube playlists too.
                </p>
            </header>

            <section id="dropzone-card" class="glass-card">
                <div id="feature-pills" aria-label="Main features">
                    <span>No watermark</span>
                    <span>YouTube playlists</span>
                </div>

                <Omnibox />

                <SupportedServices />
            </section>
            <section id="logo-card" class="glass-card" aria-label="Navis logo">
                <div id="logo-frame">
                    <pre>{logoText}</pre>
                </div>
            </section>
        </section>
    </main>
</div>

<style>
    #cobalt-save-container {
        --page-ink: #1f1b18;
        --page-card: rgba(255, 250, 243, 0.82);
        --page-card-strong: rgba(255, 246, 233, 0.95);
        --page-stroke: rgba(68, 42, 19, 0.1);
        --page-orange: #ff8a3d;
        --page-yellow: #ffd86b;
        --page-mint: #b7f3d8;
        --page-blue: #cfe5ff;

        min-height: 100%;
        height: 100%;
        padding: 24px var(--padding);
        justify-content: center;
        overflow: hidden;
        position: relative;
        background:
            radial-gradient(circle at 12% 12%, rgba(255, 216, 107, 0.6), transparent 26%),
            radial-gradient(circle at 88% 18%, rgba(183, 243, 216, 0.7), transparent 23%),
            radial-gradient(circle at 78% 72%, rgba(207, 229, 255, 0.85), transparent 28%),
            linear-gradient(180deg, #fff8ef 0%, #fffdf8 48%, #f9fbff 100%);
    }

    :global([data-theme="dark"]) #cobalt-save-container {
        --page-ink: #f8eee1;
        --page-card: rgba(34, 26, 20, 0.84);
        --page-card-strong: rgba(44, 33, 25, 0.92);
        --page-stroke: rgba(255, 240, 221, 0.08);

        background:
            radial-gradient(circle at 12% 12%, rgba(255, 138, 61, 0.22), transparent 26%),
            radial-gradient(circle at 88% 18%, rgba(50, 116, 92, 0.28), transparent 23%),
            radial-gradient(circle at 78% 72%, rgba(57, 97, 147, 0.3), transparent 28%),
            linear-gradient(180deg, #0f0c0a 0%, #15100d 48%, #11161b 100%);
    }

    #cobalt-save {
        width: min(960px, 100%);
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        z-index: 1;
    }

    #hero-stack {
        width: min(760px, 100%);
        display: flex;
        flex-direction: column;
        gap: 18px;
        align-items: center;
    }

    .glass-card {
        width: 100%;
        border: 1px solid var(--page-stroke);
        background: var(--page-card);
        box-shadow:
            0 18px 40px rgba(33, 20, 9, 0.08),
            0 0 0 1px rgba(255, 255, 255, 0.25) inset;
        backdrop-filter: blur(18px);
        border-radius: 28px;
        animation: rise-in 0.55s ease-out both;
    }

    #logo-card {
        padding: 18px;
        display: flex;
        justify-content: center;
        color: var(--page-ink);
        background:
            linear-gradient(135deg, var(--page-card-strong) 0%, rgba(255, 255, 255, 0.6) 100%),
            var(--page-card);
    }

    #logo-frame {
        width: 100%;
        display: flex;
        justify-content: center;
        overflow-x: auto;
        padding: 14px;
        border-radius: 22px;
        background: rgba(24, 19, 15, 0.92);
        box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
    }

    #hero-copy {
        width: min(640px, 100%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        text-align: center;
        color: var(--page-ink);
    }

    #hero-tag {
        margin: 0;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: color-mix(in srgb, var(--page-ink) 58%, transparent);
    }

    h1 {
        font-family: "Redaction 10", serif;
        font-size: clamp(38px, 5.3vw, 66px);
        line-height: 0.95;
        letter-spacing: 0;
        font-weight: 400;
        text-align: center;
    }

    #logo-card pre {
        margin: 0;
        min-width: max-content;
        width: max-content;
        font-size: clamp(8px, 0.95vw, 12px);
        line-height: 1.15;
        color: #fff7ec;
    }

    #dropzone-card {
        padding: 22px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        color: var(--page-ink);
        animation-delay: 0.08s;
        text-align: center;
    }

    .description {
        margin: 0;
        text-align: center;
        font-size: 14px;
        line-height: 1.6;
        color: color-mix(in srgb, var(--page-ink) 74%, transparent);
    }

    #feature-pills {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
    }

    #feature-pills span {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 8px 12px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
        background: color-mix(in srgb, var(--page-orange) 16%, transparent);
        color: color-mix(in srgb, var(--page-ink) 88%, transparent);
    }

    #dropzone-card :global(#omnibox) {
        width: min(680px, 100%);
        max-width: none;
    }

    #dropzone-card :global(#supported-services) {
        margin-top: 4px;
    }

    .background-orb {
        position: absolute;
        border-radius: 999px;
        filter: blur(6px);
        opacity: 0.9;
        pointer-events: none;
        animation: float-orb 10s ease-in-out infinite;
    }

    .orb-a {
        width: 180px;
        height: 180px;
        background: linear-gradient(135deg, var(--page-orange), var(--page-yellow));
        top: 12px;
        right: 8%;
    }

    .orb-b {
        width: 110px;
        height: 110px;
        background: linear-gradient(135deg, var(--page-mint), var(--page-blue));
        bottom: 54px;
        left: 6%;
        animation-delay: -4s;
    }

    @keyframes float-orb {
        0%,
        100% {
            transform: translate3d(0, 0, 0) rotate(0deg);
        }

        50% {
            transform: translate3d(0, 16px, 0) rotate(6deg);
        }
    }

    @keyframes rise-in {
        from {
            opacity: 0;
            transform: translateY(18px);
        }

        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    @media screen and (max-width: 535px) {
        #cobalt-save-container {
            padding-top: calc(var(--padding) + 8px);
            padding-bottom: 18px;
        }

        .glass-card {
            border-radius: 24px;
        }

        #logo-card,
        #dropzone-card {
            padding: 18px;
        }

        h1 {
            font-size: 42px;
            max-width: 100%;
        }

        #hero-copy {
            gap: 8px;
        }

        .description {
            font-size: 13px;
        }

        #logo-frame {
            padding: 12px;
            justify-content: flex-start;
        }

        #logo-card pre {
            font-size: 8px;
        }

        #feature-pills span {
            font-size: 11.5px;
            padding: 7px 10px;
        }

        .background-orb {
            opacity: 0.5;
        }
    }
</style>
