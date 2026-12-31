import type { User } from '@/models/User'
import { useUserStore } from '@/stores/user'

export default defineNuxtRouteMiddleware(async (to) => {
	const user = useUserStore()
	const guestPages = ['/register', '/recover', '/forgot-password', '/password/reset']
	const path = to.path.replace(/\/$/, '') || '/'

	if (path === '/organization/accept' && typeof to.query.invitation === 'string' && /^[A-Za-z0-9_-]+$/.test(to.query.invitation)) {
		sessionStorage.setItem('organization_invitation', to.query.invitation)
	}

	if (guestPages.includes(path)) return

	if (!user.isLoggedIn) {
		const { status, data } = await useAxios().get<{ user?: User }>('/user', {
			validateStatus: () => true,
		})

		if (status === 200 && data?.user?.id) user.setUser(data.user)
	}

	if (path === '/login') {
		if (user.isLoggedIn) return navigateTo('/', { replace: true })
		return
	}

	if (!user.isLoggedIn) return navigateTo('/login', { replace: true })
})
