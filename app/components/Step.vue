<template>
    <Transition name="fade" mode="out-in">
        <section v-show="active" :id="'wizard-step-content-' + step" class="step" :class="`z-${step}`">
            <Alert ref="alert" class="alert-danger">{{ message }}</Alert>
            <Form ref="form" @submit="onLast">
                <hr class="mb-5" />
                <slot />
                <hr class="mt-5" />
                <div class="d-flex p-2 step-footer" :class="align">
                    <button v-if="can_back" type="button" :disabled="loading" class="btn btn-lg btn-outline-primary" @click="back">{{ labels?.back ?? 'Back' }}</button>
                    <Button v-if="can_next" :id="'wizard-step-next-' + step" :loading :action="next_label" class="btn btn-lg btn-primary" />
                    <Button v-if="can_last" :id="'wizard-step-submit-' + step" :loading :action="last_label" :done class="btn btn-lg btn-success" />
                </div>
            </Form>
        </section>
    </Transition>
</template>

<script lang="ts">
import Alert from '@/vue/components/Alert.vue'
import { ButtonLabel } from '@/vue/utils/Button'
import { Component, Inject, Prop, Ref, toNative, Vue, Watch } from 'vue-facing-decorator'
import type { StepButton } from '../utils/Step'
import Button from './Button.vue'
import Form from './Form.vue'

@Component({
    emits: ['next'],
    components: {
        Alert,
        Form,
        Button,
    },
})
class Step extends Vue {
    message = ''

    @Ref('alert')
    readonly alert!: InstanceType<typeof Alert>

    @Watch('message')
    onMessageChanged(value: string) {
        if (value?.length > 0) {
            this.alert?.show()
        } else {
            this.alert?.hide()
        }
    }


    get step(): number {
        const vnodeKey = (this as any).$?.vnode?.key ?? (this as any).$vnode?.key
        if (vnodeKey !== undefined && vnodeKey !== null) {
            const n = Number(vnodeKey)
            return Number.isNaN(n) ? 1 : n + 1
        }
        return 1
    }

    @Inject
    readonly steps!: number

    @Inject
    readonly current_step!: number

    @Inject
    readonly onNext!: (payload: Record<string, unknown>) => void

    @Inject
    readonly onBack!: () => void

    @Inject
    readonly onSubmit!: (payload: Record<string, unknown>) => void

    @Inject({ from: 'wizard_labels' })
    readonly labels!: StepButton

    @Inject
    readonly form_data!: Record<string, unknown>

    @Inject({ from: 'get_loading' })
    readonly loading!: boolean

    @Inject({ from: 'get_done' })
    readonly done!: boolean

    @Ref('form')
    readonly form!: InstanceType<typeof Form>

    @Prop({ type: String, default: '' })
    readonly title!: string

    get can_back() {
        return this.current_step > 1
    }

    get can_next() {
        return this.current_step < this.steps && !this.can_last
    }

    get can_last() {
        return this.current_step === this.steps
    }

    get active() {
        return this.step === this.current_step
    }

    get align() {
        return this.can_back ? 'justify-content-between' : 'justify-content-end'
    }

    get next_label(): ButtonLabel {
        return {
            normal: this.labels?.next ?? 'Next',
        }
    }

    get last_label(): ButtonLabel {
        return {
            normal: this.labels?.last ?? 'Finish',
            loading: this.labels?.submitting ?? 'Submitting',
            done: this.labels?.done ?? 'Done',
        }
    }

    back(): void {
        this.onBack()
    }

    get merged_payload(): Record<string, unknown> {
        return {
            ...this.form_data,
        }
    }

    onLast(payload: Record<string, unknown>): void {
        this.message = ''
        const data = {
            ...this.merged_payload,
            ...payload,
        }

        if (!this.can_last) {
            this.onNext(data)
        } else {
            this.onSubmit(data)
        }
    }

    setErrors(errors: Record<string, string>): void {
        this.form.setErrors(errors)
    }
}

export default toNative(Step)
</script>

<style lang="scss">
@use 'sass:math';

.step {
    grid-area: 1 / 1 / 2 / 2;
}

// Max z-index you want to generate
$max-z: 100;

// Loop from 1 to ($max-z / 10)
@for $i from 1 through math.div($max-z, 10) {
    .z-#{$i * 10} {
        z-index: $i * 10;
    }
}

.fade-leave-active {
    transition: none;
}

.fade-enter-active {
    transition: opacity 0.5s ease;
}

.fade-enter-from {
    opacity: 0;
}

.fade-enter-to,
.fade-leave-from,
.fade-leave-to {
    opacity: 1;
}
</style>
