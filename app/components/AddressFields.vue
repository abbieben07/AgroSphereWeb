<template>
	<fieldset>
		<legend class="fs-6 fw-bold">{{ title || (business ? 'Organization address' : 'Home address') }}</legend>
		<Row>
			<Col>
			<InputField :id="section + '-street'" :name="prefix + '.street'" label="Street address" v-model="form_data.street" :autocomplete="section + ' street-address'" rules="required|max:500" />
			</Col>
		</Row>
		<Row>
			<Col>
			<InputField :id="section + '-city'" :name="prefix + '.city'" label="City" v-model="form_data.city" :autocomplete="section + ' address-level2'" rules="required|max:255" />
			</Col>
		</Row>
		<Row>
			<Col class="col-12 col-md-6">
			<SelectField :id="section + '-state'" :name="prefix + '.state_id'" label="State" v-model="form_data.state_id" rules="required" :options="options_state" />
			</Col>
			<Col class="col-12 col-md-6">
			<SelectField :key="form_data.state_id" :id="section + '-area'" :name="prefix + '.area_id'" label="Area" v-model="form_data.area_id" rules="required" :disabled="!form_data.state_id" :options="options_area" />
			</Col>
		</Row>
	</fieldset>
</template>
<script lang="ts">
import { Component, Model, Prop, Vue, Watch, toNative } from 'vue-facing-decorator'
import Col from './Col.vue'
import InputField from './InputField.vue'
import Row from './Row.vue'
import SelectField from './SelectField.vue'

export interface AddressData {
	street: string
	city: string
	state_id: string
	area_id: string
}

@Component({
	components: {
		Col,
		InputField,
		Row,
		SelectField,
	},
})
class AddressFields extends Vue {
	@Model({ type: Object, required: true })
	form_data!: AddressData

	@Prop({ type: String })
	readonly title?: string

	@Prop({ type: Object })
	readonly initial?: { state_id: string; area_id: string; state: string; area: string }

	@Prop({ type: Boolean, default: false })
	readonly business!: boolean

	get section() {
		return this.business ? 'section-business' : 'section-personal'
	}

	@Prop({ type: String, default: 'address' })
	readonly prefix!: string

	get options_state() {
		return {
			ajax: { url: '/states' },
			data: this.initial ? [{ id: this.initial.state_id, text: this.initial.state }] : [],
		}
	}

	get options_area() {
		return {
			ajax: { url: `/states/${this.form_data.state_id}/areas` },
			data: this.initial && this.initial.state_id === this.form_data.state_id ? [{ id: this.initial.area_id, text: this.initial.area }] : [],
		}
	}

	@Watch('form_data.state_id')
	onStateChanged() {
		this.form_data.area_id = ''
	}
}
export default toNative(AddressFields)
</script>
