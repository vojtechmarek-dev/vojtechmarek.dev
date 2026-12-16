<script lang="ts">
    // Controls for previewing the sky over the hills at any date and time.
    /* eslint-disable svelte/prefer-svelte-reactivity -- the dates changed here are local copies, which are then assigned to the state as a whole */
    import { browser } from '$app/env';
    import { skySimulation } from '#lib/stores/sky-simulation.svelte.ts';
    import { getIlluminatedFraction, getMoonCycle, toMoonPhase } from '#lib/utils/moon-phase.ts';
    import { getMoonriseHour, getSkyPosition, SUNRISE_HOUR } from '#lib/utils/sky.ts';

    interface Props {
        /**
         * floating: a collapsible tab on the right edge of the screen, for development.
         * inline: a card that sits in the page, for the sky goodie.
         */
        variant?: 'floating' | 'inline';
    }

    let { variant = 'inline' }: Props = $props();

    const SPEEDS = [
        { label: '10 min/s', minutes: 10 },
        { label: '1 h/s', minutes: 60 },
        { label: '3 h/s', minutes: 180 },
        { label: '1 day/s', minutes: 1440 }
    ];
    const PHASE_JUMPS = [
        { label: 'New', cycle: 0 },
        { label: '1st Q', cycle: 0.25 },
        { label: 'Full', cycle: 0.5 },
        { label: '3rd Q', cycle: 0.75 }
    ];
    const SYNODIC_MONTH_DAYS = 29.53;
    const OPEN_STORAGE_KEY = 'sky-dev-panel-open';

    let isOpen = $state(browser && localStorage.getItem(OPEN_STORAGE_KEY) === 'true');
    let isPlaying = $state(false);
    let speedMinutes = $state(60);
    // Keeps the read-out up to date while the sky follows the real clock
    let liveNow = $state(new Date());

    const shown = $derived(skySimulation.now ?? liveNow);
    const moonCycle = $derived(getMoonCycle(shown));
    const isSunUp = $derived(getSkyPosition(shown, SUNRISE_HOUR).isUp);
    const isMoonUp = $derived(getSkyPosition(shown, getMoonriseHour(moonCycle)).isUp);
    const minutesOfDay = $derived(shown.getHours() * 60 + shown.getMinutes());

    const pad = (value: number) => String(value).padStart(2, '0');
    const formatHour = (hours: number) => `${pad(Math.floor(hours))}:${pad(Math.floor((hours % 1) * 60))}`;
    const formatDate = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

    const shiftDays = (date: Date, days: number) => {
        const next = new Date(date);
        next.setDate(next.getDate() + days);
        return next;
    };

    /** Shortest way round the cycle from one point to another, from -0.5 to 0.5. */
    const cycleGap = (from: number, to: number) => ((((to - from) % 1) + 1.5) % 1) - 0.5;

    $effect(() => {
        if (variant === 'floating') {
            localStorage.setItem(OPEN_STORAGE_KEY, String(isOpen));
        }
    });

    $effect(() => {
        if (skySimulation.now) {
            return;
        }
        const intervalId = setInterval(() => (liveNow = new Date()), 1000);
        return () => clearInterval(intervalId);
    });

    $effect(() => {
        if (!isPlaying) {
            return;
        }
        let last = performance.now();
        let frame = requestAnimationFrame(function step(time) {
            const elapsedSeconds = (time - last) / 1000;
            last = time;
            skySimulation.now = new Date((skySimulation.now ?? new Date()).getTime() + elapsedSeconds * speedMinutes * 60_000);
            frame = requestAnimationFrame(step);
        });
        return () => cancelAnimationFrame(frame);
    });

    const setDate = (value: string) => {
        const [year, month, day] = value.split('-').map(Number);
        if (!year || !month || !day) {
            return;
        }
        const next = new Date(shown);
        next.setFullYear(year, month - 1, day);
        skySimulation.now = next;
    };

    const setMinutesOfDay = (minutes: number) => {
        const next = new Date(shown);
        next.setHours(0, minutes, 0, 0);
        skySimulation.now = next;
    };

    /** Moves to the next day the moon reaches `targetCycle`, keeping the time of day. */
    const jumpToPhase = (targetCycle: number) => {
        const daysAhead = ((((targetCycle - moonCycle) % 1) + 1) % 1) * SYNODIC_MONTH_DAYS;
        const estimate = shiftDays(shown, Math.round(daysAhead));
        // The moon does not move through its cycle at an even pace, so correct the estimate once
        skySimulation.now = shiftDays(estimate, Math.round(cycleGap(getMoonCycle(estimate), targetCycle) * SYNODIC_MONTH_DAYS));
    };

    const togglePlaying = () => {
        skySimulation.now ??= new Date(shown);
        isPlaying = !isPlaying;
    };

    const goLive = () => {
        isPlaying = false;
        skySimulation.now = null;
        liveNow = new Date();
    };
</script>

{#snippet controls()}
    <div class="content">
        <header>
            <strong>Sky simulator</strong>
            <span class="badge" class:simulated={skySimulation.now}>{skySimulation.now ? 'simulated' : 'live'}</span>
        </header>

        <div class="controls">
            <label>
                <span>Date</span>
                <input type="date" value={formatDate(shown)} onchange={(event) => setDate(event.currentTarget.value)} />
            </label>

            <label>
                <span>Time <b>{formatHour(minutesOfDay / 60)}</b></span>
                <input type="range" min="0" max="1439" value={minutesOfDay} oninput={(event) => setMinutesOfDay(Number(event.currentTarget.value))} />
            </label>

            <div class="row">
                <button type="button" onclick={togglePlaying}>{isPlaying ? 'Pause' : 'Play'}</button>
                <select bind:value={speedMinutes} aria-label="Speed">
                    {#each SPEEDS as speed (speed.minutes)}
                        <option value={speed.minutes}>{speed.label}</option>
                    {/each}
                </select>
            </div>

            <div class="row phases">
                {#each PHASE_JUMPS as phase (phase.cycle)}
                    <button type="button" onclick={() => jumpToPhase(phase.cycle)}>{phase.label}</button>
                {/each}
            </div>

            <button type="button" onclick={goLive} disabled={!skySimulation.now}>Back to live</button>
        </div>

        <dl>
            <dt>Phase</dt>
            <dd>{toMoonPhase(moonCycle)} ({moonCycle.toFixed(2)})</dd>
            <dt>Lit</dt>
            <dd>{Math.round(getIlluminatedFraction(moonCycle) * 100)} %</dd>
            <dt>Moonrise</dt>
            <dd>~{formatHour(getMoonriseHour(moonCycle))}</dd>
            <dt>Sun</dt>
            <dd>{isSunUp ? 'up' : 'down'}</dd>
            <dt>Moon</dt>
            <dd>{isMoonUp ? 'up' : 'down'}</dd>
        </dl>

        <p class="hint">Switch the theme in the navigation to see the sky by day or by night.</p>
    </div>
{/snippet}

{#if variant === 'floating'}
    <aside class="sky-simulator floating" aria-label="Sky simulator">
        <button class="tab" type="button" aria-expanded={isOpen} onclick={() => (isOpen = !isOpen)}>
            {isOpen ? '✕ sky' : '☾ sky'}
        </button>
        {#if isOpen}
            {@render controls()}
        {/if}
    </aside>
{:else}
    <section class="sky-simulator inline" aria-label="Sky simulator">
        {@render controls()}
    </section>
{/if}

<style lang="scss">
    @use '#lib/scss/_breakpoints.scss' as breakpoints;

    .sky-simulator {
        font-family: var(--font--mono);
        font-size: 12px;
        color: var(--color--text);
    }

    .floating {
        position: fixed;
        top: 50%;
        right: 0;
        transform: translateY(-50%);
        z-index: 10000;
        display: flex;
        align-items: flex-start;

        // The sky itself is hidden on narrow screens
        @include breakpoints.for-tablet-portrait-down {
            display: none;
        }

        .tab,
        .content {
            background: color-mix(in srgb, var(--color--page-background) 88%, transparent);
            backdrop-filter: blur(16px);
            border: 1px solid var(--color--border-strong);
            border-right: none;
        }

        .tab {
            padding: 10px 8px;
            border-radius: 10px 0 0 10px;
            color: inherit;
            font: inherit;
            cursor: pointer;
            writing-mode: vertical-rl;
        }

        .content {
            width: 240px;
            padding: 14px;
            border-radius: 0 0 0 10px;
        }
    }

    .inline .content {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 14px 28px;
        width: min(100%, 600px);
        padding: 20px 22px;
        background: color-mix(in srgb, var(--color--page-background) 88%, transparent);
        backdrop-filter: blur(16px);
        border: 1px solid var(--color--border);
        border-radius: 14px;

        header,
        .hint {
            grid-column: 1 / -1;
        }

        dl {
            align-self: start;
        }
    }

    .content,
    .controls {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    header {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .badge {
        padding: 1px 6px;
        border-radius: 6px;
        background: var(--color--primary-tint);
        color: var(--color--text-dim);

        &.simulated {
            color: var(--color--primary);
        }
    }

    label {
        display: flex;
        flex-direction: column;
        gap: 4px;
        color: var(--color--text-dim);

        b {
            color: var(--color--text);
        }
    }

    input,
    select,
    button {
        font: inherit;
        color: inherit;
    }

    input[type='date'],
    select,
    .content button {
        padding: 4px 6px;
        border: 1px solid var(--color--border-strong);
        border-radius: 6px;
        background: var(--color--card-background);
    }

    .content button {
        cursor: pointer;

        &:disabled {
            cursor: default;
            opacity: 0.5;
        }
    }

    input[type='range'] {
        accent-color: var(--color--primary);
    }

    .row {
        display: flex;
        gap: 6px;

        > * {
            flex: 1;
        }
    }

    .phases button {
        padding: 4px 2px;
        white-space: nowrap;
    }

    dl {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 2px 10px;
        margin: 0;

        dt {
            color: var(--color--text-dim);
        }

        dd {
            margin: 0;
        }
    }

    .hint {
        margin: 0;
        font-size: inherit;
        line-height: 1.4;
        color: var(--color--text-faint);
    }
</style>
