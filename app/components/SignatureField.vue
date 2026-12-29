<template>
    <Signature :model-value="value" @update:model-value="onSignatureUpdate" :name :rules :label :state :options>
        <template #error>
            <Errors :errors="field.errors.value" />
        </template>
        <slot />
    </Signature>
</template>

<script lang="ts">
import { useField } from 'vee-validate'
import { Component, Model, Prop, Setup, Vue, toNative } from 'vue-facing-decorator'
import Errors from './Errors.vue'
import Field from './Field.vue'
import Signature from './Signature.vue'

@Component({
    components: {
        Errors,
        Field,
        Signature,
    },
})
class SignatureField extends Vue {

    @Setup((props) => useField<string>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, type: props.type, syncVModel: true, validateOnValueUpdate: true }))
    readonly field!: ReturnType<typeof useField>

    @Model({ type: String })
    value!: string

    @Prop({ type: Object })
    readonly options!: any

    @Prop({ type: String })
    readonly name!: string

    @Prop({ type: [String, Object] })
    readonly rules!: string | object

    @Prop({ type: String })
    readonly label!: string

    onSignatureUpdate(value: string): void {
        this.field.setValue(value)
        this.value = value
    }

    get state() {
        if (!this.field?.meta.dirty && !this.field?.meta.validated)
            return ''

        return this.field?.meta.valid ? 'is-valid' : 'is-invalid'
    }
}

export default toNative(SignatureField)
</script>
