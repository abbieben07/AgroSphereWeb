<template>
    <Code :label :name :type :state :digits="digits" v-model="value">
  <template #error>
    <Errors :errors="field.errors.value" />
  </template>
</Code>
</template>

<script lang="ts">
import { useField } from 'vee-validate'
import { Component, Model, Prop, Setup, Vue, toNative } from 'vue-facing-decorator'
import Code from './Code.vue'
import Errors from './Errors.vue'

@Component({
    components: {
        Errors,
        Code,
    },
})
class InputField extends Vue {
    @Setup((props) => useField<string | number>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, type: props.type, syncVModel: true, validateOnValueUpdate: true }))
    readonly field!: ReturnType<typeof useField>

    @Prop({ type: Number, default: 6 })
    readonly digits!: number

    @Model({ type: [String, Number] })
    value!: string | number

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

export default toNative(InputField)
</script>

<style></style>
