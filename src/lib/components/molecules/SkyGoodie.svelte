<script lang="ts">
    import MoonIcon from '#lib/icons/MoonIcon.svelte';
    import ArrowIcon from '#lib/icons/ArrowIcon.svelte';
    import Button from '../atoms/Button.svelte';
    import Goodie from '../atoms/Goodie.svelte';
</script>

<Goodie>
    <span slot="heading">Sky over the hills</span>
    <div slot="icon"><MoonIcon /></div>
    <span slot="description">
        The sun and moon on the home page follow the real sky, phases included. Travel through time and watch them rise and set.
    </span>

    <span slot="command">$ ./sky --simulate</span>

    <div slot="left">
        <Button size="medium" style="primary" href="/goodies/sky">
            <span>Open the sky</span>
            <span slot="icon-after"><ArrowIcon direction="right" small /></span>
        </Button>
    </div>
</Goodie>
