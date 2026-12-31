<template>
	<Blank title="Organization invitation">
		<template #banner>
			<Alert ref="alert" class="alert-danger mx-auto invitation" />
		</template>
		<Row class="justify-content-center py-md-4">
			<Col class="col-12 invitation">
				<Block :padding="false" class="shadow-sm">
					<div class="p-4 p-md-5 text-center">
						<h1 class="h2 fw-bold mb-3">Organization invitation</h1>
						<p v-if="checking" role="status">Checking your invitation…</p>
						<template v-else-if="title">
							<p class="text-muted mb-4">You’ve been invited to join <strong class="text-primary text-break">{{ title }}</strong>.</p>
							<Button id="action" type="button" class="btn-lg btn-primary w-100" :loading :done :action @click="onAccept" />
						</template>
						<p v-else-if="!invitation">This invitation link is incomplete.</p>
						<button type="button" class="btn btn-link mt-3" :disabled="loading" @click="leave">Continue without joining</button>
					</div>
				</Block>
			</Col>
		</Row>
	</Blank>
</template>

<script lang="ts">
import Alert from '@/components/Alert.vue'
import Block from '@/components/Block.vue'
import Button from '@/components/Button.vue'
import Col from '@/components/Col.vue'
import Row from '@/components/Row.vue'
import { useUserStore } from '@/stores/user'
import Blank from '@/templates/Blank.vue'
import { Component, Ref, Setup, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: { Alert, Blank, Block, Button, Col, Row },
})
class accept extends Vue {
	@Setup(() => useUserStore())
	readonly userStore!: ReturnType<typeof useUserStore>

	@Ref('alert')
	readonly alert!: InstanceType<typeof Alert>

	title = ''
	checking = false
	loading = false
	done = false

	action = {
		normal: 'Accept invitation',
		loading: 'Joining…',
		done: 'Joined'
	}

	get invitation() {
		const id = this.$route.query.invitation
		return typeof id === 'string' && /^[A-Za-z0-9_-]+$/.test(id) ? id : ''
	}

	mounted() {
		sessionStorage.removeItem('organization_invitation')
		if (!this.invitation) return
		this.checking = true

		useAxios()
			.get('/organization/invitations/' + encodeURIComponent(this.invitation))
			.then(({ data }) => this.title = data.organization.title)
			.catch((error) => showFormErrors(error, this))
			.finally(() => this.checking = false)
	}

	onAccept() {
		if (this.loading || this.done || !this.title) return
		this.alert.hide()
		this.loading = true

		useAxios()
			.post('/organization/invitations/' + encodeURIComponent(this.invitation) + '/accept')
			.then(({ data }) => {
				this.userStore.setUser(data.user)
				this.done = true
				useToast().success('You joined ' + this.title + '.')
				return this.leave()
			})
			.catch((error) => showFormErrors(error, this))
			.finally(() => this.loading = false)
	}

	leave() {
		return this.$router.replace('/')
	}
}

export default toNative(accept)
</script>

<style lang="scss" scoped>
.invitation {
	max-width: 33rem;
}
</style>
