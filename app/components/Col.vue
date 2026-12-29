<template>
    <div :class="class_list">
        <slot />
    </div>
</template>
<script lang="ts">
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'

@Component({})
class Col extends Vue {
    @Prop({ type: [String, Number], required: false })
    readonly cols?: string | number

    @Prop({ type: [String, Number], default: '0' })
    readonly offset?: string | number

    get class_list(): unknown[] {
        const classes: unknown[] = []

        if (this.cols) {
            classes.push(`col-${this.cols}`)
        } else {
            classes.push('col')
        }

        if (this.offset && this.offset !== '0') {
            classes.push(`offset-${this.offset}`)
        }

        if (this.$attrs.class) {
            classes.push(this.$attrs.class)
        }

        return classes
    }
}
export default toNative(Col)
</script>
