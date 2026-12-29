<template>
    <div>
        <div v-if="scopes.length > 0" class="mb-2 text-center">
            <div class="btn-group flex-wrap" role="group">
                <input id="scope" v-model="scope" name="scope" type="radio" class="btn-check" autocomplete="off" value="all" />
                <label class="btn btn-primary text-uppercase" for="scope">
                    All
                </label>

                <template v-for="(item, i) in scopes" :key="item">
                    <input :id="`scope-${i}`" v-model="scope" name="scope" type="radio" class="btn-check" autocomplete="off" :value="item" />
                    <label class="btn btn-primary text-uppercase" :for="`scope-${i}`">
                        {{ item }}
                    </label>
                </template>
            </div>
        </div>

        <table ref="view" class="table border-2 border-top border-bottom w-100">
            <thead v-if="showHeader">
                <slot name="header" />
            </thead>

            <tbody>
                <slot name="body" />
            </tbody>

            <tfoot v-if="showFooter">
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
import DateTime from 'datatables.net-datetime'

import JSZip from 'jszip'
import PDFMake from 'pdfmake'

import 'datatables.net-buttons/js/buttons.colVis.mjs'
import 'datatables.net-buttons/js/buttons.html5.mjs'
import 'datatables.net-buttons/js/buttons.print.mjs'

import 'datatables.net-fixedcolumns-bs5'
import 'datatables.net-fixedheader-bs5'
import 'datatables.net-responsive-bs5'
import 'datatables.net-rowgroup-bs5'
import 'datatables.net-select-bs5'
import 'datatables.net-staterestore-bs5'

import { router, usePage } from '@inertiajs/vue3'
import { merge } from 'lodash'

import {
    Component,
    Prop,
    Vue,
    Watch,
    toNative,
} from 'vue-facing-decorator'

import { useConfirm } from '../composables/useConfirm'
import { useToast } from '../composables/useToast'

// DataTables setup (NO jQuery)
DataTable.use(Bootstrap)
DataTable.use(Buttons)
DataTable.use(DateTime)

DataTable.Buttons.jszip(JSZip)
DataTable.Buttons.pdfMake(PDFMake)

@Component({})
class Datatable extends Vue {
    datatable!: Api<HTMLTableElement>

    scope = 'all'

    container?: HTMLElement

    @Prop({ type: Object, default: () => ({}) })
    readonly options!: Config

    @Prop({ type: Array, default: () => [] })
    readonly scopes!: string[]

    @Watch('scope')
    onScopeChange() {
        this.datatable?.draw(false)
    }

    get showHeader() {
        return !!this.$slots.header
    }

    get showFooter() {
        return !!this.$slots.footer
    }

    get view(): HTMLTableElement {
        return this.$refs.view as HTMLTableElement
    }

    get defaults(): Config {
        return {
            deferRender: true,
            processing: true,
            serverSide: true,
            responsive: true,
            ordering: true,
            searching: true,
            destroy: true,
            autoWidth: false,

            pageLength: 20,
            lengthMenu: [10, 20, 50, 100],

            stateSave: true,
            stateDuration: 86400,

            search: {
                return: true,
            },

            layout: {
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

            ajax: {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': usePage().props.csrf_token,
                },

                data: (data, settings) => {
                    const api = new DataTable.Api(settings)

                    if (!data.columns.find(c => c.data === 'slug')) {
                        data.columns.push({ data: 'slug' })
                    }

                    return merge(data, {
                        scope: this.scope,
                        trash: false,
                        orderable: api.order().length > 0,
                    })
                },
            },

            columnDefs: [
                {
                    targets: '_all',
                    orderable: false,
                    searchable: false,
                    className: 'align-middle dt-col',
                    defaultContent: '<i>N/A</i>',
                },
            ],
        }
    }

    created() {
        this.options.columns?.forEach(c => {
            c.footer = c.title
        })
    }

    async mounted() {
        await this.$nextTick()

        this.container = this.view.closest('.dt-container') as HTMLElement

        setupDataTable()

        this.datatable = new DataTable(this.view, merge)

        this.optimizeUI()
        this.registerEvents()
    }

    unmounted() {
        this.datatable?.destroy(true)
    }

    optimizeUI() {
        queueMicrotask(() => {
            if (!this.container) return

            const searchInput =
                this.container.querySelector<HTMLInputElement>('.dt-search input')

            const searchBtn =
                this.container.querySelector<HTMLButtonElement>('.dt-search-btn')

            const lengthSelect =
                this.container.querySelector<HTMLSelectElement>('.dt-length select')

            searchInput?.classList.remove('form-control-sm')
            lengthSelect?.classList.remove('form-select-sm')

            this.view.classList.add('table', 'table-bordered')

            searchBtn?.addEventListener('click', this.handleSearch)

            searchInput?.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault()
                    this.handleSearch()
                }
            })
        })
    }

    handleSearch = () => {
        if (!this.container) return

        const input =
            this.container.querySelector<HTMLInputElement>('.dt-search input')

        const value = input?.value?.trim() || ''

        this.datatable.search(value).draw()
    }

    registerEvents() {
        document.addEventListener('keyup', (e) => {
            if (e.code !== 'Delete') return

            const rows = this.datatable.rows({ selected: true })

            rows.data().each((row: any) => {
                this.deleteRow(row)
            })
        })

        this.datatable.on('preXhr.dt', (_e, _s, data) => {
            data.scope = this.scope
        })

        this.datatable.on('click', 'a[data-route]', (e) => {
            const el = (e.target as HTMLElement).closest('a[data-route]') as HTMLAnchorElement
            if (!el) return

            e.preventDefault()

            if (el.dataset.route) {
                router.visit(el.dataset.route)
            }
        })

        this.datatable.on('click', '.delete, .restore', async (e) => {
            const rowEl = (e.target as HTMLElement).closest('tr')
            if (!rowEl) return

            const ok = await useConfirm().confirm({
                title: 'Are You Sure?',
                message: "You won't be able to revert this!",
            })

            if (!ok) return

            const data = this.datatable.row(rowEl).data()
            this.deleteRow(data)
        })

        this.datatable.on('click', '.clear', async (e) => {
            const rowEl = (e.target as HTMLElement).closest('tr')
            if (!rowEl) return

            const ok = await useConfirm().confirm({
                title: 'Are You Sure?',
                message: "You won't be able to revert this!",
            })

            if (!ok) return

            const data = this.datatable.row(rowEl).data()

            this.deleteRow(data, true)

            useToast().showToast({
                title: 'Cleared!',
                message: 'Record cleared successfully.',
            })
        })

        this.datatable.on('click', '.action', async (e) => {
            const el = (e.target as HTMLElement).closest('.action') as HTMLElement
            if (!el) return

            const rowEl = (e.target as HTMLElement).closest('tr')
            if (!rowEl) return

            const path = el.dataset.path
            if (!path) return

            await this.$http.post(this.route(path, {}))
        })
    }

    deleteRow(data: any, force = false) {
        this.$http
            .delete(`${this.datatable.ajax.url()}/editor`, {
                params: { id: data.id, force },
            })
            .then(() => this.datatable.draw(false))
            .catch((e: AxiosError) => {
                this.$error(e.response?.data?.message, this)
            })
    }
}

function setupDataTable() {
    DataTable.ext.errMode = 'throw'

    Object.assign(DataTable.Buttons.defaults, {
        dom: {
            container: {
                className: 'dt-buttons',
            },
        },
    })

    DataTable.ext.buttons.refresh = {
        text: '<i class="fas fa-sync"></i>',
        action: (_e, dt) => dt.ajax.reload(null, false),
    }

    DataTable.ext.buttons.export = {
        extend: 'collection',
        buttons: ['copy', 'excel', 'csv', 'pdf', 'print'],
    }

    DataTable.ext.buttons.select = {
        extend: 'collection',
        buttons: [
            { extend: 'selectAll', text: 'All' },
            { extend: 'selectNone', text: 'None' },
        ],
    }
}

export default toNative(Datatable)
</script>
