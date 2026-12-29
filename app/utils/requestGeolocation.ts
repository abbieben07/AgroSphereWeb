import { useGeolocation } from '@vueuse/core'
import { toValue } from 'vue'

let browserGeolocation: ReturnType<typeof useGeolocation> | null = null

const getBrowserGeolocation = (): ReturnType<typeof useGeolocation> | null => {
	if (typeof window === 'undefined') {
		return null
	}

	browserGeolocation ??= useGeolocation()
	browserGeolocation.resume()

	return browserGeolocation
}

export const requestGeolocationHeaders = (): Record<string, string> => {
	const coordinates = toValue(getBrowserGeolocation()?.coords)

	if (!coordinates) {
		return {}
	}

	return {
		'X-Geo-Latitude': String(coordinates.latitude),
		'X-Geo-Longitude': String(coordinates.longitude),
		...(coordinates.accuracy ? { 'X-Geo-Accuracy': String(coordinates.accuracy) } : {}),
	}
}
