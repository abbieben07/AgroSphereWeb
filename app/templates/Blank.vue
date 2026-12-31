<template>
	<div class="d-flex flex-column min-vh-100">
		<Head>
			<Title>{{ title }}</Title>
		</Head>
		<header class="bg-primary-dark text-white">
			<div class="container d-flex align-items-center gap-3 py-3">
				<strong class="fs-4 me-auto">
					<img src="@/assets/images/agrosphere.svg" width="28" height="28" alt="" />
					AgroSphere
				</strong>
				<span class="d-none d-sm-inline text-truncate">{{ user.firstname }}</span>
				<button type="button" class="btn btn-outline-light btn-sm" :disabled="loading" @click="logout">Log out</button>
			</div>
		</header>
		<main class="content flex-grow-1 py-4">
			<p v-if="logout_error" class="alert alert-danger" role="alert">{{ logout_error }}</p>
			<slot name="banner" />
			<slot name="top" />
			<slot />
		</main>
		<footer class="container border-top py-3 text-secondary small">AgroSphere © {{ year }}</footer>
	</div>
</template>
<script lang="ts">
import { useUserStore } from '@/stores/user'
import { Component, Prop, Setup, Vue, toNative } from 'vue-facing-decorator'

@Component
class Blank extends Vue {
	@Setup(() => useUserStore())
	readonly user!: ReturnType<typeof useUserStore>

	@Prop({ type: String, required: true })
	readonly title!: string

	year = new Date().getFullYear()
	loading = false
	logout_error = ''

	logout() {
		if (this.loading) return
		this.logout_error = ''
		this.loading = true

		useAxios().post('/logout', {})
			.then(() => {
				this.user.$reset()
				return this.$router.replace('/login')
			})
			.catch(() => this.logout_error = 'Could not confirm logout. Please try again.')
			.finally(() => this.loading = false)
	}
}
export default toNative(Blank)
</script>
