<template>
    <div ref="view" class="map rounded" />
</template>

<script lang="ts">
import type { GeoJSON as LeafletGeoJSON } from 'leaflet'
import { geoJSON, map, Map, Marker, marker, tileLayer } from 'leaflet'
import { Component, Prop, Ref, toNative, Vue, Watch } from 'vue-facing-decorator'

type MapLocation = { latitude: number, longitude: number }
type PolygonFeature = GeoJSON.Feature<GeoJSON.Polygon>


@Component
class Leaflet extends Vue {
    @Prop({ type: Object, default: null })
    readonly location!: MapLocation | null

    @Prop({ type: Object, default: null })
    readonly polygon!: PolygonFeature | null

    @Prop({ type: Array, default: () => [] })
    readonly polygons!: PolygonFeature[]

    map!: Map
    marker?: Marker
    polygonLayer?: LeafletGeoJSON

    zoom = 10

    @Ref('view')
    readonly view!: HTMLDivElement

    get mapLocation(): MapLocation {
        return this.location ?? { latitude: 6.4654, longitude: 3.4064 }
    }

    mounted(): void {
        this.map = map(this.view)
        this.map.setView([this.mapLocation.latitude, this.mapLocation.longitude], this.zoom)

        tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(this.map)
        this.renderLocation()
        this.renderPolygon()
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

        this.marker = marker(coordinates, { draggable: true })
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
        this.map.fitBounds(this.polygonLayer.getBounds(), { padding: [24, 24], maxZoom: 18 })
    }

}

export default toNative(Leaflet)
</script>

<style lang="scss">
@import 'leaflet/dist/leaflet.css';

.map {
    height: 400px;
    width: 100%;
}
</style>
