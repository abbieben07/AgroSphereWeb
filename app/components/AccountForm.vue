<template>
	<Form ref="form" @submit="onSubmit">
		<Alert ref="alert" class="alert-danger">{{ message }}</Alert>
		<slot />
		<Button type="submit" class="btn-primary w-100" :loading :action="{ normal: submitLabel, loading: 'Please wait…' }" />
	</Form>
</template>

<script lang="ts">
import Alert from './Alert.vue'
import Button from './Button.vue'
import Form from './Form.vue'
import { router } from '@inertiajs/vue3'
import { Component, Prop, Ref, Vue, Watch, toNative } from 'vue-facing-decorator'

@Component({ components: { Alert, Button, Form } })
class AccountForm extends Vue {
	@Prop({ type: String, required: true })
	readonly action!: string

	@Prop({ type: String, required: true })
	readonly submitLabel!: string

	@Prop({ type: String, default: 'post' })
	readonly method!: 'post' | 'patch'

	@Prop({ type: Object, default: () => ({}) })
	readonly extra!: Record<string, string>

	@Ref('form')
	readonly form!: InstanceType<typeof Form>

	@Ref('alert')
	readonly alert!: InstanceType<typeof Alert>

	loading = false
	message = ''

	@Watch('message')
	onMessageChanged(message: string) {
		if (message) this.alert.show()
	}

	onSubmit(values: Record<string, string>) {
		if (this.loading) return
		this.message = ''
		this.alert.hide()
		this.loading = true
		router[this.method](
			this.action,
			{ ...values, ...this.extra },
			{
				onError: (errors) => {
					this.alert.setErrors(Object.values(errors).flat())
					this.form.setErrors(errors)
					for (const key of ['password', 'password_confirmation', 'current_password']) {
						if (key in values) this.form.form.setFieldValue(key, '', false)
					}
				},
				onFinish: () => {
					this.loading = false
				},
			},
		)
	}
}
export default toNative(AccountForm)
</script>
