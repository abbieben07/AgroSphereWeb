import type { User } from '@/models/User'


export const useUserStore = defineStore('user', {
    state: (): User => ({
        firstname: '',
        id: 0,
        lastname: null,
        fullname: '',
        phone: null,
        email: null,
        phone_verified_at: null,
        email_verified_at: null,
        type: null
    }),
    getters: {
        isLoggedIn: (state) => !!state.id,
        isEmailVerified: (state) => !!state.email_verified_at,
        isPhoneVerified: (state) => !!state.phone_verified_at,
        getUser: (state) => state
    },
    actions: {
        setUser(user: User) {
            this.id = user.id
            this.firstname = user.firstname
            this.lastname = user.lastname
            this.email = user.email
            this.phone = user.phone
            this.email_verified_at = user.email_verified_at
            this.phone_verified_at = user.phone_verified_at
            this.$patch({ type: user.type })
        }
    }
})
