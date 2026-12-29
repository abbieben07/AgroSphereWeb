<template>
    <Flatpickr v-bind="$attrs" v-model="value" :label :name :state :options="options">
        <template #error>
            <Errors :errors="field.errors.value" />
        </template>
    </Flatpickr>
</template>
<script lang="ts">
import { useField } from 'vee-validate'
import { Component, Model, Prop, Setup, Vue, toNative } from 'vue-facing-decorator'
import Errors from './Errors.vue'
import Flatpickr from './Flatpickr.vue'

@Component({
    components: {
        Errors,
        Flatpickr,
    },
    inheritAttrs: false,
    emits: ['update:model-value'],
})
class FlatpickrField extends Vue {
    @Setup((props) =>
        useField<string | number>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, type: props.type, syncVModel: true, validateOnValueUpdate: true })
    )
    readonly field!: ReturnType<typeof useField>

    @Model({ type: String })
    value!: string

    @Prop({ type: Object, default: () => [] })
    readonly errors!: []

    @Prop({ type: String })
    readonly name!: string

    @Prop({ type: [String, Object] })
    readonly rules!: string | object

    @Prop({ type: Object, default: () => { } })
    readonly options!: object

    @Prop({ type: String })
    readonly label!: string

    get state() {
        if (!this.field?.meta.dirty && !this.field?.meta.validated)
            return ''

        return this.field?.meta.valid ? 'is-valid' : 'is-invalid'
    }
}

export default toNative(FlatpickrField)
</script>
