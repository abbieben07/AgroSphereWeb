import { useUserStore } from '@/stores/user'

export default defineNuxtRouteMiddleware((to) => {
	const user = useUserStore()
	if (!user.isLoggedIn || (user.email && !user.isEmailVerified)) return

	if (user.phone && !user.isPhoneVerified) {
		if (to.name === 'verification-phone') return
		return navigateTo('/verification/phone', { replace: true })
	}

	if (to.name === 'verification-email' || to.name === 'verification-phone') {
		return navigateTo(user.type ? '/profile' : '/setup', { replace: true })
	}
})
