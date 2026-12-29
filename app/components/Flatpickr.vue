<template>
    <div class="form-floating date">
        <input ref="view" v-model="value" :type="type" :placeholder="placeholder" v-bind="$attrs" class="form-control" :class="state" readonly autocomplete="off" @click="showPicker" />
        <label :for="$attrs.id">{{ label }}</label>
        <slot name="error" />
    </div>
</template>
<script lang="ts">
import flatpickr from "flatpickr"
import { merge } from "lodash"
import { DateTime } from "luxon"
import { Component, Model, Prop, Ref, Vue, toNative } from "vue-facing-decorator"
import { quarterPickerPlugin } from '../utils/Flatpickr'

@Component({
    inheritAttrs: false,
    emits: ['update:model-value'],
})
class Flatpickr extends Vue {
    picker!: flatpickr.Instance

    declare $attrs: {
        id?: string
    }

    @Model({ type: String })
    value!: string

    @Prop({ type: Object, default: () => [] })
    readonly errors!: []

    @Prop({ type: String })
    readonly label!: string

    @Prop({ type: String, default: "" })
    readonly placeholder!: string

    @Prop({ type: String, default: "text" })
    readonly type!: string

    @Ref("view")
    readonly view!: HTMLInputElement

    @Prop({ type: Object, default: () => ({}) })
    readonly options!: object

    @Prop({ type: String, default: "" })
    readonly state!: string

    showPicker(): void {
        //if (!this.isShown) {
        this.picker.open()
        //}
    }

    get defaults(): flatpickr.Options.Options {
        return {
            allowInput: false,
            plugins: [
                quarterPickerPlugin()
            ],
            onChange: ([date]) => {
                if (!date) {
                    this.value = ""
                    return
                }

                //console.log('onValueChange', date)
                this.value = DateTime.fromJSDate(date).toFormat("yyyy-Qq")
            },
        }
    }

    get formattedValue(): Date | null {
        if (!this.value) {
            return null
        }

        // Parse "2026-Q1" format and convert to first day of that quarter
        const match = this.value.match(/(\d{4})-Q(\d)/)
        if (!match) {
            return null
        }

        const year = parseInt(match[1])
        const quarter = parseInt(match[2])
        const month = (quarter - 1) * 3 // Q1=0, Q2=3, Q3=6, Q4=9

        return new Date(year, month, 1)
    }

    mounted(): void {
        const opts = merge(this.options, this.defaults)
        this.picker = flatpickr(this.view, opts)

        if (this.formattedValue) {
            this.picker.setDate(this.formattedValue, true)
            this.picker.input.value = this.value
        }
    }

    updated(): void {
        // Sync external value changes to the picker
        const currentDate = this.picker.selectedDates[0]
        const newDate = this.formattedValue

        // Only update if the dates differ (prevents circular updates)
        if (currentDate?.getTime() !== newDate?.getTime()) {
            if (newDate) {
                this.picker.setDate(newDate, false)
            } else if (currentDate) {
                this.picker.clear()
            }
        }
    }

    unmounted(): void {
        this.picker.destroy()
    }
}

export default toNative(Flatpickr)
</script>
<style lang="scss">
@import "@/scss/app";
@import "flatpickr/dist/flatpickr";

.flatpickr-quarters {
    padding: 10px;
    text-align: center;
}

.flatpickr-quarter-year {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;

    button {
        width: 50px !important;
        height: 50px !important;
        border: 1px solid var(--bs-border-color);
        background: var(--bs-body-bg);
        border-radius: var(--bs-border-radius);
        cursor: pointer;
        color: var(--bs-body-color);

        &:hover {
            background: var(--bs-secondary-bg);
        }
    }
}

.flatpickr-quarter-grid {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.quarter-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    padding: 8px;
    border: 2px solid var(--bs-border-color);
    border-radius: var(--bs-border-radius);
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
        background: rgba(var(--bs-primary-rgb), 0.1);
        border-color: var(--bs-primary);
    }

    &.selected {
        background: var(--bs-primary);
        border-color: var(--bs-primary);

        .month-btn {
            color: var(--bs-white);
        }
    }

    &.disabled {
        background: var(--bs-secondary-bg);
        border-color: var(--bs-border-color);
        color: var(--bs-secondary-color);
        cursor: not-allowed;

        &:hover {
            background: var(--bs-secondary-bg);
            border-color: var(--bs-border-color);
        }

        .month-btn {
            color: var(--bs-secondary-color);
            opacity: 1;
        }
    }
}

.month-btn {
    padding: 10px;
    border: none;
    background: transparent;
    border-radius: var(--bs-border-radius-sm);
    cursor: pointer;
    pointer-events: none;
    font-weight: 500;
    color: inherit;
}

// Dark mode support
html.dark {
    input.form-control[readonly] {
        color: darken($body-bg-dark, 10%);
        background-color: darken($primary-darker, 4.5%);
        border-color: lighten($primary-darker, 8%);

        &:focus {
            color: $white;
            background-color: darken($primary-darker, 4.5%);
            border-color: $primary;
        }
    }

    .flatpickr-calendar {
        box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
    }

    .flatpickr-quarters {
        background: darken($primary-darker, 4.5%);
        color: darken($body-bg-dark, 10%);
    }

    .flatpickr-quarter-year {
        button {
            border-color: lighten($primary-darker, 8%);
            background: darken($primary-darker, 4.5%);
            color: darken($body-bg-dark, 10%);

            &:hover {
                background: lighten($primary-darker, 2%);
            }
        }
    }

    .quarter-row {
        border-color: lighten($primary-darker, 8%);
        background: transparent;
        color: darken($body-bg-dark, 10%);

        &:hover {
            background: rgba($primary, 0.1);
            border-color: $primary;
        }

        &.selected {
            background: $primary;
            border-color: $primary;

            .month-btn {
                color: $white;
            }
        }

        &.disabled {
            background: lighten($primary-darker, 2%);
            border-color: lighten($primary-darker, 8%);
            color: lighten($primary-darker, 30%);
            cursor: not-allowed;

            &:hover {
                background: lighten($primary-darker, 2%);
                border-color: lighten($primary-darker, 8%);
            }

            .month-btn {
                color: lighten($primary-darker, 30%);
                opacity: 1;
            }
        }
    }

    .month-btn {
        color: darken($body-bg-dark, 10%);
    }
}
</style>
