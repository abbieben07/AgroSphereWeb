<template>
    <Phone :label :name :type :state v-model="value">
        <template #error>
            <Errors :errors="field?.errors?.value ?? []" />
        </template>
    </Phone>
</template>

<script lang="ts">
import { useField } from 'vee-validate'
import { Component, Model, Prop, Setup, Vue, toNative } from 'vue-facing-decorator'
import Errors from './Errors.vue'
import Phone from './Phone.vue'

@Component({
    components: {
        Errors,
        Phone,
    },
})
class PhoneField extends Vue {
    @Setup((props) => useField<string | number>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, type: props.type, syncVModel: true, validateOnValueUpdate: true }))
    readonly field!: ReturnType<typeof useField>

    @Model({ type: String })
    value!: string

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

export default toNative(PhoneField)
</script>

<style lang="scss"></style>
