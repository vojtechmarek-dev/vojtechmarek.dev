<script lang="ts">
    import { onMount } from 'svelte';
    import { dev } from '$app/env';
    import { page } from '$app/state';

    import Moon from '#lib/components/atoms/Moon.svelte';
    import Stars from '#lib/components/atoms/Stars.svelte';
    import Sun from '#lib/components/atoms/Sun.svelte';
    import { skySimulation } from '#lib/stores/sky-simulation.svelte.ts';
    import { getIlluminatedFraction, getMoonCycle } from '#lib/utils/moon-phase.ts';
    import { getMoonriseHour, getSkyPosition, SUNRISE_HOUR } from '#lib/utils/sky.ts';

    // The sun and moon move a pixel or two a minute, so reading the clock this often keeps them gliding smoothly
    const SKY_REFRESH_MS = 10_000;
    // Pages that show the sky over the hills: the home page, and the sky goodie with its simulator
    const SKY_ROUTES = ['/', '/goodies/sky'];

    let isMounted = $state(false);
    let realNow = $state(new Date());
    // The sky simulator can show another time
    const now = $derived(skySimulation.now ?? realNow);

    const moonCycle = $derived(getMoonCycle(now));
    const sun = $derived(getSkyPosition(now, SUNRISE_HOUR));
    const moon = $derived(getSkyPosition(now, getMoonriseHour(moonCycle)));
    // How much a moon that is up washes out the stars
    const moonlight = $derived(moon.isUp ? getIlluminatedFraction(moonCycle) : 0);

    onMount(() => {
        const refreshSky = () => {
            realNow = new Date();
        };
        // Timers are throttled in background tabs, so catch up as soon as the page is shown again
        const onVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                refreshSky();
            }
        };

        // Initial rise animation, to wherever the sun and moon are at the moment
        refreshSky();
        isMounted = true;

        const intervalId = setInterval(refreshSky, SKY_REFRESH_MS);
        document.addEventListener('visibilitychange', onVisibilityChange);

        return () => {
            clearInterval(intervalId);
            document.removeEventListener('visibilitychange', onVisibilityChange);
        };
    });
</script>

<div class="hill-part">
    {#if SKY_ROUTES.includes(page.route.id ?? '')}
        <!-- The real sky, by the visitor's clock. The theme only decides how it looks: the sun shines in the light theme,
             the stars come out in the dark one, and the moon shows in both whenever it is up. -->
        <div class="sky" aria-hidden="true">
            <div class="stars" class:visible={isMounted} style:--moonlight={moonlight.toFixed(3)}>
                <Stars />
            </div>
            <div class="sun-moon moon" class:visible={isMounted && moon.isUp} style:--arc-x={moon.x.toFixed(4)} style:--arc-y={moon.y.toFixed(4)}>
                <Moon cycle={moonCycle} />
            </div>
            <div class="sun-moon sun" class:visible={isMounted && sun.isUp} style:--arc-x={sun.x.toFixed(4)} style:--arc-y={sun.y.toFixed(4)}>
                <Sun />
            </div>
        </div>
        <!-- The sky goodie has its own simulator; in development the home page gets one too -->
        {#if dev && page.route.id === '/'}
            {#await import('#lib/components/molecules/SkySimulator.svelte') then { default: SkySimulator }}
                <SkySimulator variant="floating" />
            {/await}
        {/if}
    {/if}
    <svg class="transition-hill" viewBox="0 0 1599 135" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
            fill-rule="evenodd"
            clip-rule="evenodd"
            d="M0 135V50.0141C0 50.0141 307.761 -1.70576 506.865 0.043387C599.939 0.861014 671.364 12.8536 743.178 24.9114C812.427 36.5386 882.037 48.2265 971.768 50.0141C1047.87 51.53 1107.93 44.6362 1167.21 37.8327C1232.44 30.3464 1296.72 22.9695 1380.35 27.0276C1466.19 31.1925 1599 50.0141 1599 50.0141V135H0Z"
            fill="var(--color--page-background-alt)"
        />
    </svg>
</div>

<style lang="scss">
    @use '#lib/scss/_breakpoints.scss' as breakpoints;

    .hill-part {
        background: var(--color--page-background);
        position: absolute;
        top: 0px;
        width: 100vw;
        height: min(75vh, 600px);
        @include breakpoints.for-phone-only {
            height: min(75vh, 420px);
        }
    }

    .sky {
        // The arc the sun and moon travel along, measured to their centres
        --body-size: 128px;
        // Rises right of the hero text (100px page padding + 600px text + room for the body)
        --arc-start: max(45%, 790px);
        --arc-end: calc(100% - var(--body-size) / 2);
        // Peaks just below the floating navigation
        --arc-top: 170px;
        // Rises and sets fully hidden behind the hills
        --arc-horizon: calc(100% + var(--body-size) / 2);

        position: absolute;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
        z-index: 2; /* Below the hills */

        // No room left next to the hero text
        @include breakpoints.for-tablet-portrait-down {
            display: none;
        }
    }

    .stars {
        position: absolute;
        inset: 0;
        color: var(--color--moon);
        opacity: 0;
        transition: opacity 0.5s ease-in-out;
        // Keep the stars clear of the hero text
        -webkit-mask-image: linear-gradient(to right, transparent 700px, #000 820px);
        mask-image: linear-gradient(to right, transparent 700px, #000 820px);
    }

    /* The stars come out in the dark theme, fainter while a bright moon is up */
    :global([data-theme='dark']) .stars.visible {
        opacity: calc(1 - 0.6 * var(--moonlight));
    }

    .sun-moon {
        --sink: 150px; /* How far below its spot a hidden body waits */

        position: absolute;
        left: calc(var(--arc-start) + var(--arc-x, 0.5) * (var(--arc-end) - var(--arc-start)));
        top: calc(var(--arc-top) + var(--arc-y, 0) * (var(--arc-horizon) - var(--arc-top)));
        width: var(--body-size);
        height: var(--body-size);
        transition:
            transform 0.5s ease-in-out,
            opacity 0.5s ease-in-out,
            color 0.5s ease-in-out;
        transform: translate(-50%, calc(-50% + var(--sink)));
        opacity: 0;

        &.visible {
            --sink: 0px; /* Rise to its spot on the arc */
            opacity: 1;
        }

        &.sun {
            color: var(--color--sun);
            z-index: 1; /* In front of the moon, which passes close by around new moon */
        }

        &.moon {
            color: var(--color--moon);
        }

        @media (prefers-reduced-motion: reduce) {
            transform: translate(-50%, -50%);
        }
    }

    /* The sun only shines in the light theme */
    :global([data-theme='dark']) .sun-moon.sun {
        --sink: 150px;
        opacity: 0;
    }

    .transition-hill {
        position: absolute;
        margin-bottom: -1px;
        bottom: 0px;
        width: auto;
        z-index: 3; /* Above the sun/moon */
    }
</style>
