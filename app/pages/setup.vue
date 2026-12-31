<template>
	<Blank title="Farm setup">
		<Row class="justify-content-center py-md-4">
			<Col class="col-12 setup">
			<Block :padding="false" class="shadow-sm">
				<div class="p-4 p-md-5">
					<h1 class="h2 fw-bold text-center mb-2">How do you farm?</h1>
					<p class="text-center text-muted mb-4">Choose the option that best describes your work.</p>
					<Row>
						<Col class="col-12 col-md-6">
						<div class="choice position-relative h-100 border rounded-3 p-3" :class="{ 'border-primary selected': type === 'individual' }">
							<img src="@/assets/images/individual.svg" width="76" height="58" class="mb-3" alt="" />
							<Radio id="individual" name="type" v-model="type" value="individual" label="As an individual" />
							<p class="text-muted fs-sm mt-2 mb-0">I manage my own farms.</p>
						</div>
						</Col>
						<Col class="col-12 col-md-6">
						<div class="choice position-relative h-100 border rounded-3 p-3" :class="{ 'border-primary selected': type === 'organizational' }">
							<img src="@/assets/images/organization.svg" width="76" height="58" class="mb-3" alt="" />
							<Radio id="organizational" name="type" v-model="type" value="organizational" label="As an organization" />
							<p class="text-muted fs-sm mt-2 mb-0">I manage farms for a business or cooperative.</p>
						</div>
						</Col>
					</Row>
					<button id="action" type="button" @click="onContinue" class="btn btn-lg btn-primary w-100 mt-2">Continue</button>
				</div>
			</Block>
			</Col>
		</Row>
	</Blank>
</template>

<script lang="ts">
import Block from '@/components/Block.vue'
import Col from '@/components/Col.vue'
import Radio from '@/components/Radio.vue'
import Row from '@/components/Row.vue'
import { Type } from '@/models/User'
import Blank from '@/templates/Blank.vue'
import { Component, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: {
		Blank,
		Block,
		Col,
		Radio,
		Row,
	},
})
class setup extends Vue {
	type = Type.INDIVIDUAL

	created() {
		if (this.$route.query.type === Type.ORGANIZATIONAL) this.type = Type.ORGANIZATIONAL
	}

	onContinue() {
		if (this.type === Type.ORGANIZATIONAL) {
			return this.$router.push('/organization/create')
		}

		return this.$router.push('/individual/address')
	}
}

export default toNative(setup)
</script>

<style lang="scss" scoped>
.setup {
	max-width: 43rem;
}

.choice {
	&.selected {
		background: #f4faf1;
	}

	&:focus-within {
		outline: 2px solid #2f7a3b;
		outline-offset: 2px;
	}

	:deep(label) {
		font-weight: 600;
		cursor: pointer;

		&::after {
			position: absolute;
			inset: 0;
			content: '';
		}
	}
}
</style>
