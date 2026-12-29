<template>
    <JSONEditor v-model="value" v-bind="$attrs" :name :label :state>
        <template #error>
            <Errors :errors="field.errors.value" />
        </template>
    </JSONEditor>
</template>
<script lang="ts">
import { useField } from 'vee-validate'
import { Component, Model, Prop, Setup, Vue, toNative } from 'vue-facing-decorator'
import Errors from './Errors.vue'
import JSONEditor from './JSONEditor.vue'

@Component({
	components: {
		Errors,
		JSONEditor,
	},
})
class JSONEditorField extends Vue {
	@Setup((props) => useField<object>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, syncVModel: true, validateOnValueUpdate: true }))
	readonly field!: ReturnType<typeof useField>

	@Model({ type: Object })
	value!: object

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

export default toNative(JSONEditorField)
</script>
