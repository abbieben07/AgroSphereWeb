<template>
    <FilePond v-model="value" :label :options :file :state @error="onError">
        <template #error>
            <Errors :errors="fieldErrors" />
        </template>
    </FilePond>
</template>
<script lang="ts">
import type Media from '@/models/Media'
import { useField } from 'vee-validate'
import { Component, Model, Prop, Setup, Vue, toNative } from 'vue-facing-decorator'
import * as Filepond from '../utils/Filepond.js'
import Errors from './Errors.vue'
import FilePond from './FilePond.vue'


@Component({
    components: {
        FilePond,
        Errors,
    },
    emits: ['update:modelValue'],
})
class FilePondField extends Vue {

    @Setup((props) => useField<string | number>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, type: props.type, syncVModel: true, validateOnValueUpdate: true }))
    readonly field!: ReturnType<typeof useField>

    @Model({ type: [String, Object] })
    value!: string | object


    @Prop({ type: Array, default: () => [] })
    readonly errors!: string[]

    @Prop({ type: String })
    readonly name!: string

    @Prop({ type: [String, Object] })
    readonly rules!: string | object

    @Prop({ type: String })
    readonly label!: string

    @Prop({ type: Boolean, default: true })
    readonly button!: boolean

    @Prop({ type: Number, default: 400 })
    readonly height!: number

    @Prop({ type: Object })
    readonly file!: Media

    @Prop({ type: Object, default: () => ({}) })
    readonly options!: Filepond.FilePondOptions

    onError({ message }) {
        this.field?.setErrors([message])
    }

    get fieldErrors(): string[] {
        return this.field?.errors?.value ?? this.errors
    }

    get state() {
        if (!this.field?.meta.dirty && !this.field?.meta.validated)
            return ''

        return this.field?.meta.valid ? 'is-valid' : 'is-invalid'
    }
}
export default toNative(FilePondField)
</script>
