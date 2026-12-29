<template>
    <div class="editor-container rounded border border-dark p-3 border-form" :class="state">
        <div ref="view" />
    </div>
</template>
<script lang="ts">
// eslint-disable no-undef
import EditorJs, { type EditorConfig, type OutputData } from '@editorjs/editorjs'
import Header from '@editorjs/header'
import Image from '@editorjs/image'
import Link from '@editorjs/link'
import List from '@editorjs/list'
import Paragraph from '@editorjs/paragraph'
import { merge } from 'lodash'
import { Component, Model, Prop, Ref, Vue, toNative } from 'vue-facing-decorator'

@Component({
    emits: ['update:modelValue'],
})
class TextEditor extends Vue {
    @Prop({ type: String, default: '' })
    readonly state!: string

    editor!: EditorJs

    @Ref('view')
    readonly view!: HTMLDivElement

    @Prop({ type: Object, default: () => { } })
    readonly options!: EditorConfig

    @Model({ type: Object, default: () => ({}) })
    value!: OutputData

    @Prop({ type: String })
    readonly placeholder!: string

    get defaults(): EditorConfig {
        return {
            placeholder: this.placeholder,
            holder: this.view,
            inlineToolbar: true,
            hideToolbar: false,
            onReady: () => {
                if (this.value?.blocks?.length > 0) this.editor.render(this.value)
            },
            onChange: (api) => {
                api.saver.save().then((data) => this.value = data)
                    .catch((e) => console.error('Saving failed: ', e))
            },
            tools: {
                header: Header,
                paragraph: Paragraph,
                //TODO: Configure Backend for image uploads
                image: Image,
                list: List,
                link: Link,
            },
        }
    }

    mounted() {
        let opts = merge(this.defaults, this.options)
        this.editor = new EditorJs(opts)
    }

    unmounted() {

    }
}

export default toNative(TextEditor)
</script>
<style lang="scss">
@import '@/scss/variables';
@import '@/theme/scss/main';

.codex-editor__redactor {
    padding-bottom: 0px !important;
}

.border-form {
    border-color: $input-border-color !important;
}
</style>
