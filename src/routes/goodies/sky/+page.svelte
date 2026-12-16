<script lang="ts">
    import { onDestroy } from 'svelte';
    import DecorativeHeader from '#lib/components/atoms/DecorativeHeader.svelte';
    import SkySimulator from '#lib/components/molecules/SkySimulator.svelte';
    import { skySimulation } from '#lib/stores/sky-simulation.svelte.ts';

    // Other pages show the real sky again
    onDestroy(() => {
        skySimulation.now = null;
    });
</script>

<div class="container">
    <section id="sky">
        <DecorativeHeader type="h5" color="primary">$ ./sky --simulate</DecorativeHeader>
        <h1 class="hello">Sky over the <span class="name">hills</span></h1>
        <p class="intro">
            The sun and moon above the hills follow the real sky by your clock, and the moon shows its real phase. Pick a date and time, jump to a
            phase, or let the days fly by.
        </p>
        <div class="simulator">
            <SkySimulator />
        </div>
        <p class="narrow-note">The sky shows on screens wider than 900px. Come back on a bigger screen to play with it.</p>
    </section>
</div>

<section class="how">
    <h2>How it works</h2>
    <dl>
        <dt>Sun</dt>
        <dd>Rises over the hills at 6:00 and sets at 18:00, by your clock.</dd>
        <dt>Moon</dt>
        <dd>
            Falls behind the sun by about 50 minutes a day: it rises with the sun at new moon, at noon at first quarter, at sunset at full moon and at
            midnight at last quarter, then stays up for 12 hours. Real moonrise also depends on the season and where you are, so it can be an hour or
            two off.
        </dd>
        <dt>Theme</dt>
        <dd>
            The light theme shows the sun and a pale daytime moon. The dark theme shows the moon among the stars, which fade while a bright moon is
            up.
        </dd>
    </dl>
</section>

<style lang="scss">
    @use '#lib/scss/_breakpoints.scss' as breakpoints;

    .container {
        position: relative;
        display: flex;
        align-items: start;
        justify-content: start;
        padding: 80px 0 160px;

        @include breakpoints.for-phone-only {
            padding: 40px 0 100px;
        }
    }

    #sky {
        display: flex;
        flex-direction: column;
        align-items: start;
        gap: 15px;
        padding: 20px 0;

        .hello {
            margin: unset;

            .name {
                color: var(--color--primary);
            }
        }

        .intro {
            width: min(100%, 600px);
            margin: 0 0 10px;
            color: var(--color--text-dim);
        }
    }

    .simulator {
        width: min(100%, 600px);
    }

    .narrow-note {
        display: none;
        color: var(--color--text-faint);
    }

    // The sky itself is hidden on narrow screens
    @include breakpoints.for-tablet-portrait-down {
        .simulator {
            display: none;
        }

        .narrow-note {
            display: block;
        }
    }

    .how {
        display: flex;
        flex-direction: column;
        gap: 20px;
        width: min(100%, 760px);
        padding-bottom: 40px;

        h2 {
            margin: 0;
            font-size: 1.35rem;
        }

        dl {
            display: grid;
            grid-template-columns: auto 1fr;
            gap: 14px 24px;
            margin: 0;

            @include breakpoints.for-phone-only {
                grid-template-columns: 1fr;
                gap: 4px;
            }
        }

        dt {
            font-family: var(--font--mono);
            color: var(--color--primary);
        }

        dd {
            margin: 0;
            color: var(--color--text-dim);

            @include breakpoints.for-phone-only {
                margin-bottom: 12px;
            }
        }
    }
</style>
