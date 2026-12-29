<template>
    <form ref="container" @submit="onSubmit" class="needs-validated" novalidate data-test="form">
        <slot />
        <div ref="placeholder" />
    </form>
</template>

<script lang="ts">
// @ts-nocheck
import { setValidators } from '@/ts/form'
import { useScriptTag } from '@vueuse/core'
import { useForm } from 'vee-validate'
import { nextTick } from 'vue'
import { Component, Prop, Ref, Setup, Vue, Watch, toNative } from 'vue-facing-decorator'

@Component({
    emits: ['submit', 'change', 'submitting'],
})
class Form extends Vue {
    onSubmit!: () => void

    local = false

    invalidFields = new Set<HTMLElement>()

    get is_valid() {
        return this.form?.meta?.value?.valid ?? false
    }

    @Prop({ type: Boolean, default: false })
    readonly saving!: boolean

    @Setup(() => useForm())
    readonly form!: ReturnType<typeof useForm>

    @Setup(() =>
        useScriptTag(
            `https://www.google.com/recaptcha/enterprise.js?render=${import.meta.env.VITE_RECAPTCHA_KEY}`,
            () => {
                // @ts-ignore
                if (typeof grecaptcha === 'undefined') {
                    // @ts-ignore
                    window.grecaptcha = {}
                }
                // @ts-ignore
                grecaptcha.ready = (cb) => {
                    const c = '___grecaptcha_cfg'
                    window[c] = window[c] || {}
                        ; (window[c]['fns'] = window[c]['fns'] || []).push(cb)
                }
            },
            { manual: true },
        ),
    )
    readonly script!: ReturnType<typeof useScriptTag>

    @Ref()
    readonly container!: HTMLFormElement

    @Ref('placeholder')
    readonly placeholder!: HTMLDivElement

    @Watch('form.values', { deep: true })
    onFormChange(value) {
        if (this.local && this.saving) localStorage.setItem(location.pathname, JSON.stringify(value))
    }

    created() {
        if (import.meta.env.VITE_RECAPTCHA === 'true') {
            this.script.load()
        }

        setValidators()

        this.onSubmit = this.form.handleSubmit(
            (payload) => this.onProcessing(payload),
            (result) => this.onError(result),
        )
    }

    reset() {
        this.form.resetForm()
        this.clearInvalidFields()
    }

    setErrors(errors) {
        if (!errors) return
        this.form.setErrors(errors)
        nextTick(() => this.focusFirstInvalidField())
    }

    clearInvalidFields() {
        this.invalidFields.forEach((field) => field.classList.remove('is-invalid'))
        this.invalidFields.clear()
    }

    validate() {
        return this.form.validate()
    }

    submit() {
        this.$parent.loading = true
        this.onSubmit()
    }

    onProcessing(payload) {
        //const payload = this.form.values
        if (import.meta.env.VITE_RECAPTCHA === 'true') {
            //grecaptcha.ready(() => grecaptcha.execute(import.meta.env.VITE_RECAPTCHA_KEY, { action: 'submit' }).then((token) => this.$emit('submit', { ...payload, token, form: this.id })))
            if (typeof grecaptcha?.enterprise?.ready !== 'function') {
                this.$emit('submit', { ...payload, form: this.id, recaptcha: 'fake' })
                return
            }

            grecaptcha.enterprise.ready(() => grecaptcha.enterprise.execute(import.meta.env.VITE_RECAPTCHA_KEY, { action: 'submit' }).then((token) => this.$emit('submit', { ...payload, recaptcha: token, form: this.id })))
        } else {
            this.$emit('submit', { ...payload, form: this.id, recaptcha: 'fake' })
        }
    }

    onError({ errors }) {
        let view = this.$parent

        while (view && typeof view.error_message === 'undefined' && (typeof view.message === 'undefined' || Object.prototype.hasOwnProperty.call(view.$props, 'message'))) {
            view = view.$parent
        }

        if (view && typeof view.error_message !== 'undefined') {
            view.error_message = 'Please review the Errors'
        } else if (view) {
            view.message = 'Please review the Errors'
        }
        nextTick(() => this.focusFirstInvalidField())
    }

    focusFirstInvalidField() {
        const invalidElement = this.container.querySelector<HTMLElement>('[aria-invalid="true"], .is-invalid')

        if (!invalidElement) {
            console.log('No invalid element found')
            return
        }

        const focusableElement = invalidElement.matches('input, select, textarea, button, [tabindex]:not([tabindex="-1"])') ? invalidElement : invalidElement.querySelector<HTMLElement>('input, select, textarea, button, [tabindex]:not([tabindex="-1"])')
        const scrollTarget = invalidElement.closest<HTMLElement>('.form-floating, .field, .select, .password') ?? invalidElement

        scrollTarget.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
        })

        console.log('Scrolling to invalid element:', scrollTarget)
        focusableElement?.focus({ preventScroll: true })
    }

    mounted() {
        // if (this.saving) {
        // 	let values = localStorage.getItem(location.pathname)
        // 	if (!!values) this.form.setValues(JSON.parse(values), false)
        // 	this.local = true
        // }
    }
}

export default toNative(Form)
</script>

<style></style>
