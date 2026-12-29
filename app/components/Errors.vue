<template>
    <div class="invalid-feedback w-100 text-left mt-0" :class="showErrors">
        <span v-for="(error, i) in errors" :key="i" class="fs-7">{{ error }}</span>
    </div>
</template>

<script lang="ts">
import { Component, Prop, toNative, Vue } from 'vue-facing-decorator'

@Component({})
class Errors extends Vue {
    @Prop({ type: Object, default: () => [] })
    readonly errors!: []

    get showErrors() {
        return this.errors.length ? 'd-inline-block' : 'd-none'
    }
}

export default toNative(Errors)
</script>

<style></style>
