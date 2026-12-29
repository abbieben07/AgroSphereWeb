<template>
    <div ref="view" class="carousel slide">
        <div ref="content" class="carousel-inner">
            <slot />
        </div>

        <div v-if="indicators && slides > 1" class="carousel-indicators">
            <button v-for="(_, index) in slides" :key="index" type="button" :class="{ active: index === activeIndex }" :aria-current="index === activeIndex" @click="goTo(index)" />
        </div>

        <button v-if="arrows && slides > 1" class="carousel-control-prev" type="button" @click="prev">
            <span class="carousel-control-prev-icon" aria-hidden="true" />
            <span class="visually-hidden">Previous</span>
        </button>

        <button v-if="arrows && slides > 1" class="carousel-control-next" type="button" @click="next">
            <span class="carousel-control-next-icon" aria-hidden="true" />
            <span class="visually-hidden">Next</span>
        </button>
    </div>
</template>

<script lang="ts">
import { Carousel as BCarousel } from 'bootstrap'
import { merge } from 'lodash'
import { Component, Prop, Ref, Vue, toNative } from 'vue-facing-decorator'

@Component({})
class Carousel extends Vue {
    carousel!: BCarousel

    slides = 0
    activeIndex = 0

    @Ref('view')
    readonly view!: HTMLDivElement

    @Ref('content')
    readonly content!: HTMLDivElement

    @Prop({ type: Boolean, default: true })
    readonly indicators!: boolean

    @Prop({ type: Boolean, default: true })
    readonly arrows!: boolean

    @Prop({ type: Object, default: () => ({}) })
    readonly options!: Partial<BCarousel.Options>

    get defaults(): Partial<BCarousel.Options> {
        return {
            interval: 5000,
            ride: false,
            touch: true,
            wrap: true,
        }
    }

    next() {
        this.carousel?.next()
    }

    prev() {
        this.carousel?.prev()
    }

    goTo(index: number) {
        this.carousel?.to(index)
    }

    updateSlides() {
        this.slides = this.content.querySelectorAll('.carousel-item').length
    }

    mounted() {
        this.$nextTick(() => {
            this.updateSlides()

            const opts = merge({}, this.defaults, this.options)

            this.carousel = new BCarousel(this.view, opts)

            this.view.addEventListener('slid.bs.carousel', (event: any) => {
                this.activeIndex = event.to
            })
        })
    }

    unmounted() {
        this.carousel?.dispose()
    }
}

export default toNative(Carousel)
</script>
