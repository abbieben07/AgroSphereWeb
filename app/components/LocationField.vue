<template>
    <Location :label :name :type :state :model-value="value" @update:model-value="onValueChanged">
        <template #error>
            <Errors :errors="field?.errors?.value ?? []" />
        </template>
    </Location>
</template>

<script lang="ts">
import { useField } from 'vee-validate'
import { Component, Model, Prop, Setup, Vue, toNative } from 'vue-facing-decorator'
import Errors from './Errors.vue'
import Location, { type Coordinates } from './Location.vue'

@Component({
    components: {
        Errors,
        Location,
    },
    emits: ['update:modelValue'],
})
class LocationField extends Vue {
    @Setup((props) => useField<Coordinates>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, type: props.type, syncVModel: true, validateOnValueUpdate: true }))
    readonly field!: ReturnType<typeof useField>

    @Model({ type: Object })
    value!: Coordinates

    @Prop({ type: String })
    readonly name!: string

    @Prop({ type: [String, Object] })
    readonly rules!: string | object

    @Prop({ type: String })
    readonly label!: string

    @Prop({ type: String, default: 'text' })
    readonly type!: string

    onValueChanged(value: Coordinates) {
        this.value = value
        this.field.setValue(value)
    }

    get state() {
        if (!this.field?.meta.dirty && !this.field?.meta.validated)
            return ''

        return this.field?.meta.valid ? 'is-valid' : 'is-invalid'
    }
}

export default toNative(LocationField)
</script>

<style></style>
