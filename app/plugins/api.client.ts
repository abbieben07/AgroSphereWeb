import { createApiClient } from '@/utils/axios'
import { useUserStore } from '@/stores/user'

export default defineNuxtPlugin(() => {
	const user = useUserStore()
	const router = useRouter()
	const baseURL = useRuntimeConfig().public.api_url
	const api = createApiClient(baseURL, () => {
		if (!user.isLoggedIn) return
		user.$reset()
		useToast().error('Your session expired. Please log in again.')
		void router.replace('/login')
	})

	return { provide: { api } }
})
