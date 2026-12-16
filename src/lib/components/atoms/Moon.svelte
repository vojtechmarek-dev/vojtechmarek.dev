<script lang="ts">
    import { getIlluminatedFraction, getMoonLitPath } from '#lib/utils/moon-phase.ts';

    interface Props {
        /** Where the moon is in its cycle: 0 new moon, 0.25 first quarter, 0.5 full moon, 0.75 last quarter. */
        cycle: number;
    }

    let { cycle }: Props = $props();

    const id = $props.id();
    const litPath = $derived(getMoonLitPath(cycle, 75, 75, 60));
    const glow = $derived(0.1 * getIlluminatedFraction(cycle));
</script>

<svg viewBox="0 0 150 150" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
        <clipPath id="moon-lit-{id}">
            <path d={litPath} />
        </clipPath>
    </defs>

    <!-- Glow: none at new moon, strongest at full moon -->
    <circle class="glow" cx="75" cy="75" r="70" fill="currentColor" style:--glow={glow.toFixed(3)} />
    <!-- The moon blocks whatever is behind it, like the stars -->
    <circle class="body" cx="75" cy="75" r="60" />
    <!-- The dark side, faintly visible against the night sky -->
    <circle class="dark-side" cx="75" cy="75" r="60" fill="currentColor" />
    <!-- The lit side, with a few maria -->
    <g clip-path="url(#moon-lit-{id})">
        <circle cx="75" cy="75" r="60" fill="currentColor" />
        <g fill="#000" opacity="0.07">
            <circle cx="57" cy="55" r="13" />
            <circle cx="84" cy="52" r="9" />
            <circle cx="93" cy="72" r="10" />
            <circle cx="114" cy="64" r="5" />
            <circle cx="50" cy="82" r="10" />
            <circle cx="71" cy="99" r="7" />
            <circle cx="88" cy="113" r="3" />
        </g>
    </g>
</svg>

<style>
    .glow,
    .dark-side {
        transition: opacity 0.5s ease-in-out;
    }

    .glow {
        opacity: var(--glow);
    }

    .body {
        fill: var(--color--page-background);
    }

    .dark-side {
        opacity: 0.14;
    }

    /* By day only the lit side shows, pale against the sky */
    :global([data-theme='light']) .glow,
    :global([data-theme='light']) .dark-side {
        opacity: 0;
    }
</style>
