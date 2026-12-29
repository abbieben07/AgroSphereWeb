<script lang="ts">
import AddressFields from '@/vue/components/AddressFields.vue'
import type { AddressState } from '@/models/Address'
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'

@Component({ emits: ['update:farmerType'], components: { AddressFields } })
class RegistrationDetails extends Vue {
	@Prop({ type: Array, required: true })
	readonly states!: AddressState[]

	@Prop({ type: Array, required: true })
	readonly gidTypes!: { name: string; value: string }[]

	@Prop({ type: Number, required: true })
	readonly step!: number

	@Prop({ type: String, required: true })
	readonly farmerType!: string
}
export default toNative(RegistrationDetails)
</script>
<template>
	<div class="details">
		<div v-show="step === 2" :data-current="step === 2" class="details">
			<fieldset>
				<legend>Who are you registering?</legend>
				<div class="pair">
					<label class="choice"><input type="radio" name="farmer_type" value="individual" :checked="farmerType === 'individual'" @change="$emit('update:farmerType', 'individual')" /> Myself</label>
					<label class="choice"><input type="radio" name="farmer_type" value="organizational" :checked="farmerType === 'organizational'" @change="$emit('update:farmerType', 'organizational')" /> An organisation</label>
				</div>
			</fieldset>

			<fieldset>
				<legend>{{ farmerType === 'individual' ? 'Personal details' : 'Contact person' }}</legend>
				<div class="pair">
					<label
						>Government ID type<select name="gid_type" class="form-select" required>
							<option value="">Select ID type</option>
							<option v-for="item in gidTypes" :key="item.value" :value="item.value">{{ item.name }}</option>
						</select></label
					>
					<label>Government ID number<input name="gid" class="form-control" autocomplete="off" maxlength="64" required /></label>
				</div>
			</fieldset>
			<AddressFields :states="states" />
		</div>
		<div v-if="farmerType === 'organizational'" v-show="step === 3" :data-current="step === 3" class="details">
			<fieldset>
				<legend>Organisation details</legend>
				<div class="pair">
					<label>Organisation name<input class="form-control" autocomplete="organization" name="organization[title]" required maxlength="255" /></label>
					<label>CAC registration number<input class="form-control" name="organization[cac]" required maxlength="64" /></label>
				</div>
			</fieldset>

			<AddressFields :states="states" prefix="organization[address]" business />
		</div>
	</div>
</template>
<style scoped>
.details {
	display: grid;
	gap: 1.15rem;
}
fieldset {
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
.pair {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: 0.9rem 1.1rem;
}
.pair label {
	min-width: 0;
	font-size: 0.92rem;
}
.pair .choice {
	display: flex;
	align-items: center;
	gap: 0.7rem;
	cursor: pointer;
	border: 1px solid #b9ccc1;
	padding: 0.8rem 1rem;
	border-radius: 0.55rem;
	background: white;
}
.choice:has(:checked) {
	border-color: #176245;
	background: #eaf5ec;
	color: #134b36;
	box-shadow: inset 0 0 0 1px #176245;
}
.choice input {
	accent-color: #176245;
	width: 1rem;
	height: 1rem;
	flex-shrink: 0;
}
@media (max-width: 570px) {
	.pair {
		grid-template-columns: minmax(0, 1fr);
		gap: 0.75rem;
	}
}
</style>
