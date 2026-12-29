<template>
    <div v-if="loading" class="spinner-border" role="status">
        <span class="visually-hidden">Loading...</span>
    </div>
    <div ref="container" style="height: 80dvh" :class="$attrs.class" />
</template>
<script lang="ts">
import Col from '@/vue/components/Col.vue'
import Progressbar from '@/vue/components/Progressbar.vue'
import Row from '@/vue/components/Row.vue'
//import PDFJSExpress from '@pdftron/pdfjs-express-viewer'
import NutrientViewer, { Instance } from '@nutrient-sdk/viewer'
import { Component, Prop, Ref, Vue, toNative } from 'vue-facing-decorator'

@Component({
    components: {
        Col,
        Progressbar,
        Row,
    },
    inheritAttrs: false,
})
class PDFBox extends Vue {
    progress = 0

    viewer!: unknown
    instance!: Instance

    loading = true

    @Prop({ type: String })
    readonly url!: string

    @Ref('container')
    readonly container!: HTMLDivElement

    get engine() {
        return 'nutrient'//import.meta.env.VITE_PDF_ENGINE
    }

    get vite() {
        return new URL(import.meta.url).origin
    }

    get prefix() {
        return import.meta.env.DEV ? `${this.vite}` : `${import.meta.env.VITE_APP_URL}/build`
    }

    created() {
        NutrientViewer.preloadWorker({
            baseUrl: `${this.prefix}/vendor/@nutrient-sdk/viewer/dist/`,
            document: this.url,
        })
    }

    mounted() {

        /* PDFJSExpress({
            path: '${this.prefix}/vendor/@pdftron/pdfjs-express-viewer/dist/',
            initialDoc: this.url,
            //licenseKey: 'YOUR_KEY_HERE',
        }, this.container)
            .then(instance => {
                // use APIs here
            }) */

        NutrientViewer.load({
            baseUrl: `${this.prefix}/vendor/@nutrient-sdk/viewer/dist/`,
            container: this.container,
            document: this.url,
            useCDN: true
        })
            .then((instance) => {
                this.instance = instance
                this.loading = false
            })
            .catch((e) => console.error(e))
    }

    updated() {
        //this.instance.
    }
}

export default toNative(PDFBox)
</script>
<style lang="scss">
#pdf-viewer-container {
    user-select: none;
    -webkit-user-select: none;
    /* Safari */
    -moz-user-select: none;
    /* Firefox */
    -ms-user-select: none;
    /* Internet Explorer/Edge */
    pointer-events: none;
    /* Prevent mouse events */
}
</style>
