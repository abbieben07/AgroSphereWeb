<template>
    <Can ability="forceDelete" :model>
        <button type="button" class="btn btn-danger" @click="onDestroy" v-bind="$attrs">
            <span v-if="loading" class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true" />
            <i v-else class="fa fa-bomb" />
        </button>
    </Can>
</template>

<script lang="ts">
import type Model from '@/models/Model'
import { useConfirm } from '@/vue/composables/useConfirm'
import { useToast } from '@/vue/composables/useToast'
import { Component, Emit, Prop, toNative, Vue } from 'vue-facing-decorator'
import Can from '../Can.vue'

@Component({
    components: {
        Can
    },
    emits: ['destroyed'],
    inheritAttrs: false,
})
class DestroyButton extends Vue {
    @Prop({ type: Object, required: true })
    readonly model!: Model

    loading = false

    onDestroy() {
        useConfirm().confirm({
            title: 'Destroy Confirmation',
            message: `Are you sure you want to destroy this data?`,
        })
            .then((confirmed) => {
                if (confirmed) {
                    this.loading = true
                    this.$http
                        .delete(this.model.url.destroy)
                        .then(() => this.onDestroyed())
                        .catch((e) => this.$error(e, this))
                        .finally(() => this.loading = false)
                }
            })
            .catch((e) => this.$error(e, this))
    }


    @Emit('destroyed')
    onDestroyed() {

        useToast().showToast({
            message: 'Data Destroyed Successfully',
            type: 'success',
        })
    }
}

export default toNative(DestroyButton)
</script>
