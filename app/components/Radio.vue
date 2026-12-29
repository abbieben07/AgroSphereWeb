<template>
    <div class="form-check" :class="{ 'form-check-inline': inline, 'form-switch': isSwitch }">
        <input v-bind="$attrs" v-model="value" type="radio" class="form-check-input" :class="state" />
        <label class="form-check-label" :for="$attrs.id">
            {{ label }}
        </label>
        <slot name="error" />
    </div>
</template>

<script lang="ts">
import { Component, Model, Prop, Vue, toNative } from 'vue-facing-decorator'

@Component({
    inheritAttrs: false,
})
class Radio extends Vue {
    @Prop({ type: String, default: '' })
    readonly state!: string

    declare $attrs: {
        id?: string
    }

    @Prop({ type: Boolean, default: false })
    readonly inline!: boolean

    @Prop({ type: Boolean, default: false })
    readonly isSwitch!: boolean

    @Prop({ type: String })
    readonly label!: string

    @Prop({ type: Object, default: () => [] })
    readonly errors!: []

    @Model({ type: [String, Boolean, Number] })
    readonly value!: boolean | string | number
}

export default toNative(Radio)
</script>
