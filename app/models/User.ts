import { isArray, isString } from 'lodash'
import Company from './Company'
import Firm from './Firm'
import Media from './Media'
import Model from './Model'

export default interface User extends Model {
	readonly fullname: string
	firstname: string
	lastname: string
	email: string
	phone: string
	role: Role

	avatar: Media

	company?: Company
	firm?: Firm

	group?: Company | Firm

	email_verified_at?: string
	suspended_at?: string

	setup_password: boolean
}

export enum Role {
	ADMIN = 'admin',
	MANAGER = 'manager',
	REGULATOR = 'regulator',
	AUDITOR = 'auditor',
	USER = 'user',
}

export interface Roles {
	name: string
	value: string
}

export function hasRole(user: User, roles?: Role | Role[] | string | string[]) {
	if (isArray(roles)) {
		return roles.includes(user?.role)
	} else if (isString(roles)) {
		return user?.role === roles
	}

	return false
}
