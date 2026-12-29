<template>
    <div class="row mb-3 g-3">
        <slot />
    </div>
</template>

<script lang="ts">
import { Component, Vue, toNative } from "vue-facing-decorator"
@Component({})
class Row extends Vue {
}
export default toNative(Row)
</script>
