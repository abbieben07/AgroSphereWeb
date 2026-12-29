<template>
    <TextEditor :state v-model="value" v-bind="{ ...field, ...$attrs }" :options="options" :placeholder="placeholder" :label="label" />
    <Errors :errors="field.errors.value" />
</template>

<script lang="ts">
import { type EditorConfig } from '@editorjs/editorjs'
import { useField } from 'vee-validate'
import { Component, Model, Prop, Setup, Vue, toNative } from 'vue-facing-decorator'
import Errors from './Errors.vue'
import TextEditor from './TextEditor.vue'

@Component({
    components: {
        Errors,
        TextEditor,
    },
    inheritAttrs: false,
    emits: ['update:modelValue'],
})
class TextEditorField extends Vue {
    @Setup((props) => useField<any>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, syncVModel: true, validateOnValueUpdate: true }))
    readonly field!: ReturnType<typeof useField>

    @Prop({ type: Object, default: () => ({}) })
    readonly options!: EditorConfig

    @Prop({ type: String, required: false })
    readonly name!: string

    @Prop({ type: [String, Object] })
    readonly rules!: string | object

    @Prop({ type: String })
    readonly label!: string

    @Prop({ type: String, default: '' })
    readonly placeholder!: string

    @Model({ type: String })
    readonly value!: string

    get state() {
        if (!this.field?.meta.dirty && !this.field?.meta.validated)
            return ''

        return this.field?.meta.valid ? 'is-valid' : 'is-invalid'
    }
}

export default toNative(TextEditorField)
</script>
