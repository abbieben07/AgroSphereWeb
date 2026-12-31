<template>
    <Modal ref="modal" class="modal-lg" size="lg">
        <template #header>
            <span>Image Editor</span>
        </template>
        <div style="height: 500px; width: 100%;">
            <div ref="view" style="height: 100%; width: 100%;" />
        </div>
    </Modal>
</template>
<script lang="ts">
import { appendDefaultEditor, type PinturaEditor } from '@pqina/pintura'
import { Component, Emit, Ref, toNative, Vue } from 'vue-facing-decorator'
import Modal from './Modal.vue'

@Component({
    components: {
        Modal
    },
    emits: ['edit']
})
class ImageEditor extends Vue {
    instance!: PinturaEditor
    currentSrc: string | File | Blob = ''

    @Ref('modal')
    readonly modal!: InstanceType<typeof Modal>

    @Ref('view')
    readonly view!: HTMLDivElement

    mounted() {
        this.instance = appendDefaultEditor(this.view, {
            imageCropAspectRatio: 1
        })

        this.instance.on('process', (output) => {
            this.onUpdate(output.src)
            this.modal.onHideModal()
        })
    }

    unmounted() {
        this.instance.destroy()
    }

    show(source?: string | File | Blob) {
        this.modal.onShowModal()
        this.instance.src = source
    }

    @Emit('edit')
    onUpdate(file: Blob) {
        return file
    }
}
export default toNative(ImageEditor)
</script>
<style lang="scss">
@import '@pqina/pintura/pintura.css';
</style>
