import { CredoWidgetPaymentProps } from '@/types/credo-widget'
import { useScriptTag } from '@vueuse/core'

let loaded = false

export default async function useCredo(options: Partial<CredoWidgetPaymentProps> = {}) {
	const url = import.meta.env.VITE_APP_ENV == 'testing' ? 'https://pay.credocentral.com/inline.js' : 'https://pay.credodemo.com/inline.js'

	if (!loaded) {
		const { load } = useScriptTag(url)
		await load(true)
		loaded = true
	}

	if (!window.CredoWidget.setup) {
		throw new Error('Credo Widget failed to load')
	}

	const handler = window.CredoWidget.setup({
		key: import.meta.env.VITE_CREDO_API_KEY,
		//channels: ['CARD', 'BANK'],
		...options,
	} as CredoWidgetPaymentProps)

	return handler.openIframe()
}

export function parseUrlParams(url: string): Record<string, string> {
	const params: Record<string, string> = {}
	const queryString = url.split('?')[1] || ''
	const pairs = queryString.split('&')

	for (const pair of pairs) {
		const [key, value] = pair.split('=')
		if (key && value) {
			params[decodeURIComponent(key)] = decodeURIComponent(value)
		}
	}

	return params
}
