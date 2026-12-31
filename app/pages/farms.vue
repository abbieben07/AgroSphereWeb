<template>
	<App title="Farms">
		<Block>
			<template #header>
				<h2 class="block-title">My farms</h2>
			</template>
			<Datatable :options />
		</Block>
	</App>
</template>

<script lang="ts">
import Block from '@/components/Block.vue'
import Datatable from '@/components/Datatable.vue'
import type Farm from '@/models/Farm'
import App from '@/templates/App.vue'
import DataTable, { type Config } from 'datatables.net-bs5'
import { Component, Vue, toNative } from 'vue-facing-decorator'

@Component({
	components: {
		App,
		Block,
		Datatable,
	},
})
class group extends Vue {

	get buttons() {
		let buttons: any[] = []
		buttons.push({
			extend: 'create',
			action: () => navigateTo('/farm/create'),
		})
		buttons.push('refresh')
		buttons.push('trashed')
		// buttons.push({
		//     extend: 'searchBuilder',
		//     config: {
		//         ...SearchBuilder,
		//         columns: [0, 1, 3, 4, 5],
		//     },
		// })

		return buttons
	}

	get columns(): Config['columns'] {
		return [
			{
				data: 'name',
				name: 'name',
				title: 'Farm',
				orderable: true,
				searchable: true,
				render: CellRender.title(),
			},
			{
				data: 'area',
				title: 'Location',
				render: (area: string, _type: string, farm: Farm) => DataTable.util.escapeHtml(`${area}, ${farm.state}`),
			},
			{
				data: 'id',
				title: 'Actions',
				className: 'text-end',
				render: CellRender.actions()
			},
		]
	}

	get options(): Config {
		return {
			ajax: {
				url: '/farm/table'
			},
			buttons: this.buttons,
			columns: this.columns,
			order: [[0, 'asc']],
			select: false,
			language: { emptyTable: 'No farms yet.' },
		}
	}
}

export default toNative(group)
</script>
