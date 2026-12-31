<template>
    <Radio :state v-model="value" :name :value="option" :label>
        <template #error>
            <Errors :errors="field.errors.value" />
        </template>
    </Radio>
</template>

<script lang="ts">
import { useField } from 'vee-validate'
import { Component, Model, Prop, Setup, Vue, toNative } from 'vue-facing-decorator'
import Errors from './Errors.vue'
import Radio from './Radio.vue'

@Component({
    components: {
        Errors,
        Radio,
    },
})
class RadioField extends Vue {
    @Setup((props) => useField<string>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, type: 'radio', syncVModel: true, checkedValue: props.option }))
    readonly field!: ReturnType<typeof useField>

    @Prop({ type: [Boolean, String, Number], default: true })
    readonly option!: boolean | string | number

    @Model({ type: [Boolean, String, Number] })
    value!: boolean | string | number

    @Prop({ type: String })
    readonly name!: string

    @Prop({ type: [String, Object] })
    readonly rules!: string | object

    @Prop({ type: String })
    readonly label!: string

    get state() {
        if (!this.field?.meta.dirty && !this.field?.meta.validated)
            return ''

        return this.field?.meta.valid ? 'is-valid' : 'is-invalid'
    }
}

export default toNative(RadioField)
</script>

<style></style>
