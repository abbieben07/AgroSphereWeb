import type { Role } from '@/models/Admin'
import type { LocationQueryRaw, RouteLocationRaw } from 'vue-router'

export interface MenuItem {
	heading?: boolean
	name?: string
	icon?: string
	label: string
	query?: LocationQueryRaw
	url?: string | (() => string)
	submenu?: MenuItem[]
	external?: boolean
	to?: RouteLocationRaw
	role?: string | string[] | Role | Role[]
}
