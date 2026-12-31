<template>
	<Auth title="Reset your password">
		<template #banner>
			<Alert ref="alert" class="alert-danger" />
		</template>
		<template #heading>
			<h1 id="title" class="fw-bold mb-2">{{ sent ? 'Check your inbox' : 'Reset your password' }}</h1>
		</template>
		<Row class="justify-content-center">
			<Col class="col-12 col-md-10 col-lg-8 col-xl-6">
				<div v-if="sent" role="status">
					<p>If an account matches your email, you’ll receive a password reset link.</p>
					<NuxtLink to="/login" class="link-fx">Back to login</NuxtLink>
				</div>
				<Form v-else ref="form" @submit="onSubmit">
					<Row>
						<Col>
							<InputField id="email" name="email" v-model="form_data.email" label="Email" rules="required|email" autocomplete="email" type="email" />
						</Col>
					</Row>
					<template v-if="reset">
						<Row>
							<Col>
								<PasswordField id="password" name="password" v-model="form_data.password" label="Password" rules="required|password" autocomplete="new-password" :meter="true" />
							</Col>
						</Row>
						<Row>
							<Col>
								<PasswordField id="password_confirmation" name="password_confirmation" v-model="form_data.password_confirmation" label="Confirm password" rules="required|confirmed:@password" autocomplete="new-password" />
							</Col>
						</Row>
					</template>
					<div class="d-flex justify-content-between align-items-center gap-2 mb-4">
						<NuxtLink to="/login" class="link-fx">Back to login</NuxtLink>
						<Button id="action" type="submit" class="btn-lg btn-primary" :loading :action />
					</div>
				</Form>
			</Col>
		</Row>
	</Auth>
</template>

<script lang="ts">
import Alert from '@/components/Alert.vue'
import Auth from '@/templates/Auth.vue'
import Button from '@/components/Button.vue'
import Col from '@/components/Col.vue'
import Form from '@/components/Form.vue'
import InputField from '@/components/InputField.vue'
import PasswordField from '@/components/PasswordField.vue'
import Row from '@/components/Row.vue'
import { useUserStore } from '@/stores/user'
import { showFormErrors } from '@/utils/formErrors'
import { Component, Ref, Setup, Vue, toNative } from 'vue-facing-decorator'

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
class recover extends Vue {
	@Setup(() => useUserStore())
	readonly user!: ReturnType<typeof useUserStore>

	@Ref('form')
	readonly form!: InstanceType<typeof Form>

	@Ref('alert')
	readonly alert!: InstanceType<typeof Alert>

	loading = false
	sent = false
	form_data = { email: '', password: '', password_confirmation: '' }

	created() {
		if (typeof this.$route.query.email === 'string') this.form_data.email = this.$route.query.email
	}

	get reset() {
		return this.$route.path === '/password/reset'
	}

	get action() {
		return {
			normal: this.reset ? 'Reset password' : 'Send reset link',
			loading: 'Please wait…',
			done: 'Done'
		}
	}

	onSubmit(payload: typeof this.form_data) {
		if (this.loading) return
		this.alert.hide()

		const token = this.$route.query.token
		if (this.reset && (!token || typeof token !== 'string')) {
			this.alert.setErrors(['Request a new password reset link.'])
			return
		}

		this.loading = true
		const reset = this.reset
		const path = reset ? '/password/reset' : '/password/recover'
		const data = reset ? { ...this.form_data, token } : { email: payload.email }

		useAxios().post(path, data)
			.then(() => {
				if (!reset) {
					this.sent = true
					return
				}

				this.user.message = 'Password updated. Log in with your new password.'
				return this.$router.replace('/login')
			})
			.catch((error) => showFormErrors(error, this))
			.finally(() => this.loading = false)
	}
}
export default toNative(recover)
</script>
