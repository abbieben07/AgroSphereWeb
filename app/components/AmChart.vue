<template>
    <div style="height: 400px">
        <div class="am-chart w-100 h-100" ref="view" />
    </div>
</template>

<script lang="ts">
import variables from '@/scss/variables.module.scss'
import * as am5 from '@amcharts/amcharts5'
import * as am5percent from '@amcharts/amcharts5/percent'
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated'
import am5themes_Material from '@amcharts/amcharts5/themes/Material'
import am5themes_Responsive from '@amcharts/amcharts5/themes/Responsive'
import * as am5xy from '@amcharts/amcharts5/xy'
import { Component, Prop, Ref, toNative, Vue, Watch } from 'vue-facing-decorator'

@Component({})
class AmChart extends Vue {
    @Prop({ type: String, default: 'pie' })
    readonly type!: 'pie' | 'bar' | 'line'

    @Prop({ type: Array, default: () => [] })
    readonly options!: Record<string, unknown>[]

    private chart!: am5.Root

    private applyMetricNumberFormatting(root: am5.Root): void {
        root.numberFormatter.set('bigNumberPrefixes', [
            { number: 1e3, suffix: ' kt' },
            { number: 1e6, suffix: ' Mt' },
            { number: 1e9, suffix: ' Gt' },
            { number: 1e12, suffix: ' Tt' },
            { number: 1e15, suffix: ' Pt' },
            { number: 1e18, suffix: ' Et' },
        ])
    }

    private toAmColor(hex: unknown): am5.Color | undefined {
        if (typeof hex !== 'string') {
            return undefined
        }

        const sanitizedHex = hex.replace('#', '')
        const parsed = Number.parseInt(sanitizedHex, 16)

        if (Number.isNaN(parsed)) {
            return undefined
        }

        return am5.color(parsed)
    }

    @Watch('options')
    onOptionsChanged() {
        this.drawChart()
    }

    @Ref('view')
    readonly view!: HTMLDivElement

    mounted() {
        this.drawChart()
        window.addEventListener('resize', () => this.drawChart())
    }

    updated() {
        this.drawChart()
    }

    unmounted() {
        if (this.chart) {
            this.chart.dispose()
        }
        //window.removeEventListener('resize', () => this.drawChart())
    }

    drawChart() {
        if (!this.view) {
            console.error('AmChart: view element not found')
            return
        }

        if (this.chart) {
            this.chart.dispose()
        }

        try {
            const root = am5.Root.new(this.view)
            root.setThemes([am5themes_Animated.new(root), am5themes_Responsive.new(root), am5themes_Material.new(root)])

            switch (this.type) {
                case 'pie':
                    this.drawPieChart(root)
                    break
                case 'bar':
                    this.drawBarChart(root)
                    break
                case 'line':
                    this.drawLineChart(root)
                    break
            }
            this.chart = root
        } catch (error) {
            console.error('AmChart render error:', error)
        }
    }

    drawPieChart(root: am5.Root) {
        if (!this.options || this.options.length === 0) {
            return
        }

        const chart = root.container.children.push(
            am5percent.PieChart.new(root, {
                layout: root.verticalLayout,
                height: am5.percent(70),
                width: am5.percent(70),
                x: am5.percent(15),
                y: am5.percent(15),
            }),
        )

        chart.set(
            'colors',
            am5.ColorSet.new(root, {
                colors: [
                    am5.color(0x2f7a3b), // primary
                    am5.color(0x0396c9), // info
                    am5.color(0x4caf50), // success
                    am5.color(0xffb300), // warning
                    am5.color(0xd32f2f), // danger
                    am5.color(0x8d6e63), // earth
                    am5.color(0x26c6da), // cyan
                ],
            }),
        )

        const series = chart.series.push(
            am5percent.PieSeries.new(root, {
                name: 'Series',
                valueField: 'value',
                categoryField: 'label',
            }),
        )
        series.data.setAll(this.options)
        series.appear(1000, 100)
        chart.appear(1000, 100)
    }

    drawBarChart(root: am5.Root) {
        if (!this.options || this.options.length === 0) {
            return
        }

        const dataItem = this.options[0]
        const seriesFields = Object.keys(dataItem ?? {}).filter((key) => key !== 'label')

        if (seriesFields.length === 0) {
            return
        }

        const chart = root.container.children.push(
            am5xy.XYChart.new(root, {
                panX: true,
                panY: true,
                wheelX: 'panX',
                wheelY: 'zoomX',
                pinchZoomX: true,
            }),
        )

        const cursor = chart.set('cursor', am5xy.XYCursor.new(root, {}))
        cursor.lineY.set('visible', false)

        const xRenderer = am5xy.AxisRendererX.new(root, { minGridDistance: 30 })
        xRenderer.grid.template.setAll({
            visible: false,
            forceHidden: true,
        })
        xRenderer.labels.template.setAll({
            rotation: -90,
            centerY: am5.p50,
            centerX: am5.p100,
            paddingRight: 15,
        })

        const xAxis = chart.xAxes.push(
            am5xy.CategoryAxis.new(root, {
                maxDeviation: 0.3,
                categoryField: 'label',
                renderer: xRenderer,
                tooltip: am5.Tooltip.new(root, {}),
            }),
        )

        const yRenderer = am5xy.AxisRendererY.new(root, {})
        yRenderer.grid.template.setAll({
            visible: false,
            forceHidden: true,
        })

        const yAxis = chart.yAxes.push(
            am5xy.ValueAxis.new(root, {
                maxDeviation: 0.3,
                renderer: yRenderer,
            }),
        )

        xAxis.data.setAll(this.options)

        seriesFields.forEach((field, index) => {
            const label = field.replace(/([A-Z])/g, ' $1').replace(/^./, (char) => char.toUpperCase())
            const normalizedField = field.toLowerCase()
            const primaryColor = this.toAmColor(variables.primary)
            const secondaryColor = this.toAmColor(variables.secondary)
            const seriesColor = normalizedField === 'scope1' || index === 0
                ? primaryColor
                : normalizedField === 'scope2' || index === 1
                    ? secondaryColor
                    : chart.get('colors')?.getIndex(index)

            const series = chart.series.push(
                am5xy.ColumnSeries.new(root, {
                    name: label,
                    xAxis: xAxis,
                    yAxis: yAxis,
                    valueYField: field,
                    stacked: false,
                    sequencedInterpolation: true,
                    categoryXField: 'label',
                    tooltip: am5.Tooltip.new(root, {
                        labelText: `${label}: {valueY}`,
                    }),
                }),
            )

            series.columns.template.setAll({
                cornerRadiusTL: 5,
                cornerRadiusTR: 5,
                fill: seriesColor,
                stroke: seriesColor,
            })

            series.data.setAll(this.options)
            series.appear(1000)
        })

        const legend = chart.children.push(
            am5.Legend.new(root, {
                centerX: am5.p50,
                x: am5.p50,
                marginTop: 10,
            }),
        )
        legend.data.setAll(chart.series.values)

        chart.appear(1000, 100)
    }

    drawLineChart(root: am5.Root) {
        if (!this.options || this.options.length === 0) {
            return
        }

        this.applyMetricNumberFormatting(root)

        const dataItem = this.options[0]
        const seriesFields = Object.keys(dataItem ?? {}).filter((key) => key !== 'label')

        if (seriesFields.length === 0) {
            return
        }

        const chart = root.container.children.push(
            am5xy.XYChart.new(root, {
                panX: true,
                panY: true,
                wheelX: 'panX',
                wheelY: 'zoomX',
                pinchZoomX: true,
            }),
        )

        const cursor = chart.set('cursor', am5xy.XYCursor.new(root, {}))
        cursor.set('behavior', 'zoomX')

        const xRenderer = am5xy.AxisRendererX.new(root, { minGridDistance: 30 })
        xRenderer.labels.template.setAll({
            rotation: 0,
            centerY: am5.p50,
            centerX: am5.p100,
            paddingRight: 15,
        })

        const xAxis = chart.xAxes.push(
            am5xy.CategoryAxis.new(root, {
                maxDeviation: 0.3,
                categoryField: 'label',
                renderer: xRenderer,
                tooltip: am5.Tooltip.new(root, {}),
            }),
        )

        const yAxis = chart.yAxes.push(
            am5xy.ValueAxis.new(root, {
                maxDeviation: 0.3,
                numberFormat: '#.##a',
                renderer: am5xy.AxisRendererY.new(root, {}),
            }),
        )

        seriesFields.forEach((field, index) => {
            const label = field.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').replace(/^./, (char) => char.toUpperCase())

            const series = chart.series.push(
                am5xy.LineSeries.new(root, {
                    name: label,
                    xAxis: xAxis,
                    yAxis: yAxis,
                    valueYField: field,
                    categoryXField: 'label',
                    tooltip: am5.Tooltip.new(root, {
                        labelText: `${label}: {valueY.formatNumber('#.##a')}`,
                    }),
                }),
            )

            series.strokes.template.setAll({ strokeWidth: 2 })
            series.strokes.template.adapters.add('stroke', () => {
                if (index === 0) {
                    return this.toAmColor(variables.primary) ?? chart.get('colors')?.getIndex(index)
                }

                if (index === 1) {
                    return this.toAmColor(variables.secondary) ?? chart.get('colors')?.getIndex(index)
                }

                return chart.get('colors')?.getIndex(index)
            })
            series.data.setAll(this.options)
            series.appear(1000, 100)
        })

        xAxis.data.setAll(this.options)
        chart.appear(1000, 100)
    }
}

export default toNative(AmChart)
</script>
