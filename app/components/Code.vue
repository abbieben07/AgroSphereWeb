<template>
    <label :for="$attrs.id" class="text-start text-muted w-100 mb-2">
        {{ label }}
    </label>
    <div ref="wrapper" class="d-flex items-center justify-content-center gap-1 gap-sm-2 flex-nowrap mb-3">
        <input v-for="(digit, index) in codeDigits" :key="index" type="text" :aria-label="'Digit ' + (index + 1)" inputmode="numeric" pattern="[0-9]*" class="form-control form-control-lg text-center px-0" :id="`num${index + 1}`" :name="`num${index + 1}`" :maxlength="index === 0 ? digits : 1"
            autocomplete="one-time-code" :value="digit" @input="onInput(index, $event)" @keydown="onKeydown(index, $event)" @paste="onPaste(index, $event)" @focus="onFocus($event)" :class="state" />
        <slot />
    </div>
    <slot name="error" />

</template>

<script lang="ts">
import { nextTick } from 'vue'
import { Component, Model, Prop, Ref, Vue, Watch, toNative } from 'vue-facing-decorator'

@Component({
    emits: ['update:modelValue'],
    inheritAttrs: false,
})
class Code extends Vue {
    declare $attrs: {
        id?: string
        class?: string
        [key: string]: unknown
    }

    @Prop({ type: Number, default: 6 })
    readonly digits!: number

    @Model({ type: String, default: '' })
    value!: string

    @Prop({ type: String })
    readonly label!: string

    @Prop({ type: String, default: '' })
    readonly state!: string

    @Ref('wrapper')
    readonly wrapper!: HTMLElement

    codeDigits: string[] = []

    @Watch('digits', { immediate: true })
    onDigitsChanged() {
        this.syncFromModel()
    }

    @Watch('value', { immediate: true })
    onValueChanged() {
        this.syncFromModel()
    }


    syncFromModel() {
        const normalized = (this.value ?? '').toString().replace(/\D/g, '').slice(0, this.digits)
        this.codeDigits = Array.from({ length: this.digits }, (_, index) => normalized[index] ?? '')
    }

    emitValue() {
        this.value = this.codeDigits.join('')
    }

    focusInput(index: number) {
        nextTick(() => {
            const input = this.wrapper?.querySelectorAll('input')[index] as HTMLInputElement | undefined
            input?.focus()
            input?.select()
        })
    }

    applyDigitsFrom(index: number, rawValue: string) {
        const values = rawValue.replace(/\D/g, '')
        if (!values) return

        let currentIndex = index
        for (const char of values) {
            if (currentIndex >= this.digits) break
            this.codeDigits[currentIndex] = char
            currentIndex += 1
        }

        this.emitValue()
        const nextIndex = Math.min(currentIndex, this.digits - 1)
        this.focusInput(nextIndex)
    }

    onInput(index: number, event: Event) {
        const input = event.target as HTMLInputElement
        if (!input.value) {
            this.codeDigits[index] = ''
            this.emitValue()
        } else {
            this.applyDigitsFrom(index, input.value)
            input.value = this.codeDigits[index]
        }
    }

    onPaste(index: number, event: ClipboardEvent) {
        event.preventDefault()
        const text = event.clipboardData?.getData('text') ?? ''
        this.applyDigitsFrom(index, text)
    }

    onKeydown(index: number, event: KeyboardEvent) {
        if (event.metaKey || event.ctrlKey) return
        if (event.key === 'Delete') {
            event.preventDefault()
            this.codeDigits[index] = ''
            this.emitValue()
            return
        }
        const allowKeys = ['Enter', 'Tab', 'Shift', 'Meta', 'Control', 'Alt', 'Home', 'End']

        if (event.key === 'ArrowLeft') {
            event.preventDefault()
            this.focusInput(Math.max(0, index - 1))
            return
        }

        if (event.key === 'ArrowRight') {
            event.preventDefault()
            this.focusInput(Math.min(this.digits - 1, index + 1))
            return
        }

        if (event.key === 'Backspace') {
            event.preventDefault()

            if (this.codeDigits[index]) {
                this.codeDigits[index] = ''
                this.emitValue()
                return
            }

            if (index > 0) {
                this.codeDigits[index - 1] = ''
                this.emitValue()
                this.focusInput(index - 1)
            }
            return
        }

        if (allowKeys.includes(event.key)) return
        if (/^[0-9]$/.test(event.key)) return

        event.preventDefault()
    }

    onFocus(event: FocusEvent) {
        const input = event.target as HTMLInputElement
        input.select()
    }
}

export default toNative(Code)
</script>

<style lang="scss" scoped>
input {
    width: 50px;
    min-width: 0;

    &[type="number"]::-webkit-outer-spin-button,
    &[type="number"]::-webkit-inner-spin-button {
        -webkit-appearance: none;
        margin: 0;
    }

    /* Firefox */
    &[type="number"] {
        appearance: textfield;
        -moz-appearance: textfield;
    }
}
</style>
