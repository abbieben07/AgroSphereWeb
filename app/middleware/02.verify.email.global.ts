import { useUserStore } from '@/stores/user'

export default defineNuxtRouteMiddleware((to) => {
	const user = useUserStore()
	if (!user.isLoggedIn || !user.email || user.isEmailVerified) return
	if (to.name === 'verification-email') return

	return navigateTo('/verification/email', { replace: true })
})
