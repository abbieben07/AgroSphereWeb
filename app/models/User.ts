export interface User {
	id: number
	firstname: string
	lastname: string | null
	readonly fullname: string
	phone: string | null
	email: string | null
	phone_verified_at: string | null
	email_verified_at: string | null
	readonly type: Type | null
}

export enum Type {
	INDIVIDUAL = 'individual',
	ORGANIZATIONAL = 'organizational',
}
