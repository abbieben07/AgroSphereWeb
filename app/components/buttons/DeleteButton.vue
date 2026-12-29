<template>
    <Can ability="delete" :model>
        <button data-test="delete" v-bind="$attrs" type="button" class="btn" :class="isDeleted ? 'btn-warning' : 'btn-danger'" @click="onDelete">
            <span v-if="loading" class="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true" />
            <i v-else :class="isDeleted ? 'fa fa-recycle' : 'fa fa-trash'"></i>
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
    emits: ['deleted', 'restored'],
    inheritAttrs: false,
})
class DeleteButton extends Vue {
    @Prop({ type: Object, required: true })
    readonly model!: Model

    loading = false

    get isDeleted() {
        return !!this.model.deleted_at
    }

    onDelete() {
        useConfirm().confirm({
            title: this.isDeleted ? 'Restore Confirmation' : 'Delete Confirmation',
            message: `Are you sure you want to ${this.isDeleted ? 'restore' : 'delete'} this item?`,
        })
            .then((confirmed) => {
                if (confirmed) {
                    this.loading = true
                    if (this.isDeleted) {
                        this.$http
                            .patch(this.model.url.delete)
                            .then(() => this.onRestored())
                            .catch((e) => this.$error(e, this))
                            .finally(() => this.loading = false)
                    } else {
                        this.$http
                            .delete(this.model.url.delete)
                            .then(() => this.onDeleted())
                            .catch((e) => this.$error(e, this))
                            .finally(() => this.loading = false)
                    }
                }
            })
            .catch((e) => this.$error(e, this))
    }


    @Emit('deleted')
    onDeleted() {
        useToast().showToast({
            message: 'Data Deleted Successfully',
            type: 'success',
        })
    }

    @Emit('restored')
    onRestored() {
        useToast().showToast({
            message: 'Data Restored Successfully',
            type: 'success',
        })
    }
}

export default toNative(DeleteButton)
</script>
