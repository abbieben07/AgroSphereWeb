<template>
	<Blank title="Verify your phone number">
		<template #banner>
			<Alert ref="alert" class="alert-danger mx-auto verification" />
		</template>
		<Row class="justify-content-center py-md-4">
			<Col class="col-12 verification">
				<Block :padding="false" class="shadow-sm">
					<div class="text-center p-4 px-sm-5 pt-sm-5 pb-sm-4">
						<img src="@/assets/images/verify-phone.svg" width="144" height="100" class="mb-3" alt="" />
						<h1 id="title" class="h2 fw-bold mb-2">Verify your phone number</h1>
						<p class="text-muted mb-1" aria-live="polite">{{ sent ? 'Enter the six-digit code sent to' : 'We’ll text a six-digit code to' }}</p>
						<p class="fw-semibold text-primary text-break mb-4">{{ userStore.phone }}</p>

						<Form v-if="sent" ref="form" @submit="onSubmit">
							<CodeField id="num1" name="code" label="Verification code" v-model="form_data.code" rules="required|numeric|length:6" />
							<Button id="action" type="submit" class="btn-lg btn-primary w-100 mt-2" :loading :action :done :disabled="loading || sending || done" />
						</Form>

						<button id="send" type="button" :class="sent ? 'resend mt-3' : 'btn btn-lg btn-primary w-100'" :disabled="sending || loading || done || timeout > 0" @click="onSend">
							<span v-if="sending" class="spinner-border spinner-border-sm me-2" aria-hidden="true" />
							{{ send_label }}
						</button>
					</div>
					<template #footer>
						<p class="text-center text-muted mb-0 pt-3 border-top">Make sure you have a mobile signal to receive the text.</p>
					</template>
				</Block>
			</Col>
		</Row>
	</Blank>
</template>

<script lang="ts">
import Alert from '@/components/Alert.vue'
import Block from '@/components/Block.vue'
import Button from '@/components/Button.vue'
import CodeField from '@/components/CodeField.vue'
import Col from '@/components/Col.vue'
import Form from '@/components/Form.vue'
import Row from '@/components/Row.vue'
import { useUserStore } from '@/stores/user'
import Blank from '@/templates/Blank.vue'
import { Component, Ref, Setup, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: {
		Alert,
		Blank,
		Block,
		Button,
		CodeField,
		Col,
		Form,
		Row,
	},
})
class phone extends Vue {
	@Setup(() => useUserStore())
	readonly userStore!: ReturnType<typeof useUserStore>

	@Ref('form')
	readonly form!: InstanceType<typeof Form>

	@Ref('alert')
	readonly alert!: InstanceType<typeof Alert>

	loading = false
	done = false
	sending = false
	sent = false

	timeout = 0
	timer?: ReturnType<typeof setInterval>

	form_data = {
		code: ''
	}

	action = {
		normal: 'Verify code',
		loading: 'Verifying…',
		done: 'Done'
	}

	get send_label() {
		if (this.sending) return 'Sending…'
		if (this.timeout) return 'Resend in ' + this.timeout + 's'
		return this.sent ? 'Resend code' : 'Send code'
	}

	onSend() {
		if (this.sending || this.loading || this.done || this.timeout) return
		this.alert.hide()
		this.sending = true

		useAxios()
			.post('/verify/phone/send')
			.then(() => {
				this.form_data.code = ''
				useToast().success('Verification code sent.')
				this.sent = true
				this.buttonTimer()
			})
			.catch((error) => showFormErrors(error, this))
			.finally(() => this.sending = false)
	}

	buttonTimer() {
		this.timeout = 60
		this.timer = setInterval(() => {
			this.timeout--

			if (this.timeout === 0) this.clearTimer()
		}, 1000)
	}

	clearTimer() {
		clearInterval(this.timer)
		this.timer = undefined
		this.timeout = 0
	}

	beforeUnmount() {
		this.clearTimer()
	}

	onSubmit(payload: typeof this.form_data) {
		if (this.loading || this.sending || this.done) return
		this.alert.hide()
		this.loading = true

		useAxios()
			.post('/verify/phone', payload)
			.then(({ data }) => {
				this.userStore.setUser(data.user)

				this.done = true

				return this.$router.replace(this.userStore.type ? '/profile' : '/setup')
			})
			.catch((error) => showFormErrors(error, this))
			.finally(() => this.loading = false)
	}
}

export default toNative(phone)
</script>

<style lang="scss" scoped>
.verification {
	max-width: 31rem;
}

.resend {
	background: transparent;
	border: 0;
	color: #2f7a3b;
	font-weight: 600;

	&:disabled {
		color: #52645a;
		font-weight: 400;
	}
}
</style>
