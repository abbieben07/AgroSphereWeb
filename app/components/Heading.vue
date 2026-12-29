<template>
    <div>
        <div class="d-flex align-items-center justify-content-center my-5">
            <hr class="w-100 flex-grow-1 rounded" />
            <h2 class="flex-shrink-0 mx-5 my-auto h-100 text-primary">
                <slot />
            </h2>
            <hr class="w-100 flex-grow-1 rounded" />
        </div>
    </div>
</template>

<script lang="ts">
import { Component, toNative, Vue } from 'vue-facing-decorator'

@Component
class Heading extends Vue { }

export default toNative(Heading)
</script>
<style lang="scss" scoped>
hr {
    border-top: 5px solid var(--bs-primary);
    opacity: 1;
}
</style>
