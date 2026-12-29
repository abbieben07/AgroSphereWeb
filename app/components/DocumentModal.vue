<template>
    <Modal ref="modal" class="modal-lg">
        <template #header>
            <span>{{ title }}</span>
        </template>
        <Document :media="media" />
    </Modal>
</template>
<script lang="ts">
import type Media from '@/models/Media'
import { Component, Prop, Ref, Vue, toNative } from 'vue-facing-decorator'
import Document from './Document.vue'
import Modal from './Modal.vue'

@Component({
    components: {
        Document,
        Modal,
    },
})
class DocumentModal extends Vue {
    @Ref('modal')
    readonly modal!: InstanceType<typeof Modal>

    @Prop({ type: Object })
    readonly media!: Media

    @Prop({ type: String })
    readonly title!: string

    onShow() {
        this.modal.onShowModal()
    }

    onHide() {
        this.modal.onHideModal()
    }
}

export default toNative(DocumentModal)
</script>
