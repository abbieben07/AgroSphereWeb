import axios from 'axios'
import { requestGeolocationHeaders } from './requestGeolocation'

const IDLE_REFRESH_TIMEOUT = 1000 * 60 * 15 // 15 minutes
const SERVICE_UNAVAILABLE_RELOAD_KEY = 'axios:service-unavailable-reloaded'
let lastUserActivity = Date.now()

const updateLastActivity = (): void => {
	lastUserActivity = Date.now()
}

const reloadIfIdle = (): void => {
	const now = Date.now()
	if (now - lastUserActivity >= IDLE_REFRESH_TIMEOUT) {
		window.location.reload()
	}
}

const reloadAfterServiceUnavailable = (): void => {
	if (typeof window === 'undefined') {
		return
	}

	try {
		if (window.sessionStorage.getItem(SERVICE_UNAVAILABLE_RELOAD_KEY) === '1') {
			return
		}

		window.sessionStorage.setItem(SERVICE_UNAVAILABLE_RELOAD_KEY, '1')
	} catch {
		return
	}

	window.location.reload()
}

if (typeof window !== 'undefined') {
	const activityEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'visibilitychange'] as const

	activityEvents.forEach((event) => {
		window.addEventListener(event, updateLastActivity, { passive: true })
	})

	window.addEventListener('focus', reloadIfIdle)
	document.addEventListener('visibilitychange', () => {
		if (!document.hidden) {
			reloadIfIdle()
		}
	})
}

export function createApiClient(baseURL: string, onExpired: () => void) {
	const origin = new URL(baseURL, window.location.origin).origin
	const client = axios.create({
		baseURL,
		withCredentials: true,
		withXSRFToken: true,
		xsrfCookieName: 'XSRF-TOKEN',
		xsrfHeaderName: 'X-XSRF-TOKEN',
		headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
	})

	if (import.meta.env.DEV) {
		document.cookie = 'XDEBUG_SESSION=start; Path=/'
		client.defaults.headers.common.XDEBUG_SESSION = 'vsc'
	}

	const hasCsrfCookie = () => /(?:^|;\s*)XSRF-TOKEN=[^;]+/.test(document.cookie)
	let csrf: Promise<void> | undefined
	let refresh = false

	function initializeCsrf() {
		csrf ??= client.get('/sanctum/csrf-cookie', { baseURL: origin })
			.then(() => {
				if (!hasCsrfCookie()) throw new Error('The browser did not receive the Laravel CSRF cookie.')
				refresh = false
			})
			.finally(() => { csrf = undefined })
		return csrf
	}

	client.interceptors.request.use(async (config) => {
		const url = new URL(client.getUri(config), window.location.origin)
		if (url.origin !== origin) throw new Error('Unexpected API origin.')

		if (!['get', 'head', 'options'].includes(config.method ?? 'get')) {
			if (refresh || !hasCsrfCookie()) await initializeCsrf()
		}
		if (url.pathname !== '/sanctum/csrf-cookie' && config.url !== '/user') {
			config.headers.set(requestGeolocationHeaders())
		}
		return config
	})

	client.interceptors.response.use(
		(response) => {
			try {
				window.sessionStorage.removeItem(SERVICE_UNAVAILABLE_RELOAD_KEY)
			} catch {
				// Storage may be disabled.
			}
			return response
		},
		(error) => {
			const status = error.response?.status
			if (status === 419) refresh = true
			if (status === 401 || status === 419) onExpired()
			if (status === 503) reloadAfterServiceUnavailable()
			return Promise.reject(error)
		},
	)

	return client
}
