<template>
	<Shapefile v-model="value" :name :rules :options :label :state @error="setError">
		<template #error>
			<Errors :errors="field.errors.value" />
		</template>
		<slot />
	</Shapefile>
</template>

<script lang="ts">
import { useField } from 'vee-validate'
import { Component, Model, Prop, Setup, Vue, toNative } from 'vue-facing-decorator'
import Errors from './Errors.vue'
import Field from './Field.vue'
import Shapefile from './Shapefile.vue'

@Component({
	components: {
		Errors,
		Field,
		Shapefile,
	},
})
class ShapefileField extends Vue {
	shapefile2!: any

	@Setup((props) => useField<string | number>(props.name, props.rules, { initialValue: props.modelValue, label: props.label, type: props.type, syncVModel: true }))
	readonly field!: ReturnType<typeof useField>

	@Model({ type: Object, default: null })
	value!: GeoJSON.Feature<GeoJSON.Polygon> | null

	@Prop({ type: Object })
	readonly options!: object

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

	setError(error: any) {
		this.field.setErrors([error])
	}
}

export default toNative(ShapefileField)
</script>
