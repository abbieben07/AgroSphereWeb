export interface AddressState {
	id: string
	label: string
}

export interface AddressArea {
	id: string
	label: string
}

export default interface Address {
	street: string
	city: string | null
	state_id: string | null
	area_id: string | null
	state: string | null
	area: string | null
}

export function formatAddress(address: Address): string {
	return [address.street, address.city, address.area, address.state].filter(Boolean).join(', ')
}
