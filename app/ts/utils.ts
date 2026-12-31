import Form from '@/components/Form.vue'
import Step from '@/components/Step.vue'
import { useToast } from '@/composables/useToast'
import { type MoneyData } from '@/models/Money'
import { AxiosError } from 'axios'
import parsePhoneNumberFromString from 'libphonenumber-js'
import { DateTime } from 'luxon'
import { QuillDeltaToHtmlConverter } from 'quill-delta-to-html'
import { capitalize } from 'vue'

export const Renderer = {
	date: (value?: string): string => (parseToDateTime(value).isValid ? parseToDateTime(value).toFormat('MMMM d, yyyy') : 'N/A'),
	datetime: (value?: string): string => (parseToDateTime(value).isValid ? parseToDateTime(value).toFormat('MMMM d, yyyy h:mm a') : 'N/A'),
	bool: (value?: boolean): string => (value ? 'Yes' : 'No'),
	enum: (value: string): string => label(value),
	money: (value: MoneyData | number | string, currency: string = 'NGN'): string => {
		if (typeof value === 'number') {
			return (value / 100)?.toLocaleString('en-NG', { style: 'currency', currency })
		} else if (typeof value === 'string') {
			return (Number(value) / 100)?.toLocaleString('en-NG', { style: 'currency', currency })
		} else if (typeof value === 'object') {
			return value.formatted
		} else {
			return '<i>N/A</i>'
		}
	},
	phone: (value: string): string => parsePhoneNumberFromString(value)?.formatInternational() ?? '<i>N/A</i>',
	capitalize: (value: string): string => capitalize(value),
	label: (value: string): string => label(value),
	number: (value: number, decimals = 1, useWords = false, symbol = 't'): string => metricNumber(value, decimals, useWords, symbol),
	content: (data): string => (data?.ops ? new QuillDeltaToHtmlConverter(data.ops).convert() : ''),
}

// Small helper to robustly parse several common date formats into a Luxon DateTime
export function parseToDateTime(value?: string): DateTime {
	if (!value) return DateTime.invalid('empty')

	// Try ISO first
	let dt = DateTime.fromISO(value)
	if (dt.isValid) return dt

	// Try RFC2822
	dt = DateTime.fromRFC2822(value)
	if (dt.isValid) return dt

	// Try SQL
	dt = DateTime.fromSQL(value)
	if (dt.isValid) return dt

	// Fallback to JS Date parsing
	const js = new Date(value)
	if (!isNaN(js.getTime())) {
		return DateTime.fromJSDate(js)
	}

	return DateTime.invalid('unparseable')
}

export function metricNumber(value: number, decimals = 1, useWords = false, symbol = 't'): string {
	if (!isFinite(value)) {
		return String(value)
	}

	const negative = value < 0
	let val = Math.abs(value)

	if (val < 1000) {
		// format and trim trailing zeros and optional decimal point
		const smallFormatted = val.toFixed(decimals).replace(/\.?0+$/, '')
		return (negative ? '-' : '') + smallFormatted + symbol
	}

	const units = ['', 'k', 'M', 'G', 'T', 'P', 'E']
	const words = ['', 'kilo', 'mega', 'giga', 'tera', 'peta', 'exa']

	let idx = 0
	while (val >= 1000 && idx < units.length - 1) {
		val = val / 1000
		idx++
	}

	// format with the requested decimals, trim trailing zeros
	const factor = Math.pow(10, decimals)
	const rounded = Math.round(val * factor) / factor
	const formatted = rounded.toFixed(decimals).replace(/\.?0+$/, '')

	const suffix = useWords ? words[idx] : units[idx]
	const spacer = useWords && suffix ? ' ' : ''

	return (negative ? '-' : '') + formatted + spacer + suffix + symbol
}

export const label = (value: string) =>
	value
		.split('_')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ')

export const error = (e: AxiosError | Error, view?: ViewModel, _toast?: boolean) => {
	console.error(e)

	if (view && typeof view.message !== 'undefined') {
		// @ts-ignore
		view.message = e.response?.data?.message
	}

	if (view?.steps) {
		for (let step of view.steps) {
			// @ts-ignore
			step?.form?.setErrors(e.response?.data?.errors)
		}
	}

	if (view?.form) {
		// @ts-ignore
		view.form.setErrors(e.response?.data?.errors)
	}

	//if (toast) {
	useToast().showToast({
		//@ts-ignore
		message: e.response?.data?.message,
		type: 'error',
		icon: 'fas fa-exclamation-triangle',
	})
	//}
}

interface ViewModel {
	message: string
	form?: InstanceType<typeof Form>
	steps?: InstanceType<typeof Step>[]
}
