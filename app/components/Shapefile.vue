<template>
	<div>
		<FilePond ref="filepond" label="Upload Zipped Shapefile" accept="application/zip,.zip" :remote="false" :options="fileOptions" :state />

		<div class="shapefile-map position-relative mt-3">
			<Leaflet ref="leaflet" :center />
			<div v-if="loading" class="shapefile-loading rounded d-flex align-items-center justify-content-center">
				<div class="spinner-border text-primary" role="status" aria-label="Loading shapefile" />
			</div>
		</div>

		<div class="mt-3 d-flex flex-wrap justify-content-between gap-2">
			<div class="d-flex flex-wrap gap-2">
				<span class="badge bg-body-secondary text-muted">{{ featureSummary }}</span>
				<span class="badge bg-body-secondary text-muted">{{ geometrySummary }}</span>
			</div>
		</div>

		<slot name="error" />
	</div>
</template>

<script lang="ts">
import type { FilePondOptions } from '@/utils/Filepond'
import type { GeoJSON as LeafletGeoJSON, Layer, LeafletEvent } from 'leaflet'
import { Control, DomEvent, geoJSON } from 'leaflet'
import shp from 'shpjs'
import { Component, Emit, Model, Prop, Ref, toNative, Vue, Watch } from 'vue-facing-decorator'
import FilePond from './FilePond.vue'
import Leaflet from './Leaflet.vue'

import '@geoman-io/leaflet-geoman-free'

type PolygonFeature = GeoJSON.Feature<GeoJSON.Polygon>
type ShapefileValue = PolygonFeature | null

@Component({
	components: {
		Leaflet,
		FilePond,
	},
	emits: ['error', 'update:modelValue'],
})
class Shapefile extends Vue {
	@Prop({ type: Object })
	readonly center?: { latitude: number; longitude: number }

	@Prop({ type: String, default: '' })
	readonly state!: string

	file: File | null = null
	layer!: LeafletGeoJSON
	loading = false
	featureCount = 0
	geometryTypes: string[] = []
	syncingValue = false
	fitBoundsButton: HTMLButtonElement | null = null
	clearButton: HTMLButtonElement | null = null

	@Model({ type: Object, default: null })
	readonly value!: ShapefileValue

	@Ref('filepond')
	readonly filepond!: InstanceType<typeof FilePond>

	@Ref('leaflet')
	readonly leaflet!: InstanceType<typeof Leaflet>

	get fileOptions(): Partial<FilePondOptions> {
		return {
			acceptedFileTypes: ['application/zip', 'application/x-zip-compressed'],
			allowMultiple: false,
			fileValidateTypeDetectType: (source, type) =>
				new Promise((resolve) => {
					resolve(source instanceof File && source.name.toLowerCase().endsWith('.zip') ? 'application/zip' : type)
				}),
			labelFileTypeNotAllowed: 'Upload a zipped shapefile.',
		}
	}

	get hasLayer(): boolean {
		return this.featureCount > 0
	}

	get featureSummary(): string {
		return `${this.featureCount} ${this.featureCount === 1 ? 'feature' : 'features'}`
	}

	get geometrySummary(): string {
		return this.geometryTypes.length > 0 ? this.geometryTypes.join(', ') : 'No geometry'
	}

	mounted(): void {
		this.layer = geoJSON().addTo(this.leaflet.map)
		this.bindEditorEvents()
		this.loadValue(this.value)
		this.addActionControls()

		this.leaflet.map.pm.addControls({
			position: 'topright',
			drawCircleMarker: false,
			rotateMode: false,
			drawMarker: false,
			drawCircle: false,
			drawPolyline: false,
			drawRectangle: true,
			drawPolygon: true,
			editMode: true,
			dragMode: true,
			removalMode: true,
		})

		this.filepond.instance.on('addfile', (error, fileItem) => {
			if (error) {
				this.setError(error)

				return
			}

			const file = fileItem.file
			if (this.file === file) return
			this.file = file
			this.clearLayer()
			this.syncValue()
			this.loading = true
			this.updateActionControls()

			file.arrayBuffer()
				.then((buffer) => shp(buffer))
				.then((geojson) => {
					if (this.file === file) this.loadFile(this.normalizeGeoJson(geojson))
				})
				.catch(() => {
					if (this.file === file) this.setError('Could not read this ZIP. Upload a shapefile containing one polygon.')
				})
				.finally(() => {
					if (this.file === file) this.loading = false
				})
		})

		this.filepond.instance.on('removefile', () => {
			if (!this.file) return
			this.file = null
			this.loading = false
			this.clearLayer()
			this.syncValue()
			this.updateActionControls()
		})
	}

	@Watch('value', { deep: true })
	onValueChanged(value: ShapefileValue): void {
		if (!this.layer || this.syncingValue) {
			return
		}

		this.loadValue(value)
	}

	bindEditorEvents(): void {
		this.leaflet.map.on('pm:create', (event: LeafletEvent & { layer: Layer }) => {
			this.addEditableLayer(event.layer)
			this.syncValue()
			this.fitBounds()
		})

		this.leaflet.map.on('pm:remove', (event: LeafletEvent & { layer?: Layer }) => {
			if (event.layer) {
				this.layer.removeLayer(event.layer)
			}

			this.syncValue()
		})

		this.leaflet.map.on('pm:edit pm:dragend', () => this.syncValue())
	}

	loadFile(geojson: GeoJSON.FeatureCollection): void {
		const feature = this.extractPolygon(geojson)

		if (!feature) {
			this.clearLayer()
			this.syncValue()
			this.setError('Upload one shapefile containing one polygon.')

			return
		}

		this.clearLayer()
		this.layer.addData({ type: 'Feature', properties: {}, geometry: feature.geometry })
		this.layer.eachLayer((layer) => this.enableLayerEditing(layer))
		this.syncValue()
		this.fitBounds()
	}

	loadValue(value: ShapefileValue): void {
		if (!value || !this.isPolygonFeature(value)) {
			this.clearLayer()
			this.refreshLayerMeta()

			return
		}

		this.clearLayer()
		this.layer.addData(value)
		this.layer.eachLayer((layer) => this.enableLayerEditing(layer))
		this.refreshLayerMeta()
		this.fitBounds()
	}

	addEditableLayer(layer: Layer): void {
		const feature = layer.toGeoJSON() as GeoJSON.Feature

		if (!this.isPolygonFeature(feature)) {
			this.setError('Only one polygon can be drawn for this field.')

			return
		}

		this.clearLayer()
		this.layer.addLayer(layer)
		this.enableLayerEditing(layer)
		this.refreshLayerMeta()
	}

	enableLayerEditing(layer: Layer): void {
		;(layer as any).pm?.enable({
			allowSelfIntersection: false,
		})
		layer.on('pm:edit pm:dragend', () => this.syncValue())
		layer.on('pm:remove', () => {
			this.layer.removeLayer(layer)
			this.syncValue()
		})
	}

	clear(): void {
		this.file = null
		this.loading = false
		this.filepond.instance.removeFiles()
		this.clearLayer()
		this.syncValue()
		this.updateActionControls()
	}

	clearLayer(): void {
		this.layer?.clearLayers()
		this.refreshLayerMeta()
	}

	fitBounds(): void {
		if (!this.hasLayer) {
			return
		}

		this.leaflet.map.fitBounds(this.layer.getBounds(), { padding: [24, 24], maxZoom: 18, animate: false })
	}

	toFeature(): GeoJSON.Feature | null {
		if (!this.layer) {
			return null
		}

		const geojson = this.layer.toGeoJSON(false) as GeoJSON.Feature | GeoJSON.FeatureCollection

		return geojson.type === 'FeatureCollection' ? (geojson.features[0] ?? null) : geojson
	}

	normalizeGeoJson(geojson: GeoJSON.FeatureCollection | GeoJSON.FeatureCollection[]): GeoJSON.FeatureCollection {
		if (!Array.isArray(geojson)) {
			return geojson
		}

		return {
			type: 'FeatureCollection',
			features: geojson.flatMap((collection) => collection.features),
		}
	}

	syncValue(): void {
		const geojson = this.refreshLayerMeta()

		this.syncingValue = true
		this.updateValue(geojson)
		this.$nextTick(() => (this.syncingValue = false))
	}

	refreshLayerMeta(): ShapefileValue {
		const geojson = this.toFeature()
		const feature = this.isPolygonFeature(geojson) ? geojson : null

		this.featureCount = feature ? 1 : 0
		this.geometryTypes = feature ? [feature.geometry.type] : []
		this.updateActionControls()

		return feature
	}

	addActionControls(): void {
		const actions = new Control({ position: 'topleft' })

		actions.onAdd = () => {
			const container = document.createElement('div')
			container.className = 'leaflet-bar leaflet-control shapefile-control'

			this.clearButton = this.makeControlButton('Clear', 'fas fa-trash', () => this.clear())
			this.fitBoundsButton = this.makeControlButton('Fit Bounds', 'fas fa-expand-arrows-alt', () => this.fitBounds())

			container.append(this.clearButton, this.fitBoundsButton)
			DomEvent.disableClickPropagation(container)
			DomEvent.disableScrollPropagation(container)
			this.updateActionControls()

			return container
		}

		actions.addTo(this.leaflet.map)
	}

	makeControlButton(title: string, icon: string, action: () => void): HTMLButtonElement {
		const button = document.createElement('button')
		button.type = 'button'
		button.className = 'shapefile-control__button'
		button.title = title
		button.setAttribute('aria-label', title)
		button.innerHTML = `<i class="${icon}"></i>`
		DomEvent.on(button, 'click', (event) => {
			DomEvent.preventDefault(event)
			action()
		})

		return button
	}

	updateActionControls(): void {
		if (this.fitBoundsButton) {
			this.fitBoundsButton.disabled = !this.hasLayer
		}

		if (this.clearButton) {
			this.clearButton.disabled = !this.hasLayer && !this.file
		}
	}

	extractPolygon(geojson: GeoJSON.FeatureCollection): ShapefileValue {
		if (geojson.features.length !== 1) {
			return null
		}

		const feature = geojson.features[0]

		return this.isPolygonFeature(feature) ? feature : null
	}

	isPolygonFeature(feature: GeoJSON.Feature | null): feature is PolygonFeature {
		return feature?.geometry?.type === 'Polygon'
	}

	@Emit('update:modelValue')
	updateValue(value: ShapefileValue): ShapefileValue {
		return value
	}

	@Emit('error')
	setError(error: unknown): string {
		this.loading = false

		return error instanceof Error ? error.message : String(error)
	}
}

export default toNative(Shapefile)
</script>

<style lang="scss">
@import '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css';

.shapefile-map .map {
	height: clamp(400px, 60vh, 600px);
}

.shapefile-loading {
	position: absolute;
	inset: 0;
	background: rgb(255 255 255 / 65%);
	z-index: 500;
}

.shapefile-control {
	display: flex;
	flex-direction: column;
}

.shapefile-control__button {
	display: block;
	width: 30px;
	height: 30px;
	padding: 0;
	border: 0;
	border-bottom: 1px solid #ccc;
	background: #fff;
	color: #000;
	font-size: 14px;
	line-height: 30px;
	text-align: center;
	cursor: pointer;
}

.shapefile-control__button:last-child {
	border-bottom: 0;
}

.shapefile-control__button:hover,
.shapefile-control__button:focus {
	background: #f4f4f4;
}

.shapefile-control__button:disabled {
	background: #f4f4f4;
	color: #bbb;
	cursor: default;
}
</style>
