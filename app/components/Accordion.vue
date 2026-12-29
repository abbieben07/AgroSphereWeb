<template>
    <div ref="view" class="accordion accordion-flush">
        <slot />
    </div>
</template>

<script lang="ts">
import { Component, Provide, Ref, Vue, toNative } from 'vue-facing-decorator'

@Component({})
class Accordion extends Vue {
    @Ref('view')
    readonly view!: HTMLDivElement

    @Provide
    get element() {
        return this.view
    }
}

export default toNative(Accordion)
</script>
