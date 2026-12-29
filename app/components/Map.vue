<template>
    <Row>
        <Col>
            <div ref="view" id="view" :style="`height: ${height}`" />
        </Col>
    </Row>
</template>

<script lang="ts">
import LayerSwitcher from '@/ts/layers'
import Feature from 'ol/Feature'
import WKT from 'ol/format/WKT'
import { Point, Polygon } from 'ol/geom'
import TileLayer from 'ol/layer/Tile.js'
import VectorLayer from 'ol/layer/Vector'
import olMap from 'ol/Map.js'
import { fromLonLat, transform, transformExtent } from 'ol/proj.js'
import { OSM, Vector, XYZ } from 'ol/source'
import { getArea, getLength } from 'ol/sphere'
import Fill from 'ol/style/Fill'
import Stroke from 'ol/style/Stroke'
import Style from 'ol/style/Style'
import View from 'ol/View.js'
import { Component, Prop, Ref, Vue, toNative } from 'vue-facing-decorator'
import Block from './Block.vue'
import Col from './Col.vue'
import Row from './Row.vue'

@Component({
	components: {
		Block,
		Col,
		Row,
	},
	emits: ['corners', 'area', 'perimeter'],
})
class Map extends Vue {
	olMap!: olMap

	area = 0
	corners = 0

	@Ref('view')
	readonly view!: HTMLDivElement

	@Prop({ type: Object })
	readonly polygon!: object

	@Prop({ type: String, default: '70dvh' })
	readonly height!: string

	mounted() {
		this.olMap = new olMap({
			target: 'view',
			layers: [
				// @ts-ignore - using custom 'title' property for layer list
				new TileLayer({
					// @ts-ignore
					title: 'Open Street Map',
					source: new OSM(),
				}),
				// @ts-ignore - using custom 'title' property for layer list
				new TileLayer({
					// @ts-ignore
					title: 'Arc GIS Online',
					source: new XYZ({
						attributions: 'Tiles © <a href="https://services.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer">ArcGIS</a>',
						url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
						maxZoom: 18,
					}),
				}),
			],
			view: new View({
				center: fromLonLat([6.9845, 4.7567]),
				zoom: 6,
				projection: 'EPSG:3857',
				maxZoom: 18,
			}),
		})

		this.olMap.addControl(new LayerSwitcher(this.olMap, {}))

		//const extent = [741042.72, 529363.15, 806465.18, 656124.67]
		//this.olMap.getView().fit(extent, { padding: [20, 20, 20, 20], duration: 1000 })

		if (this.polygon) {
			this.addPolygon(this.polygon)
		}
	}

	transform(extent) {
		return transformExtent(extent, 'EPSG:4326', 'EPSG:3857')
	}

	addPolygon(polygon, tag = '', title = 'Current Plot', color = 'blue') {
		let coordinates = polygon.coordinates[0].map((point) => transform(point, 'EPSG:4326', 'EPSG:3857'))
		let geometry = new Polygon([coordinates])
		let feature = new Feature({ geometry })
		let source = new Vector({ features: [feature] })
		let layer = new VectorLayer({
			// @ts-ignore
			title,
			source,
			style: new Style({
				fill: new Fill({
					color: 'rgba(0, 0, 0, 0.3)', // Fill color
				}),
				stroke: new Stroke({
					color, // Stroke color
					width: 2, // Stroke width
				}),
			}),
			tag,
		})

		this.$emit('area', getArea(geometry) / 1000)
		this.$emit('perimeter', getLength(geometry) / 100)
		this.$emit('corners', coordinates.length - 1)
		this.$forceUpdate()

		this.olMap.getLayers().forEach((layer) => {
			if (layer?.get('tag') === tag) this.olMap.removeLayer(layer)
		})
		this.olMap.getLayers().insertAt(3, layer)
		this.olMap.getView().fit(geometry, { padding: [20, 20, 20, 20], maxZoom: 18, duration: 1000 })
	}

	addPoint(wkt: any, tag = 'point', title = 'Current Plot', color = 'blue') {
		// Accept either a WKT string or a coordinate pair [lon, lat]
		let geometry

		if (typeof wkt === 'string') {
			const format = new WKT()
			geometry = format.readGeometry(wkt)
			// geometry coordinates are assumed to be in EPSG:4326
			geometry.transform('EPSG:4326', 'EPSG:3857')
		} else if (Array.isArray(wkt) && wkt.length === 2) {
			// coordinate pair [lon, lat]
			const coord = transform(wkt, 'EPSG:4326', 'EPSG:3857')
			geometry = new Point(coord)
		} else if (wkt && typeof wkt === 'object' && (wkt as any).coordinates) {
			// GeoJSON-like object
			const coords = (wkt as any).coordinates
			const coord = transform(coords, 'EPSG:4326', 'EPSG:3857')
			geometry = new Point(coord)
		} else {
			return
		}

		const feature = new Feature({ geometry })
		const source = new Vector({ features: [feature] })
		const layer = new VectorLayer({
			// @ts-ignore
			title,
			source,
			style: {
				'circle-radius': 7,
				'circle-fill-color': color,
				'circle-stroke-color': '#fff',
				'circle-stroke-width': 2,
			},
			tag,
		})

		const layers = this.olMap.getLayers()
		// remove existing layer with same tag
		layers.forEach((lay) => {
			if (lay?.get('tag') === tag) this.olMap.removeLayer(lay)
		})

		layers.insertAt(layers.getLength(), layer)
		// Fit the view to the geometry; allow errors to surface instead of swallowing them
		this.olMap.getView().fit(geometry, { padding: [20, 20, 20, 20], maxZoom: 18, duration: 1000 })
	}

	addPoints(items: any[], tag = 'points', title = 'Points', color = 'blue') {
		if (!Array.isArray(items) || items.length === 0) return

		const format = new WKT()
		const features: any[] = []

		for (const item of items) {
			let geometry: any

			if (typeof item === 'string') {
				geometry = format.readGeometry(item)
				geometry.transform('EPSG:4326', 'EPSG:3857')
			} else if (Array.isArray(item) && item.length === 2) {
				const coord = transform(item, 'EPSG:4326', 'EPSG:3857')
				geometry = new Point(coord)
			} else if (item && typeof item === 'object' && (item as any).coordinates) {
				const coords = (item as any).coordinates
				const coord = transform(coords, 'EPSG:4326', 'EPSG:3857')
				geometry = new Point(coord)
			} else {
				continue
			}

			features.push(new Feature({ geometry }))
		}

		if (features.length === 0) return

		const source = new Vector({ features })
		const layer = new VectorLayer({
			// @ts-ignore
			title,
			source,
			style: {
				'circle-radius': 7,
				'circle-fill-color': color,
				'circle-stroke-color': '#fff',
				'circle-stroke-width': 2,
			},
			tag,
		})

		const layers = this.olMap.getLayers()
		layers.forEach((lay) => {
			if (lay?.get('tag') === tag) this.olMap.removeLayer(lay)
		})

		layers.insertAt(layers.getLength(), layer)

		// fit to all features extent
		//const extent = source.getExtent()
		//this.olMap.getView().fit(extent, { padding: [20, 20, 20, 20], maxZoom: 18, duration: 1000 })
	}
}

export default toNative(Map)
</script>

<style lang="scss">
@import 'ol/ol.css';
@import '@/scss/layers';

#view {
	height: 80dvh;
	top: 0;
	bottom: 0;
	width: 100%;
}

.layer-switcher.shown.layer-switcher-activation-mode-click {
	padding-right: 34px;
}

.layer-switcher.shown.layer-switcher-activation-mode-click>button {
	right: 0;
	border-left: 0;
}
</style>
