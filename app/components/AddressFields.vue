<script lang="ts">
import type Address from '@/models/Address'
import type { AddressState } from '@/models/Address'
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'

@Component
class AddressFields extends Vue {
	@Prop({ type: Array, required: true })
	readonly states!: AddressState[]

	@Prop({ type: Object, default: null })
	readonly address!: Address | null

	@Prop({ type: String, default: 'address' })
	readonly prefix!: string

	@Prop({ type: Boolean, default: false })
	readonly business!: boolean

	street = ''
	city = ''
	stateId = ''
	areaId = ''

	created() {
		this.street = this.address?.street ?? ''
		this.city = this.address?.city ?? ''
		this.stateId = this.states.find(state => state.id === this.address?.state_id)?.id ?? ''
		this.areaId = this.areas.find(area => area.id === this.address?.area_id)?.id ?? ''
	}

	get areas() {
		return this.states.find(state => state.id === this.stateId)?.areas ?? []
	}

	get section() {
		return this.business ? 'section-business' : 'section-personal'
	}
}
export default toNative(AddressFields)
</script>

<template>
	<fieldset class="address-fields">
		<legend>{{ business ? 'Organisation address' : 'Home address' }}</legend>
		<div class="address-grid">
			<label>Street<input class="form-control" :name="prefix + '[street]'" v-model="street" :autocomplete="section + ' street-address'" required maxlength="500" /></label>
			<label>City<input class="form-control" :name="prefix + '[city]'" v-model="city" :autocomplete="section + ' address-level2'" required maxlength="255" /></label>
			<label>State
				<select class="form-select" :name="prefix + '[state_id]'" v-model="stateId" @change="areaId = ''" required>
					<option value="">Select state</option>
					<option v-for="state in states" :key="state.id" :value="state.id">{{ state.label }}</option>
				</select>
			</label>
			<label>Local government area
				<select class="form-select" :name="prefix + '[area_id]'" v-model="areaId" :disabled="!stateId" required>
					<option value="">{{ stateId ? 'Select area' : 'Select a state first' }}</option>
					<option v-for="area in areas" :key="area.id" :value="area.id">{{ area.label }}</option>
				</select>
			</label>
		</div>
		<p v-if="!states.length" class="text-danger mt-2 mb-0" role="alert">No locations are available. Please contact support.</p>
	</fieldset>
</template>

<style scoped>
.address-fields {
	min-width: 0;
	margin: 0;
	padding: 0;
	border: none;
}
legend {
	float: none;
	font-size: 1rem;
	font-weight: 700;
	color: #16593f;
	margin-bottom: 0.65rem;
}
.address-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
	gap: 0.9rem 1.1rem;
}
label {
	min-width: 0;
	font-size: 0.92rem;
}
</style>
