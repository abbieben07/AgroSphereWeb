<template>
    <div>
        <div class="d-flex justify-content-between">
            <label :for="$attrs.id">{{ label }}</label>
            <output :for="$attrs.id" aria-hidden="true" class="text-muted">{{ value }}</output>
        </div>
        <input type="range" class="form-range" :class="state" v-bind="$attrs" v-model="value" :name />
        <slot />
    </div>
</template>

<script lang="ts">
import { Component, Model, Prop, toNative, Vue } from 'vue-facing-decorator'

@Component({
    inheritAttrs: false,
    emits: ['update:modelValue'],
})
class Range extends Vue {
    declare $attrs: {
        id?: string
    }

    @Model({ type: [String, Number] })
    readonly value!: string | number

    @Prop({ type: Object, default: () => [] })
    readonly errors!: []

    @Prop({ type: String })
    readonly label!: string

    @Prop({ type: String })
    readonly name!: string

    @Prop({ type: String, default: '' })
    readonly state!: string
}

export default toNative(Range)
</script>

<style></style>
