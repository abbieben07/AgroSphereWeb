<template>
    <QuillEditor v-model="value" :label :state>
        <template #error>
            <Errors :errors="field.errors.value" />
        </template>
    </QuillEditor>
</template>

<script lang="ts">
import { useField } from 'vee-validate'
import { Component, Model, Prop, Setup, toNative, Vue } from 'vue-facing-decorator'
import Errors from './Errors.vue'
import QuillEditor from './QuillEditor.vue'

@Component({
    components: {
        QuillEditor,
        Errors,
    }
})
class QuillEditorField extends Vue {
    @Setup((props) => useField<string | number>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, type: props.type, syncVModel: true, validateOnValueUpdate: true }))
    readonly field!: ReturnType<typeof useField>

    @Model({ type: Object })
    value!: any

    @Prop({ type: String })
    readonly name!: string

    @Prop({ type: [String, Object] })
    readonly rules!: string | object

    @Prop({ type: String })
    readonly label!: string

    @Prop({ type: String, default: 'text' })
    readonly type!: string

    get state() {
        if (!this.field?.meta.dirty && !this.field?.meta.validated)
            return ''

        return this.field?.meta.valid ? 'is-valid' : 'is-invalid'
    }
}

export default toNative(QuillEditorField)
</script>
