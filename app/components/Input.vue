<template>
    <div class="form-floating input" :class="$attrs.class">
        <input v-bind="$attrs" v-model="value" :type="type" :name="name" class="form-control" :class="state" :placeholder="label" />
        <label :for="$attrs.id">
            {{ label }}
        </label>
        <slot name="error" />
    </div>
</template>

<script lang="ts">
import { Component, Model, Prop, Vue, toNative } from 'vue-facing-decorator'

@Component({
    inheritAttrs: false,
    emits: ['update:modelValue'],
})
class Input extends Vue {
    declare $attrs: {
        id?: string
        class?: string
        [key: string]: unknown
    }

    @Prop({ type: String })
    readonly name!: string

    @Prop({ type: String })
    readonly label!: string

    @Prop({ type: String, default: 'text' })
    readonly type!: string

    @Model({ type: [String, Number] })
    readonly value!: string

    @Prop({ type: String, default: '' })
    readonly state!: string
}
export default toNative(Input)
</script>

<style lang="scss">
/* Chrome, Safari, Edge, Opera */
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
    /* Ensures no extra space is left */
}

/* Firefox */
input[type=number] {
    -moz-appearance: textfield;
}
</style>
