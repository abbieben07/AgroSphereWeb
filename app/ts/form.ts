import { confirmed, email, length, max, numeric, required } from '@vee-validate/rules'
import { isValidPhoneNumber } from 'libphonenumber-js'
import { defineRule } from 'vee-validate'

export function setValidators() {
	defineRule('required', (value, _, ctx) => required(value) || ctx.field + ' is required.')
	defineRule('location', (value: { latitude: number; longitude: number }) => {
		if (!Number.isFinite(value?.latitude) || !Number.isFinite(value?.longitude)) return 'Select the farm location on the map or enter both coordinates.'
		return (Math.abs(value.latitude) <= 90 && Math.abs(value.longitude) <= 180) || 'Enter a valid latitude and longitude.'
	})
	defineRule('email', (value: string) => email(value) || 'Enter a valid email address.')
	defineRule('website', (value: string) => {
		if (!value) return true
		return (/^https?:\/\//i.test(value) && URL.canParse(value)) || 'Enter a website starting with https:// or http://.'
	})
	defineRule('confirmed', (value: string, [target]: [string]) => confirmed(value, [target]) || 'The passwords do not match.')
	defineRule('max', max)
	defineRule('numeric', numeric)
	defineRule('length', length)
	defineRule('phone', (value: string) => !value || isValidPhoneNumber(value) || 'Enter a valid phone number.')
	defineRule('cac', (value: string) => /^RC-\d{7}$/.test(value) || 'Enter RC- followed by seven digits, e.g. RC-1234567.')
	defineRule('nin', (value: string) => /^\d{11}$/.test(value) || 'Enter all 11 digits of your NIN.')
	defineRule('password', (value: string) => {
		if (typeof value !== 'string') {
			return 'Password must be a string'
		}

		if (value.length < 8) {
			return 'Password must be at least 8 characters long'
		}

		if (!/[A-Z]/.test(value)) {
			return 'Password must contain at least one uppercase letter'
		}

		if (!/[a-z]/.test(value)) {
			return 'Password must contain at least one lowercase letter'
		}

		if (!/\d/.test(value)) {
			return 'Password must contain at least one number'
		}

		if (!/[!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~]/.test(value)) {
			return 'Password must contain at least one special character'
		}

		return true
	})
}
