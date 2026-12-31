import { Type } from '@/models/User'
import { useUserStore } from '@/stores/user'

export default defineNuxtRouteMiddleware((to) => {
	const user = useUserStore()
	if (!user.isLoggedIn || !user.isEmailVerified || !user.isPhoneVerified) return

	const path = to.path.replace(/\/$/, '') || '/'
	const invitation = sessionStorage.getItem('organization_invitation')
	if (invitation && (path === '/' || path === '/setup')) {
		return navigateTo({ path: '/organization/accept', query: { invitation } }, { replace: true })
	}

	if (path === '/organization/invite' && user.type !== Type.ORGANIZATIONAL) {
		return navigateTo(user.type ? '/' : '/setup', { replace: true })
	}

	if (!user.type && (path === '/' || path.startsWith('/farm/'))) return navigateTo('/setup', { replace: true })

	if (user.type && ['/setup', '/individual/address', '/organization/create'].includes(path)) {
		return navigateTo('/', { replace: true })
	}
})
