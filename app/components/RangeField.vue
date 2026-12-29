<template>
    <Range v-model="value" v-bind="$attrs" :name :label :state>
        <Errors :errors="field.errors.value" />
    </Range>
</template>

<script lang="ts">
import { useField } from 'vee-validate'
import { Component, Model, Prop, Setup, toNative, Vue } from 'vue-facing-decorator'
import Errors from './Errors.vue'
import Range from './Range.vue'

@Component({
    components: {
        Errors,
        Range,
    },
})
class RangeField extends Vue {
    @Setup((props) => useField<string | number>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, syncVModel: true, validateOnValueUpdate: true }))
    readonly field!: ReturnType<typeof useField>

    @Model({ type: [Number, String] })
    value!: number | string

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

export default toNative(RangeField)
</script>

<style></style>
