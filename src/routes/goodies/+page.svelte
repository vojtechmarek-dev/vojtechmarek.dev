<script>
    import GoodieGreet from '#lib/components/organisms/GoodieGreet.svelte';
    import Goodies from '#lib/components/organisms/Goodies.svelte';
</script>

<GoodieGreet />
<div class="goodies-container">
    <Goodies />
</div>

<style lang="scss">
    @use '#lib/scss/_breakpoints.scss' as breakpoints;

    .goodies-container {
        display: flex;
        justify-content: center;
        align-items: center;
        position: relative;
        min-height: 350px;
    }
</style>
