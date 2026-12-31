<template>
	<App title="Your profile">
		<Row class="justify-content-center py-lg-4">
			<Col class="col-12 col-md-9 col-lg-7 col-xl-5">
				<Block>
					<p v-if="message" class="alert alert-success" role="status">{{ message }}</p>
					<div v-if="profile" class="text-break">
						<h2 class="h5">{{ profile.user.fullname }}</h2>
						<p class="text-success">{{ profile.user.type === 'individual' ? 'Individual farmer' : 'Organizational farmer' }}</p>
						<dl>
							<dt>Email</dt>
							<dd>{{ profile.user.email }}</dd>
							<dt>Phone</dt>
							<dd>{{ profile.user.phone }}</dd>
							<template v-if="profile.address">
								<dt>Home address</dt>
								<dd>{{ formatAddress(profile.address) }}</dd>
							</template>
						</dl>
						<section v-for="organization in profile.organizations" :key="organization.id" class="border-top pt-3">
							<h2 class="h5">{{ organization.title }}</h2>
							<p>CAC number {{ organization.cac }}</p>
							<p v-if="organization.address">{{ formatAddress(organization.address) }}</p>
							<NuxtLink class="btn btn-primary" to="/organization/invite">Invite members</NuxtLink>
						</section>
					</div>
					<p v-else-if="error" class="alert alert-danger" role="alert">
						Could not load your profile.
						<button type="button" class="btn btn-link" @click="load">Try again</button>
					</p>
					<p v-else role="status">Loading your profile…</p>
				</Block>
			</Col>
		</Row>
	</App>
</template>
<script lang="ts">
import Block from '@/components/Block.vue'
import Col from '@/components/Col.vue'
import Row from '@/components/Row.vue'
import App from '@/templates/App.vue'
import { formatAddress } from '@/models/Address'
import type Address from '@/models/Address'
import type Organization from '@/models/Organization'
import type { User } from '@/models/User'
import { useUserStore } from '@/stores/user'
import { Component, Setup, Vue, toNative } from 'vue-facing-decorator'

interface Profile {
	user: User
	address: Address | null
	organizations: Organization[]
	can_convert: boolean
}

@Component({ components: { App, Block, Col, Row } })
class profile extends Vue {
	@Setup(() => useUserStore())
	readonly user!: ReturnType<typeof useUserStore>

	profile: Profile | null = null
	error = false
	message = ''
	formatAddress = formatAddress

	mounted() {
		this.message = this.user.message
		this.user.message = ''
		this.load()
	}

	load() {
		this.error = false

		useAxios().get<Profile>('/profile')
			.then(({ data }) => this.profile = data)
			.catch(() => this.error = true)
	}
}
export default toNative(profile)
</script>
