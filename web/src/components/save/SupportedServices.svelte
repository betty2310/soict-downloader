<script lang="ts">
    const platforms = [
        "YouTube",
        "Instagram",
        "Facebook",
        "Twitter (X)",
        "TikTok",
        "Reddit"
    ];

    const highlights = [
        "No watermark downloads",
        "YouTube playlist support"
    ];
</script>

<section id="supported-services" aria-label="Supported platforms">
    <div id="services-container">
        {#each platforms as platform}
            <div class="service-item">{platform}</div>
        {/each}
    </div>

    <div id="highlights-container" aria-label="Feature highlights">
        {#each highlights as highlight}
            <div class="highlight-item">{highlight}</div>
        {/each}
    </div>
</section>

<style>
    #supported-services {
        width: min(640px, 100%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        color: inherit;
    }

    #services-container,
    #highlights-container {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
    }

    .service-item,
    .highlight-item {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 8px 12px;
        border-radius: 999px;
        background: color-mix(in srgb, var(--button-elevated) 82%, transparent);
        box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--secondary) 8%, transparent);
        font-size: 12.5px;
        font-weight: 500;
        white-space: nowrap;
    }

    .highlight-item {
        background: color-mix(in srgb, var(--secondary) 8%, transparent);
    }

    @media screen and (max-width: 535px) {
        #supported-services {
            gap: 10px;
        }

        .service-item,
        .highlight-item {
            font-size: 12px;
            padding: 7px 11px;
        }
    }
</style>
