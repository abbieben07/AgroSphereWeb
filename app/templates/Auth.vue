<template>
	<main class="account row g-0 min-vh-100">
		<Head>
			<Title>{{ title }}</Title>
			<Meta name="referrer" content="same-origin" />
		</Head>
		<aside class="brand col-lg-4 d-none d-lg-flex flex-column justify-content-between vh-100 sticky-top">
			<div class="wordmark">
				<img src="@/assets/images/agrosphere.svg" width="32" height="32" alt="" />
				AgroSphere
			</div>
			<div class="message">
				<div class="sprig"></div>
				From planting
				<br />
				to harvest.
			</div>
			<img src="@/assets/images/farm-landscape.svg" class="landscape" alt="" />
		</aside>
		<section class="col-lg-8 d-flex align-items-center bg-body-light p-4">
			<div class="flex-grow-1">
				<div class="text-center mb-4">
					<p class="fw-bold text-primary fs-4 mb-3">AgroSphere</p>
					<slot name="heading" />
				</div>
				<slot name="banner" />
				<slot />
			</div>
		</section>
	</main>
</template>

<script lang="ts">
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'

@Component
class Auth extends Vue {
	@Prop({ type: String, required: true })
	readonly title!: string
}
export default toNative(Auth)
</script>

<style scoped>
.brand {
	background: #103d31;
	color: white;
}
.landscape {
	object-fit: cover;
	object-position: center bottom;
	width: 100%;
	height: min(44vh, 95vw);
}
.message {
	padding: 0 clamp(1.5rem, 5vw, 5rem);
	font:
		normal clamp(2rem, 4.2vw, 4.8rem)/1.08 Georgia,
		serif;
	letter-spacing: -0.045em;
	color: #f9f8e9;
}
.sprig {
	width: 2.7rem;
	height: 3px;
	background: #edc373;
	margin-bottom: 1.25rem;
}
.wordmark {
	font-size: 1.55rem;
	letter-spacing: -0.05em;
	font-weight: 750;
	padding: clamp(1.5rem, 5vw, 5rem);
}
.wordmark img {
	margin-right: 0.45rem;
}
</style>
