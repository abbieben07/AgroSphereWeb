<template>
	<div v-if="step === 2">
		<Row>
			<Col>
				<SelectField id="gid_type" name="gid_type" label="Government ID type" :options="options_gid_type" v-model="form_data.gid_type" rules="required" />
			</Col>
		</Row>
		<Row>
			<Col>
				<InputField id="gid" :key="form_data.gid_type" name="gid" label="Government ID number" v-model="form_data.gid" autocomplete="off" :rules="form_data.gid_type === 'nin' ? 'required|nin' : 'required|max:64'" />
			</Col>
		</Row>
		<AddressFields v-model="form_data.address" />
	</div>
	<div v-else>
		<Row>
			<Col>
				<InputField id="title" name="organization.title" label="Organisation name" v-model="form_data.organization.title" autocomplete="organization" rules="required|max:255" />
			</Col>
		</Row>
		<Row>
			<Col>
				<InputField id="cac" name="organization.cac" label="CAC registration number" v-model="form_data.organization.cac" rules="required|cac" />
			</Col>
		</Row>
		<AddressFields v-model="form_data.organization.address" prefix="organization.address" business />
	</div>
</template>
<script lang="ts">
import AddressFields, { type AddressData } from './AddressFields.vue'
import Col from './Col.vue'
import InputField from './InputField.vue'
import Row from './Row.vue'
import SelectField from './SelectField.vue'
import { Component, Model, Prop, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: { AddressFields, Col, InputField, Row, SelectField },
})
class RegistrationDetails extends Vue {
	@Model({ type: Object, required: true })
	form_data!: {
		gid: string
		gid_type: string
		address: AddressData
		organization: { title: string; cac: string; address: AddressData }
	}

	@Prop({ type: Array, required: true })
	readonly gidTypes!: { name: string; value: string }[]

	@Prop({ type: Number, required: true })
	readonly step!: number

	get options_gid_type() {
		return { data: this.gidTypes.map(({ name, value }) => ({ id: value, text: name })) }
	}
}
export default toNative(RegistrationDetails)
</script>
