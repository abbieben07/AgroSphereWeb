<template>
    <div class="w-100 mb-3">
        <canvas ref="canvas" data-test="signature-canvas" :data-signature-state="value ? 'uploaded' : 'empty'" class="border border-2 border-muted rounded w-100 mb-3" style="height: 200px" :class="[{ pulse: loading }, state]" />
        <Progressbar v-if="loading" :progress class="mb-3" />
        <slot name="error" />
        <div class="btn-toolbar">
            <div class="btn-group">
                <button type="button" class="btn btn-danger" @click="onClear">
                    <i class="fas fa-trash-alt" />
                </button>
                <button type="button" class="btn btn-success" @click="onUpload">
                    <i class="fas fa-check" />
                </button>
            </div>
        </div>
    </div>
</template>

<script lang="ts">

import { AxiosProgressEvent } from 'axios'
import SignaturePad from 'signature_pad'
import { Component, Model, Prop, Ref, toNative, Vue } from 'vue-facing-decorator'
import Progressbar from './Progressbar.vue'

@Component({
    components: {
        Progressbar
    },
    emits: ['update:modelValue']
})
class Signature extends Vue {
    signature_pad!: SignaturePad
    resize_interval_id: number | null = null

    loading = false
    progress = 0

    @Model({ type: String })
    value!: string

    @Ref('canvas')
    readonly canvas!: HTMLCanvasElement

    @Prop({ type: Object, default: () => ({}) })
    readonly options!: object

    @Prop({ type: String, default: false })
    readonly state!: string

    get opts() {
        return {
            ...this.options
        }
    }

    mounted() {
        this.signature_pad = new SignaturePad(this.canvas, this.opts)

        this.resizeCanvas()
        this.watchCanvasVisibility()

        window.addEventListener('resize', this.resizeCanvas)

        if (this.value) {
            this.signature_pad.fromDataURL(this.value)
        }
    }

    update() {
        this.resizeCanvas()
        //this.signature_pad.redraw()
    }

    unmounted() {
        this.stopCanvasVisibilityWatcher()
        this.signature_pad.off()
        window.removeEventListener('resize', this.resizeCanvas)
    }

    watchCanvasVisibility() {
        this.stopCanvasVisibilityWatcher()

        this.resize_interval_id = window.setInterval(() => {
            if (this.canvas.offsetWidth > 0 && this.canvas.offsetHeight > 0) {
                this.resizeCanvas()
                this.stopCanvasVisibilityWatcher()
            }
        }, 120)
    }

    stopCanvasVisibilityWatcher() {
        if (this.resize_interval_id !== null) {
            window.clearInterval(this.resize_interval_id)
            this.resize_interval_id = null
        }
    }

    resizeCanvas() {
        const ratio = Math.max(window.devicePixelRatio || 1, 1)
        this.canvas.width = this.canvas.offsetWidth * ratio
        this.canvas.height = this.canvas.offsetHeight * ratio
        this.canvas?.getContext("2d")?.scale(ratio, ratio)
        this.signature_pad?.clear() // otherwise isEmpty() might return incorrect value
    }


    onClear() {
        this.signature_pad.clear()
        this.value = ''
        this.$emit('update:modelValue', '')
    }


    onUpload() {

        if (this.signature_pad.isEmpty()) {
            return
        }

        this.loading = true

        const data = new FormData()
        data.append('file', this.base64ToFile(this.signature_pad.toDataURL('image/png')))

        this.$http.post('/media/upload', data, { onUploadProgress: this.onProgress })
            .then(({ data }) => {
                this.value = data.path
                this.$emit('update:modelValue', data.path)
            })
            .catch((e) => this.$error(e, this))
            .finally(() => this.loading = false)
    }

    onProgress(progressEvent: AxiosProgressEvent) {
        this.progress = Math.round((progressEvent.loaded * 100) / (progressEvent?.total ?? 1))
    }

    base64ToFile(base64, filename = 'signature.png') {
        const arr = base64.split(',')
        const mime = arr[0].match(/:(.*?);/)[1]

        // eslint-disable-next-line no-undef
        const bstr = atob(arr[1]) // decode base64
        let n = bstr.length
        const u8arr = new Uint8Array(n)

        while (n--) {
            u8arr[n] = bstr.charCodeAt(n)
        }

        return new File([u8arr], filename, { type: mime })
    }
}

export default toNative(Signature)
</script>
<style lang="scss" scoped>
.pulse-border {
    border: 2px solid #0d6efd;
    animation: pulse 2s infinite;
}

@keyframes pulse {

    0%,
    100% {
        border-color: #0d6efd;
    }

    50% {
        border-color: rgba(13, 110, 253, 0.4);
    }
}
</style>
