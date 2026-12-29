<template>
    <Cropper :state :label :name v-model="value" :options :ratio>
        <template #error>
            <Errors :errors="field.errors.value" />
        </template>
    </Cropper>
</template>

<script lang="ts">
import { useField } from 'vee-validate'
import { Component, Prop, Setup, Vue, toNative } from 'vue-facing-decorator'
import Cropper from './Cropper.vue'
import Errors from './Errors.vue'

@Component({
    components: {
        Errors,
        Cropper
    },
    emits: ['update:modelValue'],
})
class CropperField extends Vue {
    @Setup((props) => useField<string | number>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, syncVModel: true, validateOnValueUpdate: true }))
    readonly field!: ReturnType<typeof useField>

    @Prop({ type: String })
    readonly name!: string

    @Prop({ type: [String, Object] })
    readonly rules!: string | object

    @Prop({ type: String })
    readonly label!: string


    @Prop({ type: Object, default: () => ({}) })
    readonly options!: {}

    @Prop({ type: [Number, String], required: false })
    readonly ratio!: number | string

    get state() {
        if (!this.field?.meta.dirty && !this.field?.meta.validated)
            return ''

        return this.field?.meta.valid ? 'is-valid' : 'is-invalid'
    }
}

export default toNative(CropperField)
</script>

<style></style>
