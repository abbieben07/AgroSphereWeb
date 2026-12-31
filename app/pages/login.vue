<template>
	<Auth title="Log in">
		<template #banner>
			<Alert ref="alert" class="alert-danger">{{ message }}</Alert>
		</template>
		<template #heading>
			<h1 id="title" class="fw-bold mb-2">Log in</h1>
		</template>
		<Row class="justify-content-center">
			<Col class="col-12 col-md-10 col-lg-6 col-xl-4">
			<Form ref="form" @submit="onSubmit">
				<Row>
					<Col>
					<InputField id="email" name="email" v-model="form_data.email" label="Email" rules="required" autocomplete="email" />
					</Col>
				</Row>
				<Row>
					<Col>
					<PasswordField id="password" name="password" v-model="form_data.password" label="Password" rules="required" autocomplete="current-password" />
					</Col>
				</Row>
				<div class="d-flex justify-content-between align-items-center gap-2 mb-4">
					<NuxtLink to="/forgot-password" class="link-fx">Forgot password?</NuxtLink>
					<Button id="action" type="submit" class="btn-lg btn-primary" :loading :action :done />
				</div>
			</Form>
			<p class="text-center">
				New to AgroSphere?
				<NuxtLink class="link-fx" to="/register">Create account</NuxtLink>
			</p>
			</Col>
		</Row>
	</Auth>
</template>

<script lang="ts">
import Alert from '@/components/Alert.vue'
import Button from '@/components/Button.vue'
import Col from '@/components/Col.vue'
import Form from '@/components/Form.vue'
import InputField from '@/components/InputField.vue'
import PasswordField from '@/components/PasswordField.vue'
import Row from '@/components/Row.vue'
import { useUserStore } from '@/stores/user'
import Auth from '@/templates/Auth.vue'
import { Component, Ref, Setup, Vue, Watch, toNative } from 'vue-facing-decorator'

@Component({
	components: {
		Alert,
		Auth,
		Button,
		Col,
		Form,
		InputField,
		PasswordField,
		Row,
	},
})
class login extends Vue {
	@Setup(() => useUserStore())
	readonly userStore!: ReturnType<typeof useUserStore>

	@Ref('form')
	readonly form!: InstanceType<typeof Form>

	@Ref('alert')
	readonly alert!: InstanceType<typeof Alert>

	loading = false
	done = false

	message = ''

	form_data = {
		email: '',
		password: ''
	}

	action = {
		normal: 'Log in',
		loading: 'Logging in…',
		done: 'Logged In'
	}

	@Watch('message')
	messageChanged() {
		if (this.message.length > 0) this.alert.show()
		else this.alert.hide()
	}


	onSubmit(payload: object) {
		if (this.loading) return

		this.message = ''
		this.loading = true

		useAxios()
			.post('/login', { ...payload, channel: 'web', device: 'Browser' })
			.then(({ data }) => {
				this.userStore.setUser(data.user)

				this.done = true

				useToast().success('Logged in')

				setTimeout(() => this.$router.replace("/"), 500)
			})
			.catch((e) => console.error(e))
			.finally(() => this.loading = false)
	}
}
export default toNative(login)
</script>
