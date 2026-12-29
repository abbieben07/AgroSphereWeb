<template>
    <div class="form-floating select" :class="{ 'select--floating': hasSelectedValue || isFocused }">
        <select ref="view" v-bind="$attrs" v-model="value" class="form-select form-select-lg w-100 d-none" :class="state">
            <slot />
        </select>
        <label v-if="label" :for="$attrs.id">{{ label }}</label>
        <slot name="error" />
    </div>
</template>

<script lang="ts">
import { usePage } from '@inertiajs/vue3'
import $ from 'jquery'
import 'jquery-migrate'
import { cloneDeep, isEqual, merge } from 'lodash'
//import "select2"
import Select2, * as select2 from 'select2'
import { Component, Emit, Model, Prop, Ref, Vue, toNative } from 'vue-facing-decorator'

@Component({
    emits: ['update:modelValue'],
    inheritAttrs: false,
})
class Select extends Vue {

    select2!: any

    declare $attrs: {
        id?: string
        disabled?: any
        multiple?: any
    }

    @Model({ type: [String, Number, Array, Object] })
    value!: string | string[] | number

    @Ref('view')
    readonly view!: HTMLSelectElement

    @Prop({ type: Object })
    readonly options!: select2.Options

    @Prop({ type: String })
    readonly label!: string

    @Prop({ type: Object, default: () => [] })
    readonly errors!: []

    @Prop({ type: String, default: '' })
    readonly state!: string

    previousOptions: select2.Options | null = null
    previousValue: string | string[] | number | null = null
    suppressNextValueSync = false
    isFocused = false

    get hasSelectedValue(): boolean {
        if (Array.isArray(this.value)) return this.value.length > 0

        return this.value !== null && this.value !== undefined && this.value !== ''
    }

    @Emit('update:modelValue')
    modelValueSelected(value: string | string[] | number) {
        return value
    }

    @Emit('data')
    onSelectedData() {
        return this.view.multiple ? this.select2.select2('data') : this.select2.select2('data')[0]
    }

    onSelectedChange(value: number | string | string[], oldValue?: number | string | string[]) {
        if (!this.select2) return
        if (isEqual(value, oldValue)) return

        if (value instanceof Array) {
            this.select2.val([...value])
        } else {
            this.select2.val(value)
        }

        this.select2.trigger('change.select2')
    }

    get defaults(): select2.Options {
        return {
            //@ts-ignore
            ajax: {
                method: 'GET',
                data: ({ term, page }) => {
                    return {
                        search: term,
                        page: page || 1,
                        number: 10,
                        offset: ((page || 1) - 1) * 10,
                    }
                },
                delay: 250,
                cache: !import.meta.env.VITE_APP_DEBUG, //true,
                headers: {
                    //@ts-ignore
                    'X-CSRF-TOKEN': usePage().props.csrf_token,
                    XDEBUG_SESSION: 'vsc',
                },
                processResults: (data) => ({
                    results: data.results.map(({ id, text, ...rest }) => ({
                        id,
                        text,
                        _resultId: `result-${id}`,
                        ...rest,
                    })),
                    pagination: data.pagination || {},
                }),
            },
            allowClear: true,
            debug: import.meta.env.VITE_APP_DEBUG,
            theme: 'bootstrap-5',
            placeholder: '',
            minimumResultsForSearch: !this.options.ajax ? Infinity : 5,
            //@ts-ignore
            templateResult: ({ text, id, title }) => $(`<span>${title ?? text}</span>`),
            //@ts-ignore
            templateSelection: ({ text, id, title }) => $(`<span>${title ?? text}</span>`),
        }
    }

    mounted() {
        $(() => this.createSelect2())
    }

    createSelect2() {
        //@ts-ignore
        Select2()

        let opts: select2.Options = merge(this.defaults, this.options)
        if (opts.ajax === null) {
            delete opts.templateSelection
            delete opts.templateResult
        }

        this.select2 = $(this.view).select2(opts)
        this.initialize(opts)

        if (this.value)
            this.select2.val(this.value)

        this.select2.on('change.select2', () => {
            const selected = this.select2.val()
            if (!isEqual(this.value, selected)) {
                this.suppressNextValueSync = true
                this.value = selected
            }
        })

        this.select2.on('select2:open', () => {
            this.isFocused = true
        })

        this.select2.on('select2:close', () => {
            this.isFocused = false
        })

        $('.select2-selection').addClass('d-flex flex-column justify-content-center')
        this.previousOptions = cloneDeep(this.options)
        this.previousValue = cloneDeep(this.value)
    }

    refreshSelect2() {
        if (this.select2) {
            this.select2.select2('destroy')
        }

        this.createSelect2()
    }

    updated() {
        if (!this.select2) return

        const optionsChanged = !isEqual(this.options, this.previousOptions)
        const valueChanged = !isEqual(this.value, this.previousValue)

        if (optionsChanged) {
            this.refreshSelect2()
            return
        }

        if (valueChanged) {
            if (this.suppressNextValueSync) {
                this.suppressNextValueSync = false
                this.previousValue = cloneDeep(this.value)
                return
            }

            //@ts-ignore
            this.onSelectedChange(this.value, this.previousValue)
            this.previousValue = cloneDeep(this.value)
        }
    }

    unmounted() {
        if (this.select2) {
            this.select2.select2('destroy')
        }
    }

    initialize(opts) {
        //console.log(this.value, opts.ajax)
        if (this.value && opts.ajax != null) {
            if (this.value instanceof Array) {
                for (let value of this.value) {
                    this.createOption(value, value)
                }
                this.select2.val([...this.value])
            } else {
                this.createOption(this.value, this.value)
                this.select2.val(this.value)
            }
        }
    }

    createOption(text, id) {
        let option = new Option(text, id, false, true)
        this.select2.append(option)
    }
}

export interface SelectData {
    name: string
    value: string
}

export default toNative(Select)
</script>

<style lang="scss">
@import '@/scss/variables';
@import '@/theme/scss/main';
@import 'select2/src/scss/core';
@import 'select2-bootstrap-5-theme/src/include-all';
@import '@/theme/scss/vendor/select2';

.select2 {
    width: 100% !important;
}

.select2-selection {
    min-height: 56px !important;
}

.select2-selection__placeholder {
    color: grey !important;
}

.form-floating.select {
    > .select2-container {
        width: 100% !important;
    }

    > .select2-container .select2-selection {
        min-height: 56px;
        padding: 1.35rem 0.75rem 0.35rem;
    }

    > .select2-container + label {
        z-index: 2;
        pointer-events: none;
        white-space: nowrap;
        transition: transform 0.1s ease-in-out, font-size 0.1s ease-in-out;
    }

    &:not(.select--floating) > .select2-container + label {
        top: 50%;
        padding-top: 0;
        padding-bottom: 0;
        transform: translateY(-50%);
        font-size: 1rem;
    }

    &.select--floating > .select2-container + label {
        transform: scale(0.85) translateY(-0.5rem) translateX(0.15rem);
    }
}

// Light mode styles
.select2-container--bootstrap-5 {
    .select2-dropdown {
        background-color: var(--bs-body-bg);
        border-color: var(--bs-border-color);
        color: var(--bs-body-color);
    }

    .select2-results__option {
        color: var(--bs-body-color);

        &--highlighted {
            background-color: var(--bs-primary);
            color: var(--bs-white);
        }

        &[aria-selected="true"] {
            background-color: rgba(var(--bs-primary-rgb), 0.1);
            color: var(--bs-body-color);
        }
    }

    .select2-search--dropdown .select2-search__field {
        background-color: var(--bs-body-bg);
        border-color: var(--bs-border-color);
        color: var(--bs-body-color);

        &:focus {
            border-color: var(--bs-primary);
            outline: 0;
            box-shadow: 0 0 0 0.25rem rgba(var(--bs-primary-rgb), 0.25);
        }
    }

    .select2-selection {
        background-color: var(--bs-body-bg);
        border-color: var(--bs-border-color);
        color: var(--bs-body-color);

        &:focus {
            border-color: var(--bs-primary);
            outline: 0;
            box-shadow: 0 0 0 0.25rem rgba(var(--bs-primary-rgb), 0.25);
        }
    }

    .select2-selection__choice__display {
        color: var(--bs-white) !important;
    }

    .select2-selection__choice {
        background-color: var(--bs-primary);
        border-color: var(--bs-primary);
        color: var(--bs-white);
    }

    .select2-selection__choice__remove {
        color: var(--bs-white) !important;

        &:hover {
            color: var(--bs-danger);
        }
    }
}

// Dark mode support
html.dark {
    .select2-container--bootstrap-5 {
        .select2-dropdown {
            background-color: darken($primary-darker, 4.5%);
            border-color: lighten($primary-darker, 8%);
            color: darken($body-bg-dark, 10%);
        }

        .select2-selection__placeholder {
            color: lighten($body-bg-dark, 10%) !important;
        }

        .select2-results__option {
            color: darken($body-bg-dark, 10%);
            background-color: transparent;

            &--highlighted {
                background-color: $primary;
                color: $white;
            }

            &[aria-selected="true"] {
                background-color: rgba($primary, 0.15);
                color: darken($body-bg-dark, 10%);
            }
        }

        .select2-search--dropdown .select2-search__field {
            background-color: darken($primary-darker, 4.5%);
            border-color: lighten($primary-darker, 8%);
            color: darken($body-bg-dark, 10%);

            &::placeholder {
                color: darken($body-bg-dark, 30%);
            }

            &:focus {
                border-color: $primary;
                box-shadow: 0 0 0 0.25rem rgba($primary, 0.25);
            }
        }

        .select2-selection {
            background-color: darken($primary-darker, 4.5%);
            border-color: lighten($primary-darker, 8%);
            color: darken($body-bg-dark, 10%);

            &.select2-selection--multiple {
                .select2-selection__choice {
                    background-color: $primary;
                    border-color: $primary;
                    color: $white;

                    .select2-selection__choice__remove {
                        color: $white;

                        &:hover {
                            color: $danger;
                        }
                    }
                }
            }

            &:focus {
                border-color: $primary;
                box-shadow: 0 0 0 0.25rem rgba($primary, 0.25);
            }
        }

        .select2-selection__rendered {
            color: darken($body-bg-dark, 10%);
        }
    }
}
</style>
