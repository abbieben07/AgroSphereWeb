<template>
    <div class="accordion-item">
        <h2 class="accordion-header">
            <button class="accordion-button" :class="{ collapsed: !opened }" type="button" :aria-expanded="opened" :aria-controls="id" @click="onToggle">
                <slot name="title" />
            </button>
        </h2>

        <div :id="id" ref="collapseElement" class="accordion-collapse collapse">
            <div class="accordion-body">
                <slot />
            </div>
        </div>
    </div>
</template>

<script lang="ts">
import { Collapse } from 'bootstrap'
import {
    Component,
    Inject,
    Prop,
    Ref,
    Vue,
    toNative,
} from 'vue-facing-decorator'

@Component({})
class AccordionItem extends Vue {
    collapse!: Collapse

    opened = false

    id = `accordion-${Math.random().toString(36).slice(2)}`

    @Ref('collapseElement')
    readonly collapseElement!: HTMLDivElement

    @Inject
    readonly element!: HTMLDivElement

    @Prop({ type: Boolean, default: false })
    readonly toggle!: boolean

    mounted() {
        this.collapse = new Collapse(this.collapseElement, {
            parent: this.element,
            toggle: this.toggle,
        })

        this.opened = this.toggle

        this.collapseElement.addEventListener('shown.bs.collapse', () => {
            this.opened = true
        })

        this.collapseElement.addEventListener('hidden.bs.collapse', () => {
            this.opened = false
        })
    }

    unmounted() {
        this.collapse.dispose()
    }

    onToggle() {
        this.collapse.toggle()
    }
}

export default toNative(AccordionItem)
</script>
