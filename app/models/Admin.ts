export default interface Admin {
	id: number
	role: Role
	firstname: string
	lastname: string
	readonly fullname: string
	email: string
}

export enum Role {
	ADMIN = 'admin',
	MANAGER = 'manager',
}

export function hasRole(admin: Pick<Admin, 'role'> | null, roles?: string | string[]) {
	return !!admin && (Array.isArray(roles) ? roles.includes(admin.role) : roles === admin.role)
}
