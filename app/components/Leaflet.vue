<template>
    <div ref="view" class="map rounded" />
</template>

<script lang="ts">
import type { GeoJSON as LeafletGeoJSON } from 'leaflet'
import { geoJSON, icon, map, type Map, type Marker, marker, tileLayer } from 'leaflet'
import iconUrl from 'leaflet/dist/images/marker-icon.png'
import shadowUrl from 'leaflet/dist/images/marker-shadow.png'
import { Component, Prop, Ref, toNative, Vue, Watch } from 'vue-facing-decorator'

type MapLocation = { latitude: number, longitude: number }
type PolygonFeature = GeoJSON.Feature<GeoJSON.Polygon>


@Component
class Leaflet extends Vue {
    @Prop({ type: Object, default: null })
    readonly location!: MapLocation | null

    @Prop({ type: Object })
    readonly center?: MapLocation

    @Prop({ type: Object, default: null })
    readonly polygon!: PolygonFeature | null

    @Prop({ type: Array, default: () => [] })
    readonly polygons!: PolygonFeature[]

    map!: Map
    observer!: ResizeObserver
    marker?: Marker
    polygonLayer?: LeafletGeoJSON

    zoom = 10

    @Ref('view')
    readonly view!: HTMLDivElement

    get mapLocation(): MapLocation {
        return this.location ?? this.center ?? { latitude: 6.4654, longitude: 3.4064 }
    }

    mounted(): void {
        this.map = map(this.view, { zoomAnimation: false })
        this.map.setView([this.mapLocation.latitude, this.mapLocation.longitude], this.center || this.location ? 16 : this.zoom)

        tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            referrerPolicy: 'strict-origin',
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(this.map)
        this.renderLocation()
        this.renderPolygon()

        this.observer = new ResizeObserver(() => {
            if (!this.view.clientWidth || !this.view.clientHeight) return

            this.map.invalidateSize({ animate: false })
            this.fitPolygon()
        })
        this.observer.observe(this.view)
    }

    beforeUnmount(): void {
        this.observer?.disconnect()
        this.map?.remove()
    }

    @Watch('location', { deep: true })
    onLocationChanged(): void {
        if (!this.map) {
            return
        }

        this.renderLocation()
    }

    @Watch('polygon', { deep: true })
    onPolygonChanged(): void {
        if (!this.map) {
            return
        }

        this.renderLocation()
        this.renderPolygon()
    }

    @Watch('polygons', { deep: true })
    onPolygonsChanged(): void {
        if (!this.map) {
            return
        }

        this.renderLocation()
        this.renderPolygon()
    }

    renderLocation(): void {
        if (!this.location || this.polygon) {
            this.marker?.remove()
            this.marker = undefined

            return
        }

        const coordinates: [number, number] = [this.mapLocation.latitude, this.mapLocation.longitude]

        if (this.marker) {
            this.marker.setLatLng(coordinates)
            this.map.setView(coordinates, this.zoom)

            return
        }

        this.marker = marker(coordinates, { icon: icon({ iconUrl, shadowUrl, iconSize: [25, 41], iconAnchor: [12, 41] }) })
        this.marker.addTo(this.map)
    }

    renderPolygon(): void {
        this.polygonLayer?.remove()
        this.polygonLayer = undefined

        const polygons = this.polygons.length > 0 ? this.polygons : this.polygon ? [this.polygon] : []

        if (polygons.length === 0) {
            return
        }

        const data: PolygonFeature | GeoJSON.FeatureCollection<GeoJSON.Polygon> = polygons.length === 1
            ? polygons[0]
            : {
                type: 'FeatureCollection',
                features: polygons,
            }

        this.polygonLayer = geoJSON(data)
        this.polygonLayer.addTo(this.map)
        this.fitPolygon()
    }

    fitPolygon(): void {
        const bounds = this.polygonLayer?.getBounds()
        if (!bounds?.isValid() || !this.view.clientWidth || !this.view.clientHeight) return

        this.map.fitBounds(bounds, { padding: [24, 24], maxZoom: 18, animate: false })
    }
}

export default toNative(Leaflet)
</script>

<style>
@import 'leaflet/dist/leaflet.css';
</style>

<style lang="scss" scoped>
.map {
    height: 400px;
    width: 100%;
    isolation: isolate;
}
</style>
