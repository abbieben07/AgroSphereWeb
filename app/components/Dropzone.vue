<template>
    <div class="p-2">
        <Row class="mb-3">
            <Col cols="12">
                <Row>
                    <Col v-bind="$attrs" id="uploader" ref="uploader" cols="12" class="border border-5 border-secondary rounded-3 vh-50 p-3 mb-2 d-flex flex-row justify-content-center align-items-center" :class="state" :style="`height: ${height}px`">
                        <span class="text-muted">{{ $attrs.label }}</span>
                    </Col>
                </Row>
                <Row>
                    <Col cols="12" class="text-center">
                        <button v-if="button" class="btn btn-secondary ml-2" @click="openFile">{{ $attrs.label }}</button>
                    </Col>
                </Row>
            </Col>
        </Row>
        <Row>
            <Col cols="12">
                <ul class="list-group">
                    <DropzoneItem v-for="item in items" :key="item.upload.uuid" :item="item" @item-cancel="onFileCancel" />
                </ul>
            </Col>
        </Row>
    </div>
</template>

<script lang="ts">
// @ts-nocheck
import JDropzone, { DropzoneFile, DropzoneOptions } from 'dropzone'
import { merge } from 'lodash'
import { Component, Model, Prop, Ref, Vue, toNative } from 'vue-facing-decorator'
import Col from './Col.vue'
import DropzoneItem from './DropzoneItem.vue'
import Row from './Row.vue'

@Component({
    components: {
        Col,
        DropzoneItem,
        Row,
    },
    emits: ['progress', 'error', 'update:modelValue'],
    inheritAttrs: false,
})
class Dropzone extends Vue {
    @Prop({ type: String, default: '' })
    readonly state!: string

    dropzone!: JDropzone
    items: DropzoneFile[] = []

    @Model({ type: [String] })
    readonly value!: string

    @Prop({ type: String })
    readonly url!: string

    @Prop({ type: String, default: 'file' })
    readonly param!: string

    @Prop({ type: Object, default: () => { } })
    readonly options!: object

    @Prop({ type: Boolean, default: true })
    readonly multiple!: boolean

    @Prop({ type: Boolean, default: true })
    readonly button!: boolean

    @Prop({ type: Number, default: 400 })
    readonly height!: number

    @Ref('uploader')
    readonly uploader: HTMLDivElement

    get defaults(): DropzoneOptions {
        return {
            acceptedFiles: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            //@ts-ignore
            disablePreviews: true,
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').getAttribute('content'),
            },
            addedfile: (file) => {
                if (!this.multiple) this.items = []
                this.items.push(file)
            },
            success: (file) => (this.value = JSON.parse(file.xhr?.response)?.file),
            paramName: this.param,
            url: this.url,
        }
    }

    openFile() {
        this.dropzone.hiddenFileInput.click()
    }

    onFileCancel({ file }) {
        this.dropzone.cancelUpload(file)
        this.onRemoveFile(File)
    }

    onRemoveFile(file) {
        this.dropzone.removeFile(file)
        this.items.splice(this.items.indexOf(file), 1)
    }

    mounted() {
        this.dropzone = new JDropzone(this.uploader, merge(this.defaults, this.options))
        this.dropzone.on('maxfilesexceeded', (file) => {
            this.onRemoveFile(file)
            this.$emit('error', { file, message: 'Maximum File Exceeded' })
        })
    }
}

export default toNative(Dropzone)
</script>

<style lang="scss">
#uploader {
    //height: 400px;
    border-style: dashed !important;
}
</style>
