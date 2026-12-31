<template>
	<App title="Farm details">
		<Row>
			<Col class="col-12 col-md-10 col-lg-8 offset-md-1 offset-lg-2">

			<p v-if="error" class="alert alert-danger" role="alert">
				This farm is unavailable or you don’t have access.
				<button class="btn btn-link" type="button" @click="load">Try again</button>
			</p>
			<Block v-else-if="farm" class="shadow-sm">
				<div class="d-flex align-items-center justify-content-between flex-wrap gap-3 border-bottom pb-3 mb-4">
					<div>
						<div class="d-flex align-items-center flex-wrap gap-2">
							<h1 class="h3 fw-bold text-break mb-0">{{ farm.name }}</h1>
							<span class="badge text-capitalize" :class="farm.status === 'active' ? 'bg-success-light text-success' : 'bg-body-dark text-muted'">{{ farm.status }}</span>
						</div>
						<div class="fs-sm text-muted mt-1 text-break">
							<i class="fa fa-location-dot me-1" aria-hidden="true"></i>
							{{ locality || 'Location not recorded' }}
						</div>
					</div>
					<div class="d-flex flex-wrap gap-2">
						<NuxtLink v-if="farm.can_update" class="btn btn-alt-secondary" :to="`/farm/${farm.id}/update`"><i class="fa fa-pen me-1" aria-hidden="true"></i> Edit farm</NuxtLink>
						<NuxtLink class="btn btn-primary" :to="`/farm/${farm.id}/plot/group`"><i class="fa fa-layer-group me-1" aria-hidden="true"></i> View plots</NuxtLink>
					</div>
				</div>
				<Row class="mb-0">
					<Col class="col-12 col-lg-5 col-xl-4">
					<h2 class="h5 mb-3">Farm overview</h2>
					<dl class="d-flex bg-body-light border rounded p-3 mb-4">
						<div class="w-50 pe-2">
							<dt class="fs-sm fw-normal text-muted">Declared size</dt>
							<dd class="fs-lg fw-bold text-break mb-0">{{ farm.declared_area_ha != null ? formatArea(farm.declared_area_ha) : 'Not recorded' }}</dd>
						</div>
						<div class="w-50 ps-3 border-start">
							<dt class="fs-sm fw-normal text-muted">Plot area</dt>
							<dd class="fs-lg fw-bold text-break mb-0">{{ farm.size_ha != null ? formatArea(farm.size_ha) : 'Not mapped' }}</dd>
						</div>
					</dl>
					<dl class="mb-0">
						<dt class="fs-sm fw-normal text-muted">Farm type</dt>
						<dd class="fw-semibold text-capitalize mb-3">{{ farm.type_code }}</dd>
						<dt class="fs-sm fw-normal text-muted">Ownership</dt>
						<dd class="fw-semibold text-break mb-3">{{ farm.organization || 'Individual' }}</dd>
						<dt class="fs-sm fw-normal text-muted">Farm address</dt>
						<dd class="fw-semibold text-break mb-3">{{ (farm.address && formatAddress(farm.address)) || locality || 'Not recorded' }}</dd>
						<dt class="fs-sm fw-normal text-muted">Latitude, longitude</dt>
						<dd class="fw-semibold mb-0">{{ farm.lat != null && farm.lon != null ? farm.lat + ', ' + farm.lon : 'Not recorded' }}</dd>
					</dl>
					</Col>
					<Col class="col-12 col-lg-7 col-xl-8">
					<h2 class="h5 mb-3">Farm location</h2>
					<Leaflet v-if="farm.location?.geometry" :polygon="farm.location" />
					<Leaflet v-else-if="farm.lat != null && farm.lon != null" :location="{ latitude: Number(farm.lat), longitude: Number(farm.lon) }" />
					<div v-else class="bg-body-light border text-center rounded px-3 py-5">
						<i class="fa fa-map-location-dot fa-2x text-muted mb-3" aria-hidden="true"></i>
						<p class="mb-0">No location recorded for this farm.</p>
						<NuxtLink v-if="farm.can_update" class="link-fx d-inline-block mt-2" :to="`/farm/${farm.id}/update`">Add location</NuxtLink>
					</div>
					</Col>
				</Row>
			</Block>
			<p v-else role="status">Loading farm…</p>
			</Col>
		</Row>
	</App>
</template>

<script lang="ts">
import Block from '@/components/Block.vue'
import Col from '@/components/Col.vue'
import Leaflet from '@/components/Leaflet.vue'
import Row from '@/components/Row.vue'
import { formatAddress } from '@/models/Address'
import type Farm from '@/models/Farm'
import App from '@/templates/App.vue'
import { Component, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: {
		App,
		Block,
		Col,
		Leaflet,
		Row,
	},
})
class single extends Vue {
	farm: Farm | null = null
	error = false

	get locality() {
		return [this.farm?.area, this.farm?.state].filter(Boolean).join(', ')
	}

	formatAddress = formatAddress

	formatArea(area: string | number) {
		return Number(area).toLocaleString('en-NG', { maximumFractionDigits: 8 }) + ' ha'
	}

	mounted() {
		this.load()
	}

	load() {
		this.error = false

		useAxios()
			.get<{ farm: Farm }>(`/farm/${this.$route.params.farm}`)
			.then(({ data }) => (this.farm = data.farm))
			.catch(() => (this.error = true))
	}
}

export default toNative(single)
</script>
