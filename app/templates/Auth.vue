<template>
	<main class="account">
		<Head :title="title"><meta name="referrer" content="same-origin" /></Head>
		<aside class="brand">
			<div class="wordmark">
				<svg width="32" height="32" viewBox="0 0 32 32" fill="#b3d592" aria-hidden="true"><path d="M15 29V18Q3 18 2 5Q15 5 17 16Q17 3 31 2Q30 15 18 17V29Z" /></svg> AgroSphere
			</div>
			<svg viewBox="0 0 400 360" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
				<circle cx="270" cy="111" r="53" fill="#edc373" />
				<path d="M0 170Q120 72 400 215V360H0" fill="#39745a" />
				<path d="M0 300Q190 110 400 138V360H0" fill="#91b474" />
				<path d="M0 172Q230 190 400 350V360H0" fill="#20553e" />
				<path d="M0 197Q220 215 354 360M0 231Q169 239 280 360M0 274Q106 273 198 360M0 316Q62 324 93 360" stroke="#548263" stroke-width="9" fill="none" />
			</svg>
		</aside>
		<section class="workspace">
			<div class="panel" :class="{ wide }">
				<slot name="heading"
					><h1>{{ title }}</h1></slot
				>
				<Alert ref="flash" class="alert-success" />
				<slot name="banner" />
				<slot />
			</div>
		</section>
	</main>
</template>

<script lang="ts">
import Alert from '@/vue/components/Alert.vue'
import { Head } from '@inertiajs/vue3'
import { Component, Prop, Ref, Vue, Watch, toNative } from 'vue-facing-decorator'

@Component({ components: { Alert, Head } })
class Auth extends Vue {
	@Prop({ type: String, required: true })
	readonly title!: string

	@Prop({ type: Boolean, default: false })
	readonly wide!: boolean

	@Ref('flash')
	readonly flash!: InstanceType<typeof Alert>

	mounted() {
		this.showFlash()
	}

	@Watch('$page.props.flash.message')
	showFlash() {
		const message = this.$page.props.flash?.message
		this.flash.setErrors(message ? [message] : [])
	}
}
export default toNative(Auth)
</script>

<style scoped>
.account {
	display: grid;
	grid-template-columns: 36% 1fr;
	min-height: 100dvh;
	background: #fafbf7;
	color: #18392f;
}
.brand {
	position: sticky;
	top: 0;
	height: 100dvh;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	background: #103d31;
	color: white;
}
.wordmark {
	font-size: 1.55rem;
	letter-spacing: -0.05em;
	font-weight: 750;
	padding: clamp(1.5rem, 5vw, 5rem);
}
.wordmark svg {
	margin-right: 0.45rem;
}
.workspace {
	display: grid;
	place-items: center;
	padding: 2rem 1.5rem;
}
.panel {
	width: min(100%, 26rem);
	min-width: 0;
}
.panel.wide {
	width: min(100%, 42rem);
}
h1 {
	color: #143d30;
	font-size: 2rem;
	letter-spacing: -0.045em;
	margin: 0 0 1.6rem;
}
.panel :deep(a) {
	color: #176245;
	font-weight: 600;
	text-decoration: underline;
	text-underline-offset: 3px;
}
.panel :deep(.btn) {
	font-weight: 600;
	border-radius: 0.5rem;
	padding: 0.8rem 1rem;
}
.panel :deep(.btn-primary) {
	background: #176245;
	border-color: #176245;
	color: white;
}
.panel :deep(.btn-primary:hover) {
	background: #103d31;
}
.panel :deep(.alert-danger) {
	color: #9b3028;
	font-size: 0.92rem;
	overflow-wrap: anywhere;
}
@media (max-width: 760px) {
	.account {
		grid-template-columns: 1fr;
		grid-template-rows: auto 1fr;
	}
	.brand {
		position: static;
		height: auto;
	}
	.brand > svg {
		display: none;
	}
	.workspace {
		align-items: start;
		padding-top: 3rem;
	}
}
</style>
