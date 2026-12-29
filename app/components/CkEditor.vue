<template>
    <div ref="view" />
</template>
<script lang="ts">
import { Bold, ClassicEditor, EditorConfig, Essentials, Font, Italic, Paragraph } from 'ckeditor5'
import { Component, Prop, Ref, toNative, Vue } from 'vue-facing-decorator'

@Component
class CkEditor extends Vue {
    editor!: any

    @Ref('view')
    readonly view!: HTMLDivElement

    @Prop({ type: Object, default: () => ({}) })
    readonly options!: Partial<EditorConfig>

    get defaults(): Partial<EditorConfig> {
        return {
            attachTo: this.view,
            //TODO: Add Lincense
            //licenseKey: '<YOUR_LICENSE_KEY>',
            plugins: [Essentials, Bold, Italic, Font, Paragraph],
            toolbar: [
                'undo', 'redo', '|', 'bold', 'italic', '|',
                'fontSize', 'fontFamily', 'fontColor', 'fontBackgroundColor'
            ],
        }

    }

    mounted() {
        ClassicEditor.create({ ...this.options, ...this.defaults })
            .then((editor) => this.editor = editor)
            .catch((e) => this.$error(e))
    }
}

export default toNative(CkEditor)
</script>
