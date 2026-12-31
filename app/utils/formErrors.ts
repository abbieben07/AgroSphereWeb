import { isAxiosError } from 'axios'

interface FormView {
	form?: { setErrors(errors: Record<string, string[]>): void }
	alert: { setErrors(errors: string[]): void }
}

export function showFormErrors(error: unknown, view: FormView, field = '') {
	const response = isAxiosError(error) ? error.response : undefined
	const errors: Record<string, string[]> = { ...response?.data?.errors }
	if (field === 'email' && errors.identifier) {
		errors.email = errors.identifier
		delete errors.identifier
	}
	const messages = Object.values(errors).flat()
	if (messages.length) {
		view.form?.setErrors(errors)
		view.alert.setErrors(messages)
		return
	}
	const message = response?.status === 419 ? 'Your session expired. Please submit again.' : response?.data?.message
	view.alert.setErrors([message || 'Unable to complete the request. Please try again.'])
}
