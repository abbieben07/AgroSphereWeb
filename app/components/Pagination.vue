<template>
    <nav aria-label="Page navigation">
        <ul class="pagination justify-content-center">
            <li class="page-item" :class="{ disabled: isFirstPage }">
                <button type="button" class="page-link" :disabled="isFirstPage" @click="changePage(currentPage - 1)">Previous</button>
            </li>
            <li v-for="(page, index) in displayedPages" :key="`page-${index}-${page}`" class="page-item" :class="{ active: page === currentPage, disabled: page === '...' }">
                <button type="button" class="page-link" :disabled="page === '...' || page === currentPage" @click="typeof page === 'number' && changePage(page)">{{ page }}</button>
            </li>
            <li class="page-item" :class="{ disabled: isLastPage }">
                <button type="button" class="page-link" :disabled="isLastPage" @click="changePage(currentPage + 1)">Next</button>
            </li>
        </ul>
    </nav>
</template>

<script lang="ts">
import { Link } from '@/models/Collection'
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'

@Component
class Pagination extends Vue {
    @Prop({ type: Number, required: false })
    readonly currentPage!: number

    @Prop({ type: Number, required: false })
    readonly totalPages!: number

    @Prop({ type: Function, required: false })
    readonly links!: Link[]

    get isFirstPage(): boolean {
        return this.currentPage <= 1
    }

    get isLastPage(): boolean {
        return this.currentPage >= this.totalPages
    }

    get displayedPages(): Array<number | string> {
        const total = this.totalPages ?? 0
        const current = this.currentPage ?? 1

        if (total <= 7) {
            return Array.from({ length: total }, (_, index) => index + 1)
        }

        const pages = new Set<number>([1, total, current - 1, current, current + 1])
        const normalizedPages = Array.from(pages)
            .filter((page) => page > 1 && page < total)
            .sort((first, second) => first - second)

        const result: Array<number | string> = [1]

        for (const page of normalizedPages) {
            const previous = result[result.length - 1]

            if (typeof previous === "number" && page - previous > 1) {
                result.push("...")
            }

            result.push(page)
        }

        const beforeLast = result[result.length - 1]

        if (typeof beforeLast === "number" && total - beforeLast > 1) {
            result.push("...")
        }

        result.push(total)

        return result
    }

    changePage(page: number): number | undefined {
        if (page > 0 && page <= this.totalPages) {
            this.$emit('page-change', page)
            return page
        }

        return undefined
    }
}

export default toNative(Pagination)
</script>

<style scoped>
.pagination {
    cursor: pointer;
}
</style>
