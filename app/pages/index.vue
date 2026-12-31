<template>
    <App>

    </App>
</template>

<script lang="ts">
import App from '@/templates/App.vue'
import { Component, Vue, toNative } from 'vue-facing-decorator'

@Component({
    components: {
        App,
    },
})
class index extends Vue {


}
export default toNative(index)
</script>
