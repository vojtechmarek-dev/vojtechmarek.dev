<script lang="ts">
    const STAR_COUNT = 64;

    // Stars come from a fixed seed rather than Math.random, so the server and the browser draw the same sky
    const random = (() => {
        let seed = 1215;
        // mulberry32
        return () => {
            seed = (seed + 0x6d2b79f5) | 0;
            let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    })();

    const round = (value: number) => Math.round(value * 100) / 100;

    const stars = Array.from({ length: STAR_COUNT }, () => ({
        x: round(random() * 100),
        // Low stars end up behind the hills anyway
        y: round(2 + random() * 78),
        // Mostly faint specks, with the odd brighter star
        radius: round(0.7 + random() ** 3 * 1.5),
        brightness: round(0.5 + random() * 0.5),
        twinkleSeconds: round(3 + random() * 4),
        delaySeconds: round(random() * -7)
    }));
</script>

<svg class="stars" xmlns="http://www.w3.org/2000/svg">
    {#each stars as star, index (index)}
        <circle
            cx="{star.x}%"
            cy="{star.y}%"
            r={star.radius}
            fill="currentColor"
            style:--brightness={star.brightness}
            style:animation-duration="{star.twinkleSeconds}s"
            style:animation-delay="{star.delaySeconds}s"
        />
    {/each}
</svg>

<style>
    .stars {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
    }

    circle {
        opacity: var(--brightness);
        animation: twinkle ease-in-out infinite alternate;
    }

    @keyframes twinkle {
        to {
            opacity: calc(var(--brightness) * 0.45);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        circle {
            animation: none;
        }
    }
</style>
