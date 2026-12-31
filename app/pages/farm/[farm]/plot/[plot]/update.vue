<template>
	<App title="Edit plot">
		<template #banner>
			<Alert ref="alert" class="alert-danger" />
		</template>
		<NuxtLink class="link-fx d-inline-block mb-3" :to="`${path}/group`">← All plots</NuxtLink>
		<p v-if="error" class="alert alert-danger" role="alert">
			Couldn’t load this plot.
			<button type="button" class="btn btn-link" @click="load">Try again</button>
		</p>
		<Form v-else-if="farm" ref="form" @submit="onSubmit">
			<Row>
				<Col class="col-12 col-xl-5">
					<Block>
						<template #header>
							<h2 class="block-title">Plot details</h2>
						</template>
						<p class="text-muted text-break"><i class="fa fa-tractor me-2" aria-hidden="true"></i>{{ farm.name }}</p>
						<Row>
							<Col class="col-12">
								<InputField id="name" name="name" label="Plot name" v-model="form_data.name" rules="required|max:255" />
							</Col>
							<Col class="col-12">
								<InputField id="code" name="code" label="Plot code" v-model="form_data.code" rules="required|max:255" />
							</Col>
						</Row>
						<h3 class="fs-6 mb-2">Soil and terrain <span class="text-muted fw-normal">(optional)</span></h3>
						<Row>
							<Col class="col-12">
								<SelectField id="soil_type" name="soil_type" label="Soil type" v-model="form_data.soil_type" :options="options_soil" />
							</Col>
							<Col class="col-12">
								<InputField id="drainage_type" name="drainage_type" label="Drainage type" v-model="form_data.drainage_type" rules="max:255" />
							</Col>
							<Col class="col-6">
								<InputField id="elevation" name="elevation" label="Elevation (m)" v-model="form_data.elevation" type="number" step="0.001" />
							</Col>
							<Col class="col-6">
								<InputField id="slope" name="slope" label="Slope" v-model="form_data.slope" type="number" min="0" step="0.001" />
							</Col>
						</Row>
					</Block>
				</Col>
				<Col class="col-12 col-xl-7">
					<Block>
						<template #header>
							<h2 class="block-title">Plot boundary</h2>
						</template>
						<p class="text-muted fs-sm">Draw one polygon or upload a ZIP containing the .shp, .shx, .dbf and .prj files. The boundary determines the plot area.</p>
						<ShapefileField id="boundary" name="boundary" label="Plot boundary" v-model="form_data.boundary" :center rules="required" />
					</Block>
				</Col>
			</Row>
			<div class="d-flex justify-content-end gap-2">
				<NuxtLink class="btn btn-alt-secondary" :to="`${path}/${$route.params.plot}/single`">Cancel</NuxtLink>
				<Button id="action" class="btn-primary" :loading :action :done />
			</div>
		</Form>
		<p v-else role="status">Loading plot…</p>
	</App>
</template>

<script lang="ts">
import Alert from '@/components/Alert.vue'
import Block from '@/components/Block.vue'
import Button from '@/components/Button.vue'
import Col from '@/components/Col.vue'
import Form from '@/components/Form.vue'
import InputField from '@/components/InputField.vue'
import Row from '@/components/Row.vue'
import SelectField from '@/components/SelectField.vue'
import ShapefileField from '@/components/ShapefileField.vue'
import type Farm from '@/models/Farm'
import type Plot from '@/models/Plot'
import { soils } from '@/models/Plot'
import App from '@/templates/App.vue'
import { Component, Ref, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: { App, Alert, Block, Button, Col, Form, InputField, Row, SelectField, ShapefileField },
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
	options_soil = { data: soils, minimumResultsForSearch: 5 }

	form_data = {
		name: '',
		code: '',
		soil_type: '',
		drainage_type: '',
		elevation: '',
		slope: '',
		boundary: null as Plot['boundary'],
	}

	action = {
		normal: 'Save changes',
		loading: 'Saving…',
		done: 'Saved',
	}

	get path() {
		return `/farm/${this.$route.params.farm}/plot`
	}

	get center() {
		if (this.farm?.lat == null || this.farm.lon == null) return
		return { latitude: Number(this.farm.lat), longitude: Number(this.farm.lon) }
	}

	mounted() {
		this.load()
	}

	load() {
		this.error = false

		useAxios()
			.get<{ farm: Farm; plot: Plot }>(`${this.path}/${this.$route.params.plot}`)
			.then(({ data }) => {
				const plot = data.plot
				if (!plot.can_update) return this.$router.replace(`${this.path}/${plot.id}/single`)

				this.form_data = {
					name: plot.name,
					code: plot.code,
					soil_type: plot.soil_type ?? '',
					drainage_type: plot.drainage_type ?? '',
					elevation: plot.elevation ?? '',
					slope: plot.slope ?? '',
					boundary: plot.boundary,
				}
				this.farm = data.farm
			})
			.catch(() => this.error = true)
	}

	onSubmit() {
		if (this.loading || this.done) return
		this.alert.hide()
		this.loading = true

		useAxios()
			.patch<{ plot: Plot }>(`${this.path}/${this.$route.params.plot}/update`, this.form_data)
			.then(({ data }) => {
				this.done = true

				return this.$router.replace(`${this.path}/${data.plot.id}/single`)
			})
			.catch((error) => showFormErrors(error, this))
			.finally(() => this.loading = false)
	}
}

export default toNative(update)
</script>
