<template>
    <div class="carousel-item" :class="{ active }">
        <slot />

        <div v-if="hasCaptions" class="carousel-caption">
            <slot name="captions" />
        </div>
    </div>
</template>

<script lang="ts">
import { Component, Prop, toNative, Vue } from 'vue-facing-decorator'

@Component({})
class CarouselItem extends Vue {
    @Prop({ type: Boolean, default: false })
    readonly active!: boolean

    get hasCaptions() {
        return !!this.$slots.captions
    }
}

export default toNative(CarouselItem)
</script>
