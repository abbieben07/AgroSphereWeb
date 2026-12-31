<template>
	<Auth title="Create your account">
		<template #banner>
			<Alert ref="alert" class="alert-danger">{{ message }}</Alert>
		</template>
		<template #heading>
			<h1 id="title" class="fw-bold mb-2">Create your account</h1>
		</template>
		<Row class="justify-content-center">
			<Col class="col-12 col-md-10 col-lg-8 col-xl-6">
			<Form ref="form" @submit="onSubmit">
				<Row>
					<Col class="col-12 col-md-6">
					<InputField id="firstname" name="firstname" v-model="form_data.firstname" label="First name" rules="required|max:255" autocomplete="given-name" />
					</Col>

					<Col class="col-12 col-md-6">
					<InputField id="lastname" name="lastname" v-model="form_data.lastname" label="Last name" rules="required|max:255" autocomplete="family-name" />
					</Col>
				</Row>
				<Row>
					<Col class="col-12 col-md-6">
					<InputField id="email" name="email" v-model="form_data.email" label="Email" rules="required|email" autocomplete="email" type="email" />
					</Col>
					<Col class="col-12 col-md-6">
					<PhoneField id="phone" name="phone" v-model="form_data.phone" rules="required|phone" autocomplete="tel" />
					</Col>
				</Row>
				<Row>
					<Col class="col-12 col-md-6">
					<PasswordField id="password" name="password" v-model="form_data.password" label="Password" rules="required|password" autocomplete="new-password" :meter="true" />
					</Col>
					<Col class="col-12 col-md-6">
					<PasswordField id="password_confirmation" name="password_confirmation" v-model="form_data.password_confirmation" label="Confirm password" rules="required|confirmed:@password" autocomplete="new-password" />
					</Col>
				</Row>
				<div class="d-flex justify-content-center align-items-center flex-column gap-2 mb-4">
					<Button id="action" type="submit" class="btn-lg btn-primary" :loading :action :done />
					<NuxtLink to="/login" class="link-fx">Log in</NuxtLink>
				</div>
			</Form>
			</Col>
		</Row>
	</Auth>
</template>

<script lang="ts">
import Alert from '@/components/Alert.vue'
import Form from '@/components/Form.vue'
import Auth from '@/templates/Auth.vue'

import { Component, Ref, Vue, Watch, toNative } from 'vue-facing-decorator'

@Component({
	components: {
		Auth,
	},
})
class register extends Vue {
	@Ref('form')
	readonly form!: InstanceType<typeof Form>

	@Ref('alert')
	readonly alert!: InstanceType<typeof Alert>

	loading = false
	done = false
	message = ''

	form_data = {
		firstname: '',
		lastname: '',
		email: '',
		phone: '',
		password: '',
		password_confirmation: '',
	}

	action = {
		normal: 'Create account',
		loading: 'Creating…',
		done: 'Done'
	}

	@Watch('message')
	messageChanged() {
		if (this.message.length > 0)
			this.alert.show()
		else
			this.alert.hide()
	}

	onSubmit(payload: object) {
		if (this.loading) return
		this.message = ''
		this.alert.hide()
		this.loading = true

		useAxios().post('/register', payload)
			.then(() => {
				this.done = true
				useToast().success('Account created.')

				setTimeout(() => this.$router.replace('/login'), 1000)
			})
			.catch((error) => showFormErrors(error, this))
			.finally(() => this.loading = false)
	}
}
export default toNative(register)
</script>
