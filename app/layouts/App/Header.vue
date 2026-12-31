<template>
    <header id="page-header">
        <div class="content-header">
            <div class="d-flex align-items-center">
                <button type="button" class="btn btn-sm btn-alt-secondary me-2 d-lg-none" data-toggle="layout" data-action="sidebar_toggle" aria-label="Toggle sidebar">
                    <i class="fa fa-fw fa-bars"></i>
                </button>
                <button type="button" class="btn btn-sm btn-secondary bg-dark text-light me-2 d-none d-lg-inline-block" data-toggle="layout" data-action="sidebar_mini_toggle" aria-label="Toggle compact sidebar">
                    <i class="fa fa-fw fa-bars"></i>
                </button>
            </div>

            <div class="dropdown d-inline-block ms-2">
                <button id="page-header-user-dropdown" type="button" class="btn btn-sm btn-alt-secondary d-flex align-items-center" data-bs-toggle="dropdown" aria-label="Account menu" aria-expanded="false">
                    <span class="fw-bold text-primary">{{ initials }}</span>
                    <span class="d-none d-sm-inline-block ms-2">{{ user.firstname }}</span>
                    <i class="fa fa-fw fa-angle-down d-none d-sm-inline-block opacity-50 ms-1"></i>
                </button>
                <div class="dropdown-menu dropdown-menu-md dropdown-menu-end p-0 border-0" aria-labelledby="page-header-user-dropdown">
                    <div class="p-3 text-center bg-body-light border-bottom rounded-top fw-medium">{{ fullname }}</div>
                    <div class="p-2">
                        <NuxtLink class="dropdown-item fs-sm fw-medium" to="/profile">Profile</NuxtLink>
                    </div>
                    <div role="separator" class="dropdown-divider m-0"></div>
                    <div class="p-2">
                        <button type="button" class="dropdown-item fs-sm fw-medium" :disabled="loading" @click="logout">
                            {{ loading ? 'Logging out…' : 'Log out' }}
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <div id="page-header-loader" class="overlay-header bg-body-extra-light">
            <div class="content-header">
                <div class="w-100 text-center">
                    <i class="fa fa-fw fa-circle-notch fa-spin"></i>
                </div>
            </div>
        </div>
    </header>
</template>

<script lang="ts">
import { useUserStore } from '@/stores/user'
import { Component, Setup, Vue, toNative } from 'vue-facing-decorator'

@Component
class Header extends Vue {
    @Setup(() => useUserStore())
    readonly userStore!: ReturnType<typeof useUserStore>

    loading = false

    get user() {
        return this.userStore.getUser
    }

    get fullname() {
        return this.user.fullname || [this.user.firstname, this.user.lastname].filter(Boolean).join(' ')
    }

    get initials() {
        return this.fullname.split(/\s+/).map(word => word.charAt(0)).join('').slice(0, 2).toUpperCase()
    }

    logout() {
        if (this.loading) return
        this.loading = true

        useAxios()
            .post('/logout', {})
            .then(() => {
                this.userStore.$reset()
                return this.$router.replace('/login')
            })
            .catch(() => useToast().error('Could not confirm logout. Please try again.'))
            .finally(() => this.loading = false)
    }
}
export default toNative(Header)
</script>
