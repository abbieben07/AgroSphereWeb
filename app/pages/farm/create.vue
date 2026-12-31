<template>
	<App title="Create farm">
		<template #banner>
			<Alert ref="alert" class="alert-danger mx-auto" />
		</template>
		<Row class="justify-content-center">
			<Col class="col-12 col-md-8 col-lg-6">
			<NuxtLink class="link-fx d-inline-block mb-3" to="/farms">← All farms</NuxtLink>
			<Block class="shadow-sm">
				<template #header>
					<h2 class="block-title">Farm details</h2>
				</template>
				<template #actions>
					<span class="badge bg-success-light text-success"><i class="fa fa-seedling me-1" aria-hidden="true"></i> Crop</span>
				</template>
				<Form ref="form" @submit="onSubmit">
					<Row>
						<Col class="col-12">
						<InputField id="name" name="name" label="Farm name" v-model="form_data.name" rules="required|max:255" />
						</Col>
					</Row>
					<AddressFields title="Farm address" v-model="form_data.address" />
					<fieldset class="mb-4">
						<legend class="fs-6 fw-bold mb-1">Farm location</legend>
						<p class="text-muted fs-sm mb-2">Select a point on the map or enter the farm’s coordinates. Drag the pin to adjust it.</p>
						<LocationField id="location" name="location" label="Farm location" v-model="form_data.location" rules="location" />
					</fieldset>
					<div class="d-flex justify-content-end gap-2 border-top pt-3">
						<NuxtLink class="btn btn-alt-secondary" to="/farm/group">Cancel</NuxtLink>
						<Button id="action" class="btn-primary" :loading :action :done />
					</div>
				</Form>
			</Block>
			</Col>
		</Row>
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
import type Farm from '@/models/Farm'
import App from '@/templates/App.vue'
import { Component, Ref, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: { App, AddressFields, Alert, Block, Button, Col, Form, InputField, LocationField, Row },
})
class create extends Vue {
	@Ref('form')
	readonly form!: InstanceType<typeof Form>

	@Ref('alert')
	readonly alert!: InstanceType<typeof Alert>

	loading = false
	done = false

	form_data = {
		name: '',
		type_code: 'crop',
		declared_area_ha: '',
		location: { latitude: '', longitude: '' } as Coordinates,
		address: { street: '', city: '', state_id: '', area_id: '' }
	}

	action = {
		normal: 'Create farm',
		loading: 'Saving…',
		done: 'Created'
	}

	onSubmit() {
		if (this.loading || this.done) return
		this.alert.hide()
		this.loading = true

		useAxios()
			.post<{ farm: Farm }>('/farm/create', this.form_data)
			.then(({ data }) => {
				this.done = true

				return this.$router.replace(`/farm/${data.farm.id}/single`)
			})
			.catch((error) => showFormErrors(error, this))
			.finally(() => this.loading = false)
	}
}

export default toNative(create)
</script>