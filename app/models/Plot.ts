export default interface Plot {
	id: string
	farm_id: string
	name: string
	code: string
	boundary: GeoJSON.Feature<GeoJSON.Polygon> | null
	area: number | null
	soil_type: string | null
	elevation: string | null
	slope: string | null
	drainage_type: string | null
	can_update: boolean
}

export const soils = [
	{ id: 'sand', text: 'Sand' },
	{ id: 'loamy_sand', text: 'Loamy sand' },
	{ id: 'sandy_loam', text: 'Sandy loam' },
	{ id: 'loam', text: 'Loam' },
	{ id: 'silt_loam', text: 'Silt loam' },
	{ id: 'silt', text: 'Silt' },
	{ id: 'sandy_clay_loam', text: 'Sandy clay loam' },
	{ id: 'clay_loam', text: 'Clay loam' },
	{ id: 'silty_clay_loam', text: 'Silty clay loam' },
	{ id: 'sandy_clay', text: 'Sandy clay' },
	{ id: 'silty_clay', text: 'Silty clay' },
	{ id: 'clay', text: 'Clay' },
]
