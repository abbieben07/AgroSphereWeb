//@ts-ignore
import { Ziggy } from '@/js/ziggy'
import { route } from 'ziggy-js'

export default function useRoute(name: string, params?: Record<string, any>, absolute?: boolean) {
	const config = typeof window !== 'undefined'
		? { ...Ziggy, url: window.location.origin }
		: Ziggy

	return route(name, params, absolute, config)
}
