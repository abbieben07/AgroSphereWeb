<template>
    <div dusk="alert" ref="view" class="alert fade d-none" role="alert">
        <ul v-if="backend_errors.length > 1" class="mb-0 ps-3">
            <li v-for="(message, index) in backend_errors" :key="index">{{ message }}</li>
        </ul>
        <span v-else-if="backend_errors.length === 1">{{ backend_errors[0] }}</span>
        <slot v-else />
        <Link v-if="action" :href="action" class="alert-link ms-2">
        {{ label }}
        </Link>
        <button v-if="closable" type="button" class="btn-close" @click="close" />
    </div>
</template>

<script lang="ts">
import { Alert as BAlert } from 'bootstrap'
import { Component, Emit, Prop, Ref, Vue, toNative } from 'vue-facing-decorator'
import Link from './Link.vue'

@Component({
    components: {
        Link
    },
    emits: ['close']
})
class Alert extends Vue {
    alert!: BAlert

    backend_errors: string[] = []

    @Prop({ type: Boolean, default: false })
    readonly closable!: boolean

    @Prop({ type: String, required: false })
    readonly action!: string

    @Prop({ type: String, required: false })
    readonly label!: string

    @Ref('view')
    readonly view!: HTMLDivElement


    mounted() {
        this.alert = new BAlert(this.view)
        //this.closable = this.view.classList.contains('alert-dismissible')
    }

    show() {
        this.view.classList.add('show')
        this.view.classList.remove('d-none')
    }

    setErrors(errors: string[]): void {
        this.backend_errors = errors

        if (errors.length > 0) {
            this.show()
        } else {
            this.hide()
        }
    }

    hide() {
        this.backend_errors = []
        this.view.classList.remove('show')
        this.view.classList.add('d-none')
    }

    @Emit('close')
    close() {
        this.alert.close()
    }

    unmounted() {
        this.alert.dispose()
    }
}
export default toNative(Alert)
</script>
<style lang="scss" scoped>
.alert {
    border-radius: 0 !important;
}
</style>
