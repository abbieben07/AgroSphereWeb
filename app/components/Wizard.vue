<template>
    <div id="wizard">
        <div class="p-3">
            <nav v-if="!alternate" class="d-flex flex-column flex-md-row items-center justify-content-between gap-2">
                <a v-for="i in step_indexes" :key="i" :id="'wizard-step-' + i" href="#" class="btn btn-lg btn-alt-secondary bg-transparent w-100 text-start fs-sm d-flex align-items-center justify-content-between gap-2 wizard-step-link" @click.prevent="onStep(i)">
                    <div class="flex-shrink-1 d-inline-block wizard-step-copy">
                        <div :class="{ 'text-primary': i === current_step }">Step {{ i }}</div>
                        <div class="fw-normal">
                            <span class="wizard-step-title">{{ titleAt(i) }}</span>
                        </div>
                    </div>
                    <div :class="{ 'opacity-25': i >= current_step, 'text-primary': i < current_step }" class="flex-shrink-0">
                        <i class="fa fa-fw fa-check"></i>
                    </div>
                </a>
            </nav>
            <nav v-else class="d-flex flex-column flex-md-row items-center justify-content-between gap-2">
                <a v-for="i in step_indexes" :key="i" href="javascript:void(0)" class="btn btn-lg btn-alt-secondary bg-transparent w-100 text-start fs-sm d-flex align-items-center justify-content-between gap-3" @click.prevent="onStep(i)">
                    <div class="flex-grow-0 rounded-circle text-white d-flex align-items-center justify-content-center" style="width: 36px; height: 36px; aspect-ratio: 1"
                        :class="{ 'bg-primary': i < current_step, 'border border-3 border-primary text-primary': i >= current_step }">
                        {{ current_step <= i ? i : '' }}
                        <i v-show="current_step > i" class="fa fa-fw fa-check"></i>
                    </div>
                    <div class="flex-grow-1">
                        <div :class="{ 'text-primary': i === current_step }">Registration</div>
                        <div class="fw-normal">Email and password</div>
                    </div>
                </a>
            </nav>
            <div class="wrapper mt-3" ref="content">
                <slot />
            </div>
        </div>
    </div>
</template>

<script lang="ts">
import { Component, Emit, Prop, Provide, Ref, toNative, Vue, Watch } from 'vue-facing-decorator'
import type { StepButton } from '../utils/Step'

type StepNode = {
    props?: {
        title?: unknown
    }
}

@Component({})
class Wizard extends Vue {
    @Prop({ type: Boolean, default: false })
    readonly alternate!: boolean

    @Prop({ type: Boolean, default: false })
    readonly loading!: boolean

    @Prop({ type: Boolean, default: false })
    readonly done!: boolean

    @Prop({ type: Object, default: () => ({}) })
    readonly labels!: StepButton

    get slots(): StepNode[] {
        const slotRenderer = this.$slots?.default
        const rendered = typeof slotRenderer === 'function' ? slotRenderer() : []
        return Array.isArray(rendered) ? rendered as StepNode[] : []
    }

    get step_nodes(): StepNode[] {
        return this.slots.filter((node) => node?.props && 'title' in node.props)
    }

    @Provide
    get steps(): number {
        return this.step_nodes.length > 0 ? this.step_nodes.length : 1
    }

    get step_indexes(): number[] {
        return Array.from({ length: this.steps }, (_, index) => index + 1)
    }

    get titles(): string[] {
        return this.step_nodes.map((slot) => (typeof slot.props?.title === 'string' ? slot.props.title : ''))
    }

    @Provide
    current_step = 1

    @Provide
    form_data: Record<string, unknown> = {}

    @Provide
    get wizard_labels(): StepButton {
        return this.labels
    }

    // Allow dynamic title overrides without mutating computed getter
    titleOverrides: Record<number, string> = {}

    @Ref('content')
    readonly content!: HTMLDivElement

    @Provide
    onBack(): void {
        this.current_step = Math.max(1, this.current_step - 1)
    }

    @Provide
    onNext(payload: Record<string, unknown>): void {
        this.form_data = payload
        this.current_step = Math.min(this.steps, this.current_step + 1)
    }

    @Provide
    get get_loading() {
        return this.loading
    }

    @Provide
    get get_done() {
        return this.done
    }

    @Provide
    setTitle(title: string, index: number): void {
        if (Number.isInteger(index) && index >= 0) {
            this.titleOverrides[index] = title
        }
    }

    titleAt(stepNumber: number): string {
        const index = stepNumber - 1
        return this.titleOverrides[index] ?? this.titles[index] ?? ''
    }

    @Provide
    @Emit('submit')
    onSubmit(payload: Record<string, unknown>) {
        return payload
    }

    onStep(step: number): void {
        if (this.current_step > step) {
            this.current_step = step
        }
    }

    @Watch('steps')
    onStepsChanged(): void {
        this.current_step = Math.min(Math.max(1, this.current_step), this.steps)
    }
}

export default toNative(Wizard)
</script>
<style>
.wrapper {
    position: relative;
    display: grid;
    transition: height 0.5s ease-in-out;
    background: none !important;
}

.wizard-step-link {
    min-width: 0;
}

.wizard-step-copy {
    min-width: 0;
    overflow: hidden;
}

.wizard-step-title {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
</style>
