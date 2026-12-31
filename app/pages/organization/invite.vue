<template>
	<Blank title="Invite members">
		<template #banner>
			<Alert ref="alert" class="alert-danger mx-auto invite" />
		</template>
		<Row class="justify-content-center py-md-4">
			<Col class="col-12 invite">
				<Block :padding="false" class="shadow-sm">
					<div class="p-4 p-md-5">
						<img src="@/assets/images/invite-members.svg" width="84" height="58" class="mb-3" alt="" />
						<h1 class="h2 fw-bold mb-2">Invite members</h1>
						<p class="text-muted mb-4">Enter an email address to send someone a link to join your organization.</p>
						<Form ref="form" @submit="onSubmit">
							<Row>
								<Col>
									<InputField id="email" name="email" v-model="form_data.email" label="Member email" rules="required|email|max:255" type="email" autocomplete="off" :disabled="loading" />
								</Col>
							</Row>
							<Button id="action" type="submit" class="btn-lg btn-primary w-100" :loading :action />
						</Form>
						<div aria-live="polite">
							<ul v-if="invited.length" class="list-unstyled mt-3 mb-0">
								<li v-for="email in invited" :key="email" class="d-flex align-items-center justify-content-between gap-2 py-2 border-bottom">
									<span class="text-break">{{ email }}</span>
									<span class="text-success fs-sm">Invited</span>
								</li>
							</ul>
						</div>
						<div class="text-center mt-4">
							<button type="button" class="btn btn-link" :disabled="loading" @click="finish">
								{{ invited.length ? 'Go to dashboard' : 'Skip for now' }}
							</button>
						</div>
					</div>
				</Block>
			</Col>
		</Row>
	</Blank>
</template>

<script lang="ts">
import Alert from '@/components/Alert.vue'
import Block from '@/components/Block.vue'
import Button from '@/components/Button.vue'
import Col from '@/components/Col.vue'
import Form from '@/components/Form.vue'
import InputField from '@/components/InputField.vue'
import Row from '@/components/Row.vue'
import Blank from '@/templates/Blank.vue'
import { Component, Ref, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: { Alert, Blank, Block, Button, Col, Form, InputField, Row },
})
class invite extends Vue {
	@Ref('form')
	readonly form!: InstanceType<typeof Form>

	@Ref('alert')
	readonly alert!: InstanceType<typeof Alert>

	loading = false
	invited: string[] = []

	form_data = {
		email: ''
	}

	action = {
		normal: 'Send invitation',
		loading: 'Sending…'
	}

	onSubmit(payload: typeof this.form_data) {
		if (this.loading) return
		this.alert.hide()

		const email = payload.email.trim().toLowerCase()
		if (this.invited.includes(email)) {
			this.form.setErrors({ email: ['You already invited this email address.'] })
			return
		}

		this.loading = true

		useAxios()
			.post('/organization/invitations', { email })
			.then(() => {
				this.invited.push(email)
				this.form.reset()
				this.form_data.email = ''
				useToast().success('Invitation sent.')
			})
			.catch((error) => showFormErrors(error, this))
			.finally(() => this.loading = false)
	}

	finish() {
		return this.$router.replace('/')
	}
}

export default toNative(invite)
</script>

<style lang="scss" scoped>
.invite {
	max-width: 35rem;
}
</style>
