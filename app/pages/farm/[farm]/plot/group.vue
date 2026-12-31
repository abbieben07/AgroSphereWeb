<template>
	<App title="Plots">
		<NuxtLink class="link-fx d-inline-block mb-3" :to="`/farm/${$route.params.farm}/single`">← Farm details</NuxtLink>
		<p v-if="error" class="alert alert-danger" role="alert">
			Couldn’t load this farm.
			<button type="button" class="btn btn-link" @click="load">Try again</button>
		</p>
		<Block v-else-if="farm">
			<template #header>
				<h2 class="block-title text-break">{{ farm.name }}</h2>
			</template>
			<template #actions>
				<NuxtLink v-if="farm.can_update" class="btn btn-primary text-nowrap" :to="`${path}/create`"><i class="fa fa-plus me-1" aria-hidden="true"></i> Create plot</NuxtLink>
			</template>
			<Datatable :options />
		</Block>
		<p v-else role="status">Loading farm…</p>
	</App>
</template>

<script lang="ts">
import Block from '@/components/Block.vue'
import Datatable from '@/components/Datatable.vue'
import type Farm from '@/models/Farm'
import type Plot from '@/models/Plot'
import App from '@/templates/App.vue'
import DataTable, { type Config } from 'datatables.net-bs5'
import { Component, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: { App, Block, Datatable },
})
class group extends Vue {
	farm: Farm | null = null
	error = false

	get path() {
		return `/farm/${encodeURIComponent(String(this.$route.params.farm))}/plot`
	}

	get columns(): Config['columns'] {
		return [
			{
				data: 'name',
				name: 'name',
				title: 'Plot',
				orderable: true,
				searchable: true,
				responsivePriority: 1,
				render: (name: string, type: string, plot: Plot) => {
					if (type !== 'display') return name

					return `<a class="fw-semibold link-fx text-break" href="${this.path}/${encodeURIComponent(plot.id)}/single">${DataTable.util.escapeHtml(name)}</a>`
				},
			},
			{ data: 'code', name: 'code', title: 'Code', orderable: true, searchable: true, render: DataTable.render.text() },
			{
				data: 'soil_type',
				title: 'Soil',
				className: 'text-capitalize',
				render: (soil: string | null) => DataTable.util.escapeHtml(soil?.replaceAll('_', ' ') || '—'),
			},
			{
				data: 'area',
				title: 'Area (ha)',
				render: (area: number | null) => area == null ? '—' : Number(area).toLocaleString('en-NG', { maximumFractionDigits: 4 }),
			},
			{
				data: 'id',
				title: 'Actions',
				className: 'text-end',
				render: (id: string, type: string, plot: Plot) => {
					if (type !== 'display') return id

					return plot.can_update
						? `<a class="btn btn-sm btn-alt-primary" href="${this.path}/${encodeURIComponent(id)}/update">Edit</a>`
						: `<a class="btn btn-sm btn-alt-secondary" href="${this.path}/${encodeURIComponent(id)}/single">View</a>`
				},
			},
		]
	}

	get options(): Config {
		return {
			ajax: { url: `${this.path}/table` },
			buttons: ['refresh'],
			columns: this.columns,
			order: [[0, 'asc']],
			select: false,
			language: { emptyTable: 'No plots yet.' },
		}
	}

	mounted() {
		this.load()
	}

	load() {
		this.error = false

		useAxios()
			.get<{ farm: Farm }>(`/farm/${this.$route.params.farm}`)
			.then(({ data }) => this.farm = data.farm)
			.catch(() => this.error = true)
	}
}

export default toNative(group)
</script>
