<template>
    <div v-if="media" class="document-viewer w-100">
        <img v-if="isImage" ref="image" :src="media.url" class="w-100 image" :alt="media.name" />
        <PDFBox v-else-if="isPdf" :url="media.url" class="w-100" />
        <SheetBox v-else-if="isSpreadsheet" :url="media.url" class="w-100" />
        <iframe v-else ref="iframe" :src="media.url" class="w-100 iframe" :title="media.name" />
    </div>
</template>

<script lang="ts">
import type Media from '@/models/Media'
import Viewer from 'viewerjs'
import { Component, Prop, Ref, Vue, toNative } from 'vue-facing-decorator'
import PDFBox from './PDFBox.vue'
import SheetBox from './SheetBox.vue'

@Component({
    components: {
        PDFBox,
        SheetBox,
    },
})
class Document extends Vue {
    image_viewer!: Viewer

    @Prop({ type: Object })
    readonly media!: Media

    @Ref('image')
    readonly image!: HTMLImageElement

    get isImage() {
        return this.media?.type.includes('image') ?? false
    }

    get isPdf(): boolean {
        return this.media?.type === 'application/pdf' || /\.pdf(?:$|[?#])/i.test(this.media?.url ?? '')
    }

    get isSpreadsheet(): boolean {
        const type = this.media?.type ?? ''
        const url = this.media?.url ?? ''

        return type.includes('spreadsheet')
            || type.includes('excel')
            || type === 'text/csv'
            || /\.(csv|xls|xlsx|xlsm|ods)(?:$|[?#])/i.test(url)
    }

    mounted() {
        if (this.isImage) {
            this.image_viewer = new Viewer(this.image, { inline: true })
        }
    }

    unmounted() {
        if (this.isImage) this.image_viewer?.destroy()
    }
}

export default toNative(Document)
</script>

<style scoped lang="scss">
@import 'viewerjs/src/index';
</style>

<style scoped lang="scss">
.image {
    object-fit: contain;
}

.iframe {
    min-height: 600px;

    user-select: none;
    /* For modern browsers */
    -webkit-user-select: none;
    /* For Safari */
    -moz-user-select: none;
    /* For Firefox */
    -ms-user-select: none;
    /* For Internet Explorer/Edge */
    //pointer-events: none;
    /* Disable all pointer events, including right-click */
}
</style>
