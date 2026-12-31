import type Address from './Address'

export default interface Organization {
	id: string
	title: string
	cac: string
	email: string
	phone: string
	website: string | null
	address?: Address | null
}
