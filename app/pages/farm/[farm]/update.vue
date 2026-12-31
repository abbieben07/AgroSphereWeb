<template>
	<App title="Edit farm">
		<template #banner>
			<Alert ref="alert" class="alert-danger" />
		</template>
		<NuxtLink class="link-fx d-inline-block mb-3" to="/farm/group">← All farms</NuxtLink>
		<p v-if="error" class="alert alert-danger" role="alert">
			Couldn’t load this farm.
			<button type="button" class="btn btn-link" @click="load">Try again</button>
		</p>
		<Form v-else-if="farm" ref="form" @submit="onSubmit">
			<Row>
				<Col class="col-12 col-xl-5">
					<Block class="h-100">
						<template #header>
							<h2 class="block-title">Farm details</h2>
						</template>
						<template #actions>
							<span class="badge bg-success-light text-success"><i class="fa fa-seedling me-1" aria-hidden="true"></i> Crop</span>
						</template>
						<Row>
							<Col class="col-12">
								<InputField id="name" name="name" label="Farm name" v-model="form_data.name" rules="required|max:255" />
							</Col>
							<Col class="col-12">
								<InputField id="declared_area_ha" name="declared_area_ha" label="Size in hectares (optional)" v-model="form_data.declared_area_ha" type="number" min="0.00000001" step="any" />
							</Col>
							<Col class="col-12">
								<SelectField id="status" name="status" label="Status" v-model="form_data.status" rules="required">
									<option value="active">Active</option>
									<option value="archived">Archived</option>
								</SelectField>
							</Col>
						</Row>
						<AddressFields title="Farm address" :initial="farm" v-model="form_data.address" />
					</Block>
				</Col>
				<Col class="col-12 col-xl-7">
					<Block class="h-100">
						<template #header>
							<h2 class="block-title">Farm location</h2>
						</template>
						<p class="text-muted fs-sm mb-2">Select a point on the map or enter the farm’s coordinates. Drag the pin to adjust it.</p>
						<LocationField id="location" name="location" label="Farm location" v-model="form_data.location" rules="location" />
					</Block>
				</Col>
			</Row>
			<div class="d-flex justify-content-end gap-2">
				<NuxtLink class="btn btn-alt-secondary" :to="`/farm/${farm.id}/single`">Cancel</NuxtLink>
				<Button id="action" class="btn-primary" :loading :action :done />
			</div>
		</Form>
		<p v-else role="status">Loading farm…</p>
	</App>
</template>

<script lang="ts">
import AddressFields from '@/components/AddressFields.vue'
import Alert from '@/components/Alert.vue'
import Block from '@/components/Block.vue'
import Button from '@/components/Button.vue'
import Col from '@/components/Col.vue'
import Form from '@/components/Form.vue'
import InputField from '@/components/InputField.vue'
import type { Coordinates } from '@/components/Location.vue'
import LocationField from '@/components/LocationField.vue'
import Row from '@/components/Row.vue'
import SelectField from '@/components/SelectField.vue'
import type Farm from '@/models/Farm'
import App from '@/templates/App.vue'
import { Component, Ref, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: { App, AddressFields, Alert, Block, Button, Col, Form, InputField, LocationField, Row, SelectField },
})
class update extends Vue {
	@Ref('form')
	readonly form!: InstanceType<typeof Form>

	@Ref('alert')
	readonly alert!: InstanceType<typeof Alert>

	farm: Farm | null = null
	error = false
	loading = false
	done = false

	form_data = {
		name: '',
		type_code: 'crop',
		status: '',
		declared_area_ha: '',
		location: { latitude: '', longitude: '' } as Coordinates,
		address: { street: '', city: '', state_id: '', area_id: '' }
	}

	action = {
		normal: 'Save changes',
		loading: 'Saving…',
		done: 'Saved'
	}

	mounted() {
		this.load()
	}

	load() {
		this.error = false

		useAxios()
			.get<{ farm: Farm }>(`/farm/${this.$route.params.farm}`)
			.then(({ data }) => {
				const farm = data.farm
				if (!farm.can_update) return this.$router.replace(`/farm/${farm.id}/single`)

				this.form_data = {
					name: farm.name,
					type_code: farm.type_code,
					status: farm.status,
					declared_area_ha: farm.declared_area_ha ?? '',
					location: {
						latitude: farm.lat == null ? '' : Number(farm.lat),
						longitude: farm.lon == null ? '' : Number(farm.lon),
					},
					address: {
						street: farm.address?.street ?? '',
						city: farm.address?.city ?? '',
						state_id: farm.state_id,
						area_id: farm.area_id,
					},
				}
				this.farm = farm
			})
			.catch(() => this.error = true)
	}

	onSubmit() {
		if (this.loading || this.done) return
		this.alert.hide()
		this.loading = true

		useAxios()
			.patch<{ farm: Farm }>(`/farm/${this.$route.params.farm}/update`, this.form_data)
			.then(({ data }) => {
				this.done = true

				return this.$router.replace(`/farm/${data.farm.id}/single`)
			})
			.catch((error) => showFormErrors(error, this))
			.finally(() => this.loading = false)
	}
}

export default toNative(update)
</script>
