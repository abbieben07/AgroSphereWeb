<template>
    <div :style="{ height: containerHeight }" class="w-100">
        <canvas ref="view" style="background-color: #fff" />
    </div>
</template>
<script lang="ts">
import variables from '@/scss/variables.module.scss'
import { Chart as BaseChart, type ChartConfiguration, registerables } from 'chart.js'
import 'chartjs-adapter-moment'
import { merge } from 'lodash'
import { Component, Prop, Ref, Vue, Watch, toNative } from 'vue-facing-decorator'

BaseChart.register(...registerables)

@Component({})
class Chart extends Vue {
    chart!: BaseChart

    @Ref('view')
    readonly view!: HTMLCanvasElement

    @Prop({ type: Object, default: () => ({}) })
    readonly options!: ChartConfiguration

    @Prop({ type: String, default: 'line' })
    readonly type!: string

    @Prop({ type: [String, Number], default: '300px' })
    readonly height!: string | number

    @Prop({ type: Boolean, default: true })
    readonly sparkline!: boolean

    get containerHeight(): string {
        return typeof this.height === 'number' ? `${this.height}px` : this.height
    }

    get defaults(): ChartConfiguration | unknown {
        return {
            type: this.type,
            data: {
                //@ts-ignore
                datasets: [
                    {
                        backgroundColor: variables.primary,
                    },
                ],
            },
            options: this.sparkline ? {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { enabled: false },
                    filler: { propagate: true },
                },
                scales: {
                    x: { display: false },
                    y: { display: false },
                },
            } : {
                responsive: true,
                maintainAspectRatio: false,
            },
        }
    }

    @Watch('options', { deep: true })
    onOptionsChanged() {
        if (this.chart) {
            const opts = merge(this.defaults, this.options)
            this.chart.data = opts.data
            this.chart.options = opts.options
            this.chart.update('none')
        }
    }

    mounted() {
        try {
            let opts = merge(this.defaults, this.options)
            this.chart = new BaseChart(this.view, opts)
        } catch (error) {
            console.error('Chart initialization error:', error)
        }
    }

    updateData(i: number, data: any) {
        if (this.chart?.data?.datasets?.[i]) {
            this.chart.data.datasets[i].data = data
            this.chart.update()
        }
    }

    updateLabel(label: any) {
        if (this.chart?.data) {
            this.chart.data.labels = label
            this.chart.update()
        }
    }

    unmounted() {
        if (this.chart) {
            this.chart.destroy()
        }
    }
}

export default toNative(Chart)
</script>
