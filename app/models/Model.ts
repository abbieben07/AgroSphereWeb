export default interface Model {
	id: number
	slug?: string
	url: {
		single: string
		update: string
		delete: string
		destroy: string
	}
	model: string
	created_at: string
	updated_at: string
	deleted_at: string
}
