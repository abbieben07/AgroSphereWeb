<template>
	<Blank title="Your address">
		<template #banner>
			<Alert ref="alert" class="alert-danger mx-auto profile" />
		</template>
		<Row class="justify-content-center py-md-4">
			<Col class="col-12 profile">
				<Block :padding="false" class="shadow-sm">
					<div class="p-4 p-md-5">
						<NuxtLink class="link-fx fs-sm" to="/setup">← Change farming type</NuxtLink>
						<h1 class="h2 fw-bold mt-3 mb-2">Your address</h1>
						<p class="text-muted mb-4">Add your home address to finish setting up your account.</p>
						<Form ref="form" @submit="onSubmit">
							<AddressFields v-model="form_data.address" />
							<Button id="action" type="submit" class="btn-lg btn-primary w-100 mt-2" :loading :action :done />
						</Form>
					</div>
				</Block>
			</Col>
		</Row>
	</Blank>
</template>

<script lang="ts">
import AddressFields from '@/components/AddressFields.vue'
import Alert from '@/components/Alert.vue'
import Block from '@/components/Block.vue'
import Button from '@/components/Button.vue'
import Col from '@/components/Col.vue'
import Form from '@/components/Form.vue'
import Row from '@/components/Row.vue'
import { Type } from '@/models/User'
import { useUserStore } from '@/stores/user'
import Blank from '@/templates/Blank.vue'
import { Component, Ref, Setup, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: { Blank, AddressFields, Alert, Block, Button, Col, Form, Row },
})
class address extends Vue {
	@Setup(() => useUserStore())
	readonly userStore!: ReturnType<typeof useUserStore>

	@Ref('form')
	readonly form!: InstanceType<typeof Form>

	@Ref('alert')
	readonly alert!: InstanceType<typeof Alert>

	loading = false
	done = false

	form_data = {
		type: Type.INDIVIDUAL,
		address: { street: '', city: '', state_id: '', area_id: '' }
	}

	action = {
		normal: 'Save and go to dashboard',
		loading: 'Saving…',
		done: 'Saved'
	}

	onSubmit() {
		if (this.loading || this.done) return
		this.alert.hide()
		this.loading = true

		useAxios()
			.post('/profile/setup', this.form_data)
			.then(({ data }) => {
				this.userStore.setUser(data.user)
				this.done = true

				return this.$router.replace('/')
			})
			.catch((error) => showFormErrors(error, this))
			.finally(() => this.loading = false)
	}
}

export default toNative(address)
</script>

<style lang="scss" scoped>
.profile {
	max-width: 37rem;
}
</style>
