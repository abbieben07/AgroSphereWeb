<template>
    <div v-overlay="loading">
        <div class="input-group mb-3">
            <Input v-model="address" label="Search an Address" />
            <button type="button" class="btn btn-primary" @click="onSearchAddress">Search</button>
        </div>
        <div ref="view" class="map rounded" :class="state" />
        <div class="input-group mt-3">
            <Input type="number" label="Longitude" v-model="value.longitude" class="flex-shrink-1" :state />
            <button class="btn btn-primary flex-shrink-0" type="button" :disabled="!has_live_location" @click="onGetLocation">
                <i class="fas fa-location me-1" />
                <span>Get Live Location</span>
            </button>
            <Input type="number" label="Latitude" v-model="value.latitude" class=" flex-shrink-1" :state />
        </div>
        <slot name="error" />
    </div>
</template>

<script lang="ts">
import { useGeolocation } from '@vueuse/core'
import { map, Map, Marker, marker, tileLayer } from 'leaflet'
import { toValue } from 'vue'
import { Component, Model, Prop, Ref, Setup, toNative, Vue, Watch } from 'vue-facing-decorator'
import { useError } from '../composables/useError.js'
import { useToast } from '../composables/useToast.js'
import Input from './Input.vue'

@Component({
    components: {
        Input
    },
    emits: ['update:modelValue'],
})
class Location extends Vue {
    @Prop({ type: String, default: '' })
    readonly state!: string

    map!: Map
    marker!: Marker

    address = ''

    loading = false

    zoom = 16

    @Ref('view')
    readonly view!: HTMLDivElement

    @Model({ type: Object })
    value!: { latitude: number; longitude: number }

    @Setup(() => useGeolocation())
    readonly geolocation !: ReturnType<typeof useGeolocation>

    get location() {
        return this.map?.getCenter()
    }

    onChange({ lat, lng }: { lat: number, lng: number }) {
        this.value = {
            latitude: lat,
            longitude: lng,
        }
    }

    @Watch('value', { deep: true })
    onValueChanged() {
        if (this.value) {
            this.map.setView([this.value.latitude, this.value.longitude], this.zoom)
            this.marker.setLatLng([this.value.latitude, this.value.longitude])
        }
    }

    get has_live_location() {
        return Boolean(toValue(this.geolocation?.isSupported) && toValue(this.geolocation?.locatedAt))
    }

    get live_location() {
        if (!this.has_live_location) {
            return {
                latitude: null,
                longitude: null
            }
        }

        const coordinates = toValue(this.geolocation?.coords)

        return {
            latitude: coordinates?.latitude,
            longitude: coordinates?.longitude
        }

    }

    mounted() {
        this.geolocation.resume()

        const lat = this.value?.latitude ?? this.live_location.latitude ?? 6.605874
        const lng = this.value?.longitude ?? this.live_location.longitude ?? 3.349149

        this.map = map(this.view)
        this.map.setView([lat, lng], this.zoom)
        this.map.on('click', (e) => {
            this.onChange(e.latlng)
            this.marker.setLatLng(e.latlng)
        })

        tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(this.map)

        this.onChange({ lat, lng })

        this.marker = marker([lat, lng], { draggable: true })
        this.marker.addTo(this.map)
        this.marker.on('dragend', (e) => this.onChange(e.target.getLatLng()))
    }



    updated() {
        if (this.value) {
            this.map.setView([this.value.latitude, this.value.longitude], this.zoom)
        }
    }

    unmounted() {
        this.geolocation.pause()
        //this.map.destroy()
    }

    onGetLocation(e) {
        e.preventDefault()

        const coordinates = toValue(this.geolocation?.coords)
        if (!coordinates) {
            return
        }

        this.value = {
            longitude: coordinates.longitude,
            latitude: coordinates.latitude
        }
    }

    onSearchAddress() {
        this.loading = true
        fetch(`https://api.geoapify.com/v1/geocode/search?text=${this.address}&apiKey=${import.meta.env.VITE_GEOAPIFY_API}`)
            .then(response => response.json())
            .then(json => {
                if (json.features.length > 0) {
                    const feature = json.features[0]
                    this.value = {
                        latitude: feature.properties.lat,
                        longitude: feature.properties.lon
                    }
                } else {
                    useToast().error('Address not found')
                }
            })
            .catch(e => useError(e, this))
            .finally(() => this.loading = false)
    }
}

export default toNative(Location)
</script>
<style lang="scss">
@import 'leaflet/dist/leaflet.css';

.map {
    height: 400px;
    width: 100%;
    overflow: hidden;
    isolation: isolate;
}

.pe-click {
    cursor: pointer;
}
</style>
