<template>
	<div>
		<div v-if="scopes.length > 1" class="datatable-scope-filter d-flex justify-content-center justify-content-md-start mb-3" data-testid="datatable-scope-filter">
			<div class="dropdown">
				<button type="button" class="btn btn-primary-dark dropdown-toggle datatable-scope-toggle d-inline-flex align-items-center gap-2" data-bs-toggle="dropdown" aria-expanded="false" data-testid="datatable-scope-toggle">
					<i class="fas fa-filter flex-shrink-0" aria-hidden="true"></i>
					<span class="d-none d-sm-inline fw-semibold">Scope</span>
					<span class="badge text-bg-light text-primary datatable-scope-current">{{ activeScopeLabel }}</span>
				</button>
				<div class="dropdown-menu datatable-scope-menu p-2 shadow-sm" data-testid="datatable-scope-menu">
					<button v-for="item in scopeOptions" :key="item" type="button" class="dropdown-item datatable-scope-option d-flex align-items-center justify-content-between rounded-2 text-capitalize" :class="{ active: scope === item }" :aria-current="scope === item ? 'true' : undefined" data-testid="datatable-scope-option" @click="selectScope(item)">
						<span class="text-truncate">{{ formatScope(item) }}</span>
						<i v-if="scope === item" class="fas fa-check flex-shrink-0 ms-3" aria-hidden="true"></i>
					</button>
				</div>
			</div>
		</div>
		<table ref="view" class="table border-2 border-left-0 border-right-0 border-top border-bottom w-100">
			<thead v-if="showHeader">
				<slot name="header" />
			</thead>
			<tbody>
				<slot name="body" />
			</tbody>
			<tfoot v-if="showFooter" class="">
				<slot name="footer" />
			</tfoot>
		</table>
	</div>
</template>
<script lang="ts">
//@ts-nocheck
import { AxiosError } from 'axios'
import * as Bootstrap from 'bootstrap'
import DataTable, { type Api, type Config } from 'datatables.net-bs5'
import * as Buttons from 'datatables.net-buttons-bs5'
//import DateTime from 'datatables.net-datetime'

import jszip from 'jszip'
import pdfmake from 'pdfmake'

//import $ from 'jquery'
//import 'jquery-migrate'

//import 'datatables.net-autofill-bs5'
//import 'datatables.net-buttons-bs5'
import 'datatables.net-buttons/js/buttons.colVis.mjs'
import 'datatables.net-buttons/js/buttons.html5.mjs'
import 'datatables.net-buttons/js/buttons.print.mjs'
//import 'datatables.net-colreorder-bs5'
//import 'datatables.net-columncontrol-bs5'
import 'datatables.net-fixedcolumns-bs5'
import 'datatables.net-fixedheader-bs5'
//import 'datatables.net-keytable-bs5'
import 'datatables.net-responsive-bs5'
import 'datatables.net-rowgroup-bs5'
//import 'datatables.net-rowreorder-bs5'
//import 'datatables.net-scroller-bs5'
//import 'datatables.net-searchbuilder-bs5'
//import 'datatables.net-searchpanes-bs5'
import 'datatables.net-select-bs5'
//import 'datatables.net-staterestore-bs5'

import { merge } from 'lodash'
import { Component, Prop, Ref, Vue, Watch, toNative } from 'vue-facing-decorator'
import { useConfirm } from '../composables/useConfirm'
import { useToast } from '../composables/useToast'

//window.jQuery = window.$ = $

@Component({})
class Datatable extends Vue {
	datatable!: Api<HTMLTableElement>
	editor!: any //typeof Editor.Api<HTMLTableElement>

	scope = 'all'

	@Watch('scope', { immediate: false })
	onScopeChange() {
		if (!this.datatable) return

		this.datatable.draw()
	}

	@Ref('view')
	readonly view!: HTMLTableElement

	@Prop({ type: Object, default: () => {} })
	readonly options!: Config

	@Prop({ type: Object, default: () => {} })
	readonly editorOptions!: object

	@Prop({ type: Array, default: () => [] })
	readonly scopes!: string[]

	get scopeOptions(): string[] {
		return ['all', ...this.scopes.filter((item) => item !== 'all')]
	}

	get activeScopeLabel(): string {
		return this.formatScope(this.scope)
	}

	get defaults(): Partial<Config> {
		return {
			search: {
				return: true,
			},
			//scrollY: 800,
			deferRender: true,
			scroller: true,
			searching: true,
			ordering: true,
			destroy: true,
			processing: true,
			responsive: true,
			serverSide: true,
			stateSave: true,
			stateSaveParams: (_settings, data) => (data.search.search = ''),
			stateDuration: 60 * 60 * 24,
			autoWidth: true,
			//fixedHeader: true,
			lengthMenu: [10, 20, 50, 100],
			language: {
				info: '<span class="d-block">Showing <b>_START_ to _END_</b> of _TOTAL_ entries</span>',
				infoEmpty: '<span class="d-block">Showing <b>0 to 0 of 0</b></span>',
				lengthMenu: '<div class="input-group">_MENU_<span class="input-group-text"><i class="fas fa-eye"></i></span></div>',
				processing: '<div class="dt-loading"><span class"text-center">Processing...</span></div>',
				search: '<div class="input-group">_INPUT_<button class="btn btn-light me-2" title="search" type="button"><i class="fas fa-search"></i></button></div>',
				searchPlaceholder: 'Search...',
				loadingRecords: 'Please wait - loading...',
				paginate: {
					next: "<i class='fas fa-angle-right'></i>",
					previous: "<i class='fas fa-angle-left'></i>",
					first: "<i class='fas fa-angles-left'></i>",
					last: "<i class='fas fa-angles-right'></i>",
				},
				searchBuilder: {
					button: '<i class="fas fa-search"></i>',
				},
				searchPanes: {
					collapse: '<i class="fas fa-filter"></i>',
				},
			},
			// dom: "<'row table-head gy-1' <'col-md-4 col-12 d-flex justify-content-md-start justify-content-center' B>" +
			//     "<'col-md-8 col-12 d-flex justify-content-md-end justify-content-center' f l>>" +
			//     "<'row table-body my-1' <'col-12' <'table-indicator' r> t>>" +
			//     "<'row table-foot gy-' <'col-md-6 col-12 d-flex justify-content-md-start justify-content-center' i>" +
			//     "<'col-md-6 col-12 d-flex justify-content-md-end justify-content-center' p>>",
			layout: {
				//top1: 'searchBuilder',
				topStart: 'buttons',
				topEnd: ['search', 'pageLength'],
				bottomStart: 'info',
				bottomEnd: 'paging',
			},
			rowId: 'id',
			select: {
				style: 'os',
				selector: 'td:not(:last-child)',
				blurable: true,
			},
			ajax: { method: 'QUERY' },
			columnDefs: [
				{
					targets: '_all',
					orderable: false,
					searchable: false,
					class: 'align-middle dt-col',
					defaultContent: '<i>N/A</i>',
					//type: 'num',
					// searchBuilder: {
					//     defaultCondition: '='
					// },
					//searchBuilderType: 'num'
				},
				{
					targets: 0,
					className: 'dt-col-id',
					responsivePriority: 3,
				},
				{
					targets: 1,
					className: 'dt-col-title',
					responsivePriority: 1,
				},
				{
					targets: -1,
					className: 'dt-col-last',
					responsivePriority: 2,
				},
			],
		}
	}

	get showHeader() {
		return !!this.$slots.header
	}

	get showFooter() {
		return !!this.$slots.footer
	}

	formatScope(value: string): string {
		if (value === 'all') return 'All'

		return value.replace(/[_-]/g, ' ')
	}

	selectScope(value: string) {
		this.scope = value
	}

	deleteRow(data: object, force = false) {
		//this.datatable.processing(true)
		this.$http
			.delete(`${this.options.ajax.url}/editor`, { params: { id: data.id, force } })
			.then(() => this.datatable.ajax.reload(null, false))
			.catch((e: AxiosError) => this.$error(e.response?.data?.message, this))
		//.finally(() => this.datatable.processing(false))
	}

	unmounted() {
		document.removeEventListener('keyup', this.onKeyUp)
		this.datatable?.destroy(true)
	}

	onKeyUp(event: KeyboardEvent) {
		if (event.code !== 'Delete') return

		const rows = this.datatable.rows({ selected: true })
		for (let i = 0; i < rows.count(); i++) {
			this.deleteRow(rows.data()[i])
		}
	}

	created() {
		this.options.columns?.forEach((c) => (c.footer = c.title))
		//this.options.data.scope = this.scope
	}

	mounted() {
		DataTable.use(Bootstrap)
		DataTable.use(Buttons)
		// DataTable.use(DateTime)
		DataTable.Buttons.jszip(jszip)
		DataTable.Buttons.pdfMake(pdfmake)
		setupDataTable(this.view)
		const options = merge(this.defaults, this.options)
		const ajax = options.ajax

		if (ajax?.url && ajax.method === 'QUERY') {
			const api = useAxios()
			options.ajax = (data, callback, settings) => {
				if (typeof ajax.data === 'function') data = ajax.data(data, settings) ?? data
				else if (ajax.data) Object.assign(data, ajax.data)

				data.trash ??= false
				data.scope = this.scope
				data.orderable = !!data.order?.length

				api.request({ method: ajax.method, url: ajax.url, headers: ajax.headers, data })
					.then(({ data }) => callback(data))
					.catch(() => {
						callback({ draw: data.draw, data: [], recordsTotal: 0, recordsFiltered: 0 })
						useToast().error('Could not load the table. Please refresh and try again.')
					})
			}
		}

		this.datatable = new DataTable(this.view, options)

		if (options.select) document.addEventListener('keyup', this.onKeyUp)

		this.datatable.on('init.dt', () => {
			document.querySelectorAll('.dt-search input').forEach((element) => {
				element.classList.remove('form-control-sm')
			})
			document.querySelectorAll('.dt-length select').forEach((element) => {
				element.classList.remove('form-select-sm')
			})
			document.querySelectorAll('.dataTable').forEach((element) => {
				element.classList.add('table', 'table-responsive', 'table-bordered')
			})

			const search = this.datatable.table().container().querySelector('.dt-search')
			search?.querySelector('button')?.addEventListener('click', () => {
				this.datatable.search(search.querySelector('input').value).draw()
			})
		})

		this.datatable.on('click', 'a[href]', (e) => {
			const anchor = e.target.closest('a[href]')
			if (!anchor || anchor.origin !== location.origin || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return

			e.preventDefault()
			this.$router.push(anchor.pathname + anchor.search + anchor.hash)
		})

		this.datatable.on('click', '.delete, .restore', (e: Event) => {
			const target = (e.target as HTMLElement).closest<HTMLElement>('[data-id]')
			const id = target?.dataset.id

			if (!id) return

			useConfirm()
				.confirm({
					title: 'Are You Sure?',
					message: "You won't be able to revert this!",
					okText: 'YES',
				})
				.then((result) => {
					if (result) {
						this.deleteRow({ id })
					}
				})
		})

		this.datatable.on('click', '.clear', (e: Event) => {
			const target = (e.target as HTMLElement).closest<HTMLElement>('[data-id]')
			const id = target?.dataset.id

			if (!id) return

			useConfirm()
				.confirm({
					title: 'Are You Sure?',
					message: "You won't be able to revert this!",
					okText: 'YES',
				})
				.then((result) => {
					if (result) {
						this.deleteRow({ id }, true)
						useToast().showToast({
							title: 'Cleared!',
							message: 'Your record has been cleared from the database.',
						})
					}
				})
		})

		this.datatable.on('click', '.action', (e: Event) => {
			const target = e.target as HTMLAnchorElement
			const data = this.datatable.row($(target).parents('tr')).data()
			const path = $(target).data('path')
			this.$http.post(this.route(path, {}))
		})
		DataTable.ext.errMode = 'throw'
	}
}

function setupDataTable(table) {
	// $.fn.dataTable.Api.register('processing()', function (show) {
	//     return this.iterator('table', function (ctx) {
	//         ctx.oApi._fnProcessingDisplay(ctx, show)
	//     })
	// })

	merge(DataTable.Buttons.defaults, {
		dom: {
			container: {
				tag: 'div',
				className: 'dt-buttons',
			},
		},
	})

	DataTable.ext.buttons.refresh = {
		text: '<i class="fas fa-sync-alt"></i>',
		titleAttr: 'Refresh Table Information',
		action: (_e, table) => table.ajax.reload(),
		attr: {
			'data-toggle': 'tooltip',
		},
	}

	DataTable.ext.buttons.create = {
		text: '<i class="fa fa-plus"></i>',
		tag: 'button',
		titleAttr: 'Create',
		action: '',
		// init: (_dt, node) => {
		// 	node.off('click')
		// },
	}

	DataTable.ext.buttons.export = {
		text: '<i class="fas fa-cloud-download-alt"></i>',
		extend: 'collection',
		autoClose: true,
		titleAttr: 'Export Table Information',
		buttons: ['copy', 'excel', 'csv', 'pdf', 'print'],
	}

	DataTable.ext.buttons.select = {
		extend: 'collection',
		text: '<i class="fas fa-check-square"></i>',
		className: 'btn-warning',
		autoClose: true,
		titleAttr: 'Select Table Information',
		buttons: [
			{
				extend: 'selectAll',
				text: 'Select All',
				titleAttr: 'Select All',
			},
			{
				extend: 'selectNone',
				text: 'Select None',
				titleAttr: 'Select None',
			},
		],
	}
	DataTable.ext.buttons.delete = {
		text: '<i class="fas fa-trash"></i>',
		extend: 'remove',
		titleAttr: 'Delete Selected Rows Data',
	}

	DataTable.ext.buttons.filter = {
		text: '<i class="fas fa-filter"></i>',
		extend: 'collection',
		autoClose: true,
		value: null,
		buttons: [],
		init: (dt, node, config) => {
			dt.on('preXhr', (_e, _settings, data) => (data.filter = { type: config?.filter }))
			dt.on('xhr', (_e, _settings, { categories }) => {
				let buttons = []
				buttons = categories.map((item) => ({ text: item.title, action: () => dt.on('preXhr', (_e, _settings, data) => (data.filter.value = item.id)).draw() }))
				buttons.unshift('<hr />')
				buttons.unshift({ text: 'All', action: () => dt.on('preXhr', (_e, _settings, data) => (data.filter.value = null)).draw() })
				dt.button(null, node).collectionRebuild(buttons)
			})
		},
	}

	DataTable.ext.buttons.trashed = {
		text: '<i class="fas fa-trash-can"></i>',
		className: 'buttons-trashed',
		titleAttr: 'Thrashed',
		action: (_e, dt, node) => {
			let { trash } = dt.ajax.params()
			if (trash) {
				dt.on('preXhr', (_e, _settings, data) => (data.trash = false)).draw()
				dt.button(0, node).text('<i class="fas fa-trash"></i>')
			} else {
				dt.on('preXhr', (_e, _settings, data) => (data.trash = true)).draw()
				dt.button(0, node).text('<i class="fas fa-trash-restore"></i>')
			}
		},
	}

	// merge(Datatable.Editor.defaults, {
	//     ajax: {
	//         remove: {
	//             method: 'DELETE',
	//             error: (xhr) => console.error(xhr.response),
	//             success: (response) => console.log(response),
	//         },
	//         edit: {
	//             method: 'PUT',
	//             error: (xhr) => console.error(xhr.response),
	//             success: (response) => console.log(response),
	//         },
	//     },
	//     table: '#table',
	//     idSrc: 'id',
	// })

	document.querySelectorAll('.filter input, .trash input').forEach((element) => {
		element.addEventListener('change', () => {
			new DataTable.Api(table).ajax.reload()
		})
	})

	//})
}

export default toNative(Datatable)
</script>

<style lang="scss">
@import 'datatables.net-bs5/css/dataTables.bootstrap5.css';
//@import 'datatables.net-autofill-bs5/css/autoFill.bootstrap5.css';
@import 'datatables.net-buttons-bs5/css/buttons.bootstrap5.css';
//@import 'datatables.net-colreorder-bs5/css/colReorder.bootstrap5.css';
//@import 'datatables.net-datetime/css/dataTables.dateTime';
@import 'datatables.net-fixedcolumns-bs5/css/fixedColumns.bootstrap5.css';
@import 'datatables.net-fixedheader-bs5/css/fixedHeader.bootstrap5.css';
//@import 'datatables.net-keytable-bs5/css/keyTable.bootstrap5.css';
@import 'datatables.net-responsive-bs5/css/responsive.bootstrap5.css';
@import 'datatables.net-rowgroup-bs5/css/rowGroup.bootstrap5.css';
//@import 'datatables.net-rowreorder-bs5/css/rowReorder.bootstrap5.css';
@import 'datatables.net-scroller-bs5/css/scroller.bootstrap5.css';
//@import 'datatables.net-searchbuilder-bs5/css/searchBuilder.bootstrap5.css';
//@import 'datatables.net-searchpanes-bs5/css/searchPanes.bootstrap5.css';
@import 'datatables.net-select-bs5/css/select.bootstrap5.css';
@import 'datatables.net-staterestore-bs5/css/stateRestore.bootstrap5.css';
//@import '@/vendor/editor/css/editor.dataTables.bootstrap.css';

.dataTable {
	width: 100% !important;

	.avatar {
		max-width: 70px !important;
	}
}

.dt-info,
.dt-search,
.dt-length,
.dt-paging {
	width: fit-content;
}

.dt-search,
.dt-length {
	display: inline-block;
}

.dt-length select {
	margin-right: 0 !important;
}

.dt-info {
	padding-top: 0 !important;
}

tfoot,
thead {
	text-transform: uppercase;
	font-size: 0.85em;
	text-wrap: nowrap !important;
}

.dt-col {
	white-space: nowrap !important;
	overflow: hidden !important;
	text-overflow: ellipsis !important;
	width: fit-content !important;
}

.dt-col-title {
	//text-transform: uppercase !important;
	width: 100% !important;
	white-space: nowrap !important;
	overflow: hidden !important;
	text-overflow: ellipsis !important;

	&.dt-col-clear {
		width: auto !important;
	}
}

.dt-col-last {
	width: auto !important;
	overflow: hidden !important;
	text-overflow: ellipsis !important;
	white-space: nowrap !important;
}

span.dt-column-order:after {
	font-family: 'Font Awesome 7 Free', 'Font Awesome 7 Pro' !important;
}

.datatable-scope-filter {
	max-width: 100%;
}

.datatable-scope-toggle {
	max-width: min(100%, 22rem);
}

.datatable-scope-current {
	display: inline-block;
	max-width: min(12rem, 52vw);
	overflow: hidden;
	text-overflow: ellipsis;
	vertical-align: bottom;
	white-space: nowrap;
}

.datatable-scope-menu {
	max-height: min(22rem, 55vh);
	max-width: calc(100vw - 2rem);
	min-width: min(20rem, calc(100vw - 2rem));
	overflow-y: auto;
}

.datatable-scope-option {
	gap: 1rem;
}

.dt-loading {
	position: absoluteq !important;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
}
</style>
