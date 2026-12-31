<template>
	<div>
		<div class="d-flex flex-wrap align-items-center justify-content-center gap-2 mb-3">
			<div v-if="search_enabled" class="input-group flex-fill">
				<Input id="location-search" v-model="address" label="Search for an address" @keydown.enter.prevent="onSearchAddress" />
				<button type="button" class="btn btn-alt-primary" :disabled="loading || !address.trim()" @click="onSearchAddress">Search</button>
			</div>
			<span v-if="loading" class="spinner-border spinner-border-sm" role="status" aria-label="Locating"></span>
		</div>
		<div ref="view" class="map rounded"></div>
		<div class="d-flex gap-2 align-items-center mt-2">
			<Input id="latitude" type="number" label="Latitude" step="any" min="-90" max="90" :model-value="value.latitude" :state @update:model-value="onLatitude" class="w-100" />
			<button class="btn btn-sm btn-alt-primary flex-shrink-0 flex-grow-0" type="button" :disabled="loading" @click="onGetLocation">
				<i class="fas fa-location-crosshairs" aria-hidden="true"></i>
			</button>
			<Input id="longitude" type="number" label="Longitude" step="any" min="-180" max="180" :model-value="value.longitude" :state @update:model-value="onLongitude" class="w-100" />

		</div>
		<slot name="error" />
	</div>
</template>

<script lang="ts">
import { icon, map, type Map, marker, type Marker, tileLayer } from 'leaflet'
import iconUrl from 'leaflet/dist/images/marker-icon.png'
import shadowUrl from 'leaflet/dist/images/marker-shadow.png'
import { Component, Model, Prop, Ref, toNative, Vue, Watch } from 'vue-facing-decorator'
import Input from './Input.vue'

export interface Coordinates {
	latitude: number | ''
	longitude: number | ''
}

@Component({
	components: { Input },
	emits: ['update:modelValue'],
})
class Location extends Vue {
	@Prop({ type: String, default: '' })
	readonly state!: string

	@Ref('view')
	readonly view!: HTMLDivElement

	@Model({ type: Object, required: true })
	value!: Coordinates

	map!: Map
	marker?: Marker
	keep_zoom = false
	address = ''
	loading = false
	search_enabled = !!import.meta.env.VITE_GEOAPIFY_API

	mounted() {
		this.map = map(this.view, { zoomAnimation: false }).setView([9.08, 8.68], 6)
		tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
			referrerPolicy: 'strict-origin',
			attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
		}).addTo(this.map)

		this.map.on('click', ({ latlng }) => this.onChange(latlng, true))
		this.onValueChanged()
	}

	beforeUnmount() {
		this.map.remove()
	}

	onLatitude(latitude: number | '') {
		this.value = { ...this.value, latitude }
	}

	onLongitude(longitude: number | '') {
		this.value = { ...this.value, longitude }
	}

	onChange({ lat, lng }: { lat: number; lng: number }, keep_zoom = false) {
		this.keep_zoom = keep_zoom
		this.value = { latitude: Number(lat.toFixed(7)), longitude: Number(lng.toFixed(7)) }
	}

	@Watch('value')
	onValueChanged() {
		const { latitude, longitude } = this.value
		if (latitude === '' || longitude === '' || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
			this.marker?.remove()
			this.marker = undefined
			return
		}

		const point: [number, number] = [latitude, longitude]
		if (this.marker) {
			this.marker.setLatLng(point)
		} else {
			this.marker = marker(point, {
				draggable: true,
				icon: icon({ iconUrl, shadowUrl, iconSize: [25, 41], iconAnchor: [12, 41] }),
			}).addTo(this.map)
			this.marker.on('dragend', () => this.onChange(this.marker!.getLatLng(), true))
		}
		if (!this.keep_zoom) this.map.setView(point, Math.max(this.map.getZoom(), 16), { animate: false })
		this.keep_zoom = false
	}

	onGetLocation() {
		if (!navigator.geolocation) return useToast().error('Location is unavailable. Select a point on the map.')

		this.loading = true
		navigator.geolocation.getCurrentPosition(({ coords }) => {
			this.loading = false
			this.onChange({ lat: coords.latitude, lng: coords.longitude })
		}, () => {
			this.loading = false
			useToast().error('Could not get your location. Select a point on the map.')
		}, { enableHighAccuracy: true, timeout: 15000 })
	}

	onSearchAddress() {
		if (this.loading || !this.address.trim()) return
		this.loading = true

		const params = new URLSearchParams({ text: this.address, apiKey: import.meta.env.VITE_GEOAPIFY_API })
		fetch(`https://api.geoapify.com/v1/geocode/search?${params}`)
			.then(response => response.json())
			.then(({ features }) => {
				if (!features?.length) return useToast().error('Address not found.')
				const { lat, lon } = features[0].properties
				this.onChange({ lat, lng: lon })
			})
			.catch(() => useToast().error('Could not search for this address.'))
			.finally(() => this.loading = false)
	}
}

export default toNative(Location)
</script>

<style lang="scss" scoped>
.map {
	height: clamp(320px, 43vh, 520px);
	isolation: isolate;
}
</style>

<style>
@import 'leaflet/dist/leaflet.css';
</style>
