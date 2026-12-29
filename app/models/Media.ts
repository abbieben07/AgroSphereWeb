import Model from './Model'

// @ts-ignore
export default interface Media extends Model {
	name: string
	url: string
	type: string
	size: number
}
