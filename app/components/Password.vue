<template>
    <div class="form-floating position-relative password" :class="$attrs.class">
        <input v-bind="$attrs" v-model="value" :type="inputType" class="form-control pe-5" :class="state" :placeholder="label" />
        <label :for="$attrs.id">
            {{ label }}
        </label>
        <button type="button" class="btn position-absolute top-50 end-0 translate-middle-y" :aria-label="isPasswordVisible ? 'Hide password' : 'Show password'" @click="toggleVisibility">
            <i class="bi" :class="isPasswordVisible ? 'bi-eye-slash' : 'bi-eye'"></i>
        </button>
    </div>
    <slot name="error" />
    <div v-show="meter && value?.length > 0" class="text-start" style="font-size: 0.6em">
        <span class="text-muted fst-italic">Password Strength: <span :class="strength.class">{{ strength.label }}</span></span>
    </div>
</template>

<script lang="ts">
import { Component, Model, Prop, Vue, toNative } from 'vue-facing-decorator'

@Component({
    inheritAttrs: false,
    emits: ['update:modelValue'],
})
class Password extends Vue {
    declare $attrs: {
        id?: string
        class?: string
    }

    isPasswordVisible = false

    @Prop({ type: String })
    readonly label!: string

    @Model({ type: String, default: '' })
    readonly value!: string

    @Prop({ type: String, default: '' })
    readonly state!: string

    @Prop({ type: Boolean, default: false })
    readonly meter!: boolean

    get inputType() {
        return this.isPasswordVisible ? 'text' : 'password'
    }

    toggleVisibility() {
        this.isPasswordVisible = !this.isPasswordVisible
    }

    get strength() {
        const password = this.value as string
        let strength = 0

        if (password.length >= 8) strength++
        if (/[A-Z]/.test(password)) strength++
        if (/[a-z]/.test(password)) strength++
        if (/\d/.test(password)) strength++
        if (/[!"#$%&'()*+,-./:;<=>?@[\\\]^_`{|}~]/.test(password)) strength++

        switch (strength) {
            case 0:
            case 1:
                return { label: 'Very Weak', class: 'text-danger' }
            case 2:
                return { label: 'Weak', class: 'text-warning' }
            case 3:
                return { label: 'Moderate', class: 'text-info' }
            case 4:
                return { label: 'Strong', class: 'text-success' }
            case 5:
                return { label: 'Very Strong', class: 'text-primary' }
            default:
                return { label: 'Unknown', class: 'text-muted' }
        }
    }
}
export default toNative(Password)
</script>

<style lang="scss" scoped>
.form-floating>.form-control~button {
    z-index: 3;
}
</style>
