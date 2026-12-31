<template>
	<App title="Plot details">
		<NuxtLink class="link-fx d-inline-block mb-3" :to="`${path}/group`">← All plots</NuxtLink>
		<p v-if="error" class="alert alert-danger" role="alert">
			Couldn’t load this plot.
			<button type="button" class="btn btn-link" @click="load">Try again</button>
		</p>
		<Block v-else-if="plot">
			<template #header>
				<h2 class="block-title text-break">{{ plot.name }} <small>{{ plot.code }}</small></h2>
			</template>
			<template #actions>
				<NuxtLink v-if="plot.can_update" class="btn btn-primary text-nowrap" :to="`${path}/${plot.id}/update`">Edit plot</NuxtLink>
			</template>
			<Row>
				<Col class="col-12 col-lg-4">
					<dl class="mb-0">
						<dt>Mapped area</dt>
						<dd>{{ plot.area == null ? 'Not mapped' : Number(plot.area).toLocaleString('en-NG', { maximumFractionDigits: 4 }) + ' ha' }}</dd>
						<dt>Soil type</dt>
						<dd class="text-capitalize">{{ plot.soil_type?.replaceAll('_', ' ') || '—' }}</dd>
						<dt>Drainage</dt>
						<dd>{{ plot.drainage_type || '—' }}</dd>
						<dt>Elevation (m)</dt>
						<dd>{{ plot.elevation ?? '—' }}</dd>
						<dt>Slope</dt>
						<dd>{{ plot.slope ?? '—' }}</dd>
					</dl>
				</Col>
				<Col class="col-12 col-lg-8">
					<Leaflet v-if="plot.boundary" :polygon="plot.boundary" />
					<p v-else class="text-muted">No boundary recorded.</p>
				</Col>
			</Row>
		</Block>
		<p v-else role="status">Loading plot…</p>
	</App>
</template>

<script lang="ts">
import Block from '@/components/Block.vue'
import Col from '@/components/Col.vue'
import Leaflet from '@/components/Leaflet.vue'
import Row from '@/components/Row.vue'
import type Plot from '@/models/Plot'
import App from '@/templates/App.vue'
import { Component, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: { App, Block, Col, Leaflet, Row },
})
class single extends Vue {
	plot: Plot | null = null
	error = false

	get path() {
		return `/farm/${this.$route.params.farm}/plot`
	}

	mounted() {
		this.load()
	}

	load() {
		this.error = false

		useAxios()
			.get<{ plot: Plot }>(`${this.path}/${this.$route.params.plot}`)
			.then(({ data }) => this.plot = data.plot)
			.catch(() => this.error = true)
	}
}

export default toNative(single)
</script>
