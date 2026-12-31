import type Address from './Address'

export default interface Farm {
	id: string
	name: string
	type_code: string
	status: 'active' | 'archived'
	organization: string | null
	state: string
	area: string
	state_id: string
	area_id: string
	address: Address | null
	declared_area_ha: string | null
	lat: string | null
	lon: string | null
	location: GeoJSON.Feature<GeoJSON.Polygon> | null
	size_ha: number
	mapped_area_ha: number | null
	can_update: boolean
}
