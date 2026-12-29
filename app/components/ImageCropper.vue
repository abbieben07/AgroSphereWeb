<template>
    <!-- Toolbar -->
    <Col ref="dropper">
    <Row>
        <Col class="text-center">
        <div class="btn-group push me-1">
            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Zoom In" @click="zoom(0.1)">
                <i class="fa fa-search-plus"></i>
            </button>
            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Zoom Out" @click="zoom(-0.1)">
                <i class="fa fa-search-minus"></i>
            </button>
        </div>
        <div class="btn-group push me-1">
            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Rotate Left" @click="rotate('-90deg')">
                <i class="fa fa-undo-alt"></i>
            </button>
            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Rotate Right" @click="rotate('90deg')">
                <i class="fa fa-redo-alt"></i>
            </button>
        </div>
        <div class="btn-group push me-1">
            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Flip Horizontal" @click="scale({ x: -1, y: 1 })">
                <i class="fa fa-arrows-alt-h"></i>
            </button>
            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Flip Vertical" @click="scale({ x: 1, y: -1 })">
                <i class="fa fa-arrows-alt-v"></i>
            </button>
        </div>
        <div v-if="ratio" class="btn-group push me-1">
            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Set Aspect Ratio" @click="aspectRatio(1.7777777777777777)">16:9</button>
            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Set Aspect Ratio" @click="aspectRatio(1.3333333333333333)">4:3</button>
            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Set Aspect Ratio" @click="aspectRatio(1)">1:1</button>
            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Set Aspect Ratio" @click="aspectRatio(0.6666666666666666)">2:3</button>
        </div>
        <button v-if="ratio" type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary push me-1" title="Set Aspect Ratio" @click="aspectRatio(NaN)">Free</button>
        <div class="btn-group push me-1">
            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Clear" @click="clear">
                <i class="fas fa-times"></i>
            </button>
            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Crop" @click="crop">
                <i class="fas fa-check"></i>
            </button>

        </div>
        <div class="btn-group push">

            <button type="button" class="js-bs-tooltip btn btn-sm btn-alt-primary" title="Crop" @click="pick">
                <i class="fa-solid fa-arrow-up-from-bracket"></i>
            </button>
        </div>
        </Col>
    </Row>
    <!-- END Toolbar -->

    <!-- Image Cropper -->
    <Row class="items-push">
        <Col cols="7">
        <div ref="container" style="height: 300px;">
            <img ref="image" class="image" :src="image" />
        </div>
        </Col>
        <Col cols="5">
        <h4 class="border-bottom pb-2">Preview</h4>
        <div class="overflow-hidden mb-2">
            <img ref="previewer" class="image" :src="preview" />
        </div>
        </Col>
    </Row>

    <input ref="uploader" type="file" class="d-none" @change="onFileChange" />
    </Col>

    <!-- END Image Cropper -->
</template>

<script lang="ts">
import Col from '@/vue/components/Col.vue'
import Row from '@/vue/components/Row.vue'
import { useDropZone } from '@vueuse/core'
import type { CropperOptions } from 'cropperjs'
import Cropper from 'cropperjs'
import { merge } from 'lodash'
import { Component, Emit, Prop, Ref, Setup, toNative, Vue } from 'vue-facing-decorator'

@Component({
    components: {
        Col,
        Row,
    },
    emits: ['crop', 'cancel'],
})
class ImageCropper extends Vue {
    cropper!: Cropper
    result: string | null = null

    @Setup((ctx) => useDropZone(ctx.dropper, { multiple: false, dataTypes: ['image/*'] }))
    readonly dropzone!: ReturnType<typeof useDropZone>

    @Ref('image')
    readonly view!: HTMLImageElement

    @Ref('previewer')
    readonly previewer!: HTMLDivElement

    @Ref('container')
    readonly container!: HTMLDivElement

    @Ref('dropper')
    readonly dropper!: HTMLDivElement

    @Ref('uploader')
    readonly uploader!: HTMLInputElement

    @Prop({ type: String })
    readonly image!: string

    @Prop({ type: [Number, String], required: false })
    readonly ratio!: number | string

    @Prop({ type: Object, default: () => ({}) })
    readonly options!: CropperOptions

    get defaults(): CropperOptions {
        return {
            container: this.container,
        }
    }

    get preview() {
        return this.cropper?.getCropperImage()?.src
    }

    drag(value: any) {
        this.cropper.getCropperImage()?.$moveTo(value)
    }

    zoom(value: number) {
        this.cropper?.getCropperImage()?.$zoom(value)
    }

    rotate(value: string) {
        this.cropper.getCropperImage()?.$rotate(value)
    }

    scale({ x, y }: { x: number; y: number }) {
        this.cropper.getCropperImage()?.$scale(x, y)
    }

    aspectRatio(value: number) {
        // @ts-ignore
        this.cropper.getCropperSelection().aspectRatio = value
    }

    crop() {
        //this.cropper.getCropperSelection()?.$change()
    }

    pick() {
        this.uploader.click()
    }

    @Emit('cancel')
    clear() {

    }

    onFileChange(event: Event) {
        const input = event.target as HTMLInputElement
        if (input.files && input.files[0]) {
            const reader = new FileReader()
            reader.onload = (e) => {
                const imgSrc = e.target?.result as string
                // @ts-ignore
                this.cropper.getCropperImage().src = imgSrc
            }
            reader.readAsDataURL(input.files[0])
        }
    }

    mounted() {
        // Merge defaults with passed options; ensure we don't mutate component internals
        const opts: any = merge({}, this.defaults, this.options || {})
        this.cropper = new Cropper(this.view, opts)
        // @ts-ignore
        this.cropper.getCropperImage().src = this.image
    }

    updated() {
        console.log(this.image, "Updated")
        // @ts-ignore
        this.cropper.getCropperImage().src = this.image
    }

    unmounted() {
        this.cropper.destroy()
    }
}

export default toNative(ImageCropper)
</script>

<style lang="scss">
.image {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    object-position: center;
    width: auto;
    height: 100%;
}

cropper-canvas {
    height: 100% !important;
}
</style>
