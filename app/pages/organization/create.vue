<template>
	<Blank title="Organization profile">
		<template #banner>
			<Alert ref="alert" class="alert-danger mx-auto profile" />
		</template>
		<Row class="justify-content-center py-md-4">
			<Col class="col-12 profile">
			<Block :padding="false" class="shadow-sm">
				<div class="p-4 p-md-5">
					<NuxtLink class="link-fx fs-sm" to="/setup?type=organizational">← Change farming type</NuxtLink>
					<h1 class="h2 fw-bold mt-3 mb-2">Organization profile</h1>
					<p class="text-muted mb-4">Enter the registered details and contact information for your organization.</p>
					<Form ref="form" @submit="onSubmit">
						<Row>
							<Col class="col">
							<InputField id="title" name="title" v-model="form_data.title" label="Organization name" autocomplete="organization" rules="required|max:255" />
							</Col>
						</Row>
						<Row>
							<Col class="col-12">
							<InputField id="cac" name="cac" v-model="form_data.cac" label="CAC number" rules="required|cac" maxlength="10" />
							</Col>
						</Row>
						<Row>
							<Col class="col-12 col-md-6">
							<InputField id="email" name="email" v-model="form_data.email" label="Organization email" type="email" autocomplete="email" rules="required|email|max:255" />
							</Col>
							<Col class="col-12 col-md-6">
							<PhoneField id="phone" name="phone" v-model="form_data.phone" label="Organization phone" autocomplete="tel" rules="required|phone" />
							</Col>
						</Row>
						<Row>
							<Col>
							<InputField id="website" name="website" v-model="form_data.website" label="Website (optional)" type="url" autocomplete="url" rules="website|max:255" />
							</Col>
						</Row>
						<AddressFields v-model="form_data.address" business />
						<Button id="action" type="submit" class="btn-lg btn-primary w-100 mt-2" :loading :action :done />
					</Form>
				</div>
			</Block>
			</Col>
		</Row>
	</Blank>
</template>

<script lang="ts">
import AddressFields from '@/components/AddressFields.vue'
import Alert from '@/components/Alert.vue'
import Block from '@/components/Block.vue'
import Button from '@/components/Button.vue'
import Col from '@/components/Col.vue'
import Form from '@/components/Form.vue'
import InputField from '@/components/InputField.vue'
import PhoneField from '@/components/PhoneField.vue'
import Row from '@/components/Row.vue'
import { useUserStore } from '@/stores/user'
import Blank from '@/templates/Blank.vue'
import { Component, Ref, Setup, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: {
		Blank, AddressFields, Alert, Block, Button, Col, Form, InputField, PhoneField, Row
	},
})
class create extends Vue {
	@Setup(() => useUserStore())
	readonly userStore!: ReturnType<typeof useUserStore>

	@Ref('form')
	readonly form!: InstanceType<typeof Form>

	@Ref('alert')
	readonly alert!: InstanceType<typeof Alert>

	loading = false
	done = false

	form_data = {
		title: '',
		cac: 'RC-',
		email: '',
		phone: '',
		website: '',
		address: { street: '', city: '', state_id: '', area_id: '' }
	}

	action = {
		normal: 'Create organization',
		loading: 'Saving…',
		done: 'Saved'
	}

	onSubmit() {
		if (this.loading || this.done) return
		this.alert.hide()
		this.loading = true

		useAxios()
			.post('/organization/create', this.form_data)
			.then(({ data }) => {
				this.userStore.setUser(data.user)
				this.done = true

				return this.$router.replace('/organization/invite')
			})
			.catch((error) => showFormErrors(error, this))
			.finally(() => this.loading = false)
	}
}

export default toNative(create)
</script>

<style lang="scss" scoped>
.profile {
	max-width: 46rem;
}
</style>
