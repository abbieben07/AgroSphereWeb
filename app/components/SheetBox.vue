<template>
    <div v-if="url" class="sheet-box" style="height: 80dvh">
        <SpreadsheetPreview :src="url" height="100%" :theme="theme" :sheet="sheet" :mode="mode" :download="download" />
    </div>
</template>

<script lang="ts">
import SpreadsheetPreview from '@datagridxl/spreadsheet-preview/vue'
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'

@Component({
    components: {
        SpreadsheetPreview,
    },
})
class SheetBox extends Vue {
    @Prop({ type: String, required: true })
    readonly url!: string

    @Prop({ type: [String, Number], default: '300px' })
    readonly height!: string | number

    @Prop({ type: [String, Object], default: 'light' })
    readonly theme!: string | Record<string, string | number>

    @Prop({ type: [String, Number] })
    readonly sheet!: string | number

    @Prop({ type: String, default: 'worksheet' })
    readonly mode!: 'worksheet' | 'table'

    @Prop({ type: Boolean, default: true })
    readonly download!: boolean

    get heightStyle(): string {
        return typeof this.height === 'number' ? `${this.height}px` : this.height
    }
}

export default toNative(SheetBox)
</script>

<style scoped lang="scss">
.sheet-box {
    width: 100%;
    min-width: 0;
}
</style>
