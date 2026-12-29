<template>
    <div v-overlay="loading">
        <div v-if="url" class="w-100 d-flex justify-content-between align-items-center mb-3">
            <input v-model="search" type="search" class="form-control w-50" placeholder="Search..." v-if="searchable" @keyup.enter="onFetchData" />
            <button class="btn btn-primary ms-2" @click="onFetchData" :disabled="loading">
                <i class="fas fa-sync-alt" />
            </button>
        </div>
        <ul class="list-group">
            <li @click="onClick" class="list-group-item list-group-item-action" v-for="(item, index) in data" :key="item.id ?? index" :class="resolveItemClass(item, index)">
                <slot :item="item" />
            </li>
            <div v-if="data.length === 0" class="text-center">
                <span class="text-muted">No items found</span>
            </div>
        </ul>
        <Pagination v-if="url" class="mt-3" :current-page="currentPage" :total-pages="totalPages" @page-change="onPageChange" />
    </div>
</template>
<script lang="ts">
import { Component, Emit, Prop, Vue, toNative } from 'vue-facing-decorator'
import Input from './Input.vue'
import Pagination from './Pagination.vue'

type ClassValue = string | string[] | Record<string, boolean> | null | undefined

@Component({
    components: {
        Input,
        Pagination
    },
    emits: ['click', 'loaded'],
})
class List extends Vue {
    @Prop({ default: () => [] })
    readonly items!: []

    @Prop({ default: null })
    readonly itemClass!: ClassValue | ((item: any, index: number) => ClassValue)

    @Prop({ type: String, required: false })
    readonly url?: string

    @Prop({ type: Boolean, default: true })
    readonly searchable?: boolean

    @Prop({ type: Array, default: () => [] })
    readonly fields!: string[]

    get data(): any[] {
        return this.url ? this.result : this.items
    }

    result = []
    loading = false


    search = ''
    currentPage = 1
    totalPages = 1

    created() {
        if (this.url) {
            this.onFetchData()
        }
    }

    @Emit('loaded')
    onDataLoaded(result: any) {
        this.result = result.data
        this.currentPage = result.meta.current_page
        this.totalPages = result.meta.total
        return result
    }

    onFetchData() {
        if (!this.url) {
            return
        }
        this.loading = true
        this.$http.get(this.url, { params: { search: this.search, fields: this.fields } })
            .then(({ data }) => this.onDataLoaded(data))
            .catch((e: any) => this.$error(e, this))
            .finally(() => this.loading = false)
    }

    onPageChange(page: number) {
        if (!this.url) {
            return
        }
        this.loading = true

        this.$http.get(this.url, { params: { search: this.search, page, fields: this.fields } })
            .then(({ data }) => this.onDataLoaded(data))
            .catch((e: any) => this.$error(e, this))
            .finally(() => this.loading = false)
    }

    resolveItemClass(item: any, index: number): ClassValue {
        if (!this.itemClass) {
            return undefined
        }
        if (typeof this.itemClass === 'function') {
            return this.itemClass(item, index)
        }
        return this.itemClass
    }

    @Emit('click')
    onClick(item: any) {
        return item
    }
}

export default toNative(List)
</script>

<style lang="scss">
@use '@/scss/variables' as vars;

.list-group-item {
    cursor: pointer;
}

.list-group-item.active {
    background-color: vars.$primary;
    border-color: vars.$primary;
    color: white;
}
</style>
