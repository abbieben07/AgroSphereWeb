<template>
    <div class="form-floating date">
        <input ref="view" v-model="value" :type="type" :placeholder="placeholder" v-bind="$attrs" class="form-control" :class="state" autocomplete="off" @click="showPicker" />
        <label :for="$attrs.id">{{ label }}</label>
        <slot name="error" />
    </div>
</template>
<script lang="ts">
import { Datepicker } from 'vanillajs-datepicker'
import { Component, Model, Prop, Ref, Vue, toNative } from 'vue-facing-decorator'

@Component({
    inheritAttrs: false,
})
class Date extends Vue {
    datepicker!: Datepicker
    isShown = false
    declare $attrs: {
        id?: string
    }

    @Model({ type: [String, Number] })
    value!: string | number

    @Prop({ type: Object, default: () => [] })
    readonly errors!: []

    @Prop({ type: String })
    readonly label!: string

    @Prop({ type: String, default: '' })
    readonly placeholder!: string

    @Prop({ type: String, default: 'text' })
    readonly type!: string

    @Ref('view')
    readonly view!: HTMLInputElement

    @Prop({ type: Object, default: () => { } })
    readonly options!: object

    @Prop({ type: String, default: '' })
    readonly state!: string

    showPicker() {
        if (!this.isShown) this.datepicker.show()
    }

    get opts() {
        return {
            format: 'dd-mm-yyyy',
            autohide: true,
            nextArrow: '<i class="fa-solid fa-chevron-right"></i>',
            prevArrow: '<i class="fa-solid fa-chevron-left"></i>',
            ...this.options
        }
    }

    get date() {
        return Datepicker.parseDate(this.value, this.opts.format) || null
    }

    onDateChanged(date) {
        this.value = Datepicker.formatDate(date, this.opts.format)
    }

    mounted() {
        this.datepicker = new Datepicker(this.view, this.opts)
        this.datepicker.setDate(this.date)
        // @ts-ignore
        this.view.addEventListener('changeDate', ({ detail }) => this.onDateChanged(detail.date))
    }

    updated() {
        this.datepicker.setDate(this.date)
        this.datepicker.setOptions(this.options)
    }

    unmounted() {
        this.datepicker.destroy()
    }
}

export default toNative(Date)
</script>
<style lang="scss">
@import '@/scss/app';
@import 'vanillajs-datepicker/sass/datepicker-bs5';

input[readonly] {
    background-color: white !important;
}

.button {
    @extend .btn;
}
</style>
