<template>
    <div ref="view" class="w-100 h-100" />
</template>
<script lang="ts">
import ApexCharts from 'apexcharts'
import { Component, Prop, Ref, toNative, Vue } from 'vue-facing-decorator'


@Component
class ApexChart extends Vue {

    chart!: ApexCharts

    @Ref('view')
    readonly view!: HTMLDivElement

    @Prop({ type: Object })
    readonly options!: ApexCharts.ApexOptions


    get defaults(): ApexCharts.ApexOptions {
        return {}
    }

    mounted() {
        const options = Object.assign({}, this.defaults, this.options)
        this.chart = new ApexCharts(this.view, options)

        this.chart.render()
    }

    updated() {
        this.chart.updateOptions(this.options)
    }

    unmounted() {
        this.chart.destroy()
    }

}

export default toNative(ApexChart)
</script>
