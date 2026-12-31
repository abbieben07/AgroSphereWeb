<template>
    <div>
        <label v-if="label" :for="$attrs.id" class="form-label fs-7 text-muted mb-0">{{ label }}</label>
        <file-pond ref="pond" :class="state">
            <input v-bind="$attrs" ref="view" type="file" :class="state" />
        </file-pond>
        <slot name="error" class="mt-0" />
        <ImageEditor ref="editor" @edit="onEditorUpdate" />
    </div>
</template>
<script lang="ts">
import type Media from '@/models/Media'
import type { FilePondElement, FilePondEntry, FilePondFileEntry } from 'filepond'
import { defineFilePond } from 'filepond'
import { FileMimeTypeValidator, FileSizeValidator, FormPostStore, URLLoader } from 'filepond/extensions'
//import { ConsoleView } from 'filepond/extensions/console-view.js'
import PDFPageResource, { pdfPreviewTemplate } from '@/extensions/filepond-pdf-preview'
import { locale } from 'filepond/locales/en-gb.js'
import 'filepond/types/vue'
import { Component, Emit, Model, Prop, Ref, toNative, Vue } from 'vue-facing-decorator'
import FilePondInstance, * as Filepond from '../utils/Filepond'
import ImageEditor from './ImageEditor.vue'



defineFilePond({
    locale,
    extensions: [FileMimeTypeValidator, FileSizeValidator, FormPostStore, URLLoader, PDFPageResource],
    EntryListView: {
        template: pdfPreviewTemplate,
    },
})


@Component({
    components: {
        ImageEditor,
    },
    emits: ['update:modelValue', 'error', 'processed'],
    inheritAttrs: false,
})
class FilePond extends Vue {
    @Prop({ type: String, default: '' })
    readonly state!: string

    instance!: FilePondInstance

    private editingEntryId: string | null = null
    private lastEmittedValue = ''
    private unsubscribeFromUpdates!: () => void
    private entriesChangeListener!: (event: Event) => void
    private entryUpdateListener!: (entry: FilePondEntry) => void

    @Model({ type: String, default: '' })
    value!: string

    @Prop({ type: String, default: '' })
    readonly label!: string

    @Prop({ type: Boolean, default: true })
    readonly remote!: boolean

    @Prop({ type: Object, default: () => ({}) })
    readonly file!: Media

    @Prop({ type: Object, default: () => ({}) })
    readonly options!: Filepond.FilePondOptions

    @Ref('pond')
    readonly pond!: FilePondElement

    @Ref('editor')
    readonly editor!: InstanceType<typeof ImageEditor>

    @Ref('view')
    readonly view!: HTMLInputElement

    mounted(): void {
        this.instance = new FilePondInstance(this.pond)
        this.configurePond()

        this.entriesChangeListener = (event: Event) => this.onEntriesChange(event)
        this.pond.addEventListener('entrieschange', this.entriesChangeListener)
        this.entryUpdateListener = (entry: FilePondEntry) => this.onEntryUpdate(entry)
        this.unsubscribeFromUpdates = this.pond.on('updateEntry', this.entryUpdateListener)

        if (this.value) {
            this.lastEmittedValue = this.value
            this.pond.entries = [{ src: this.value }]
        }

    }

    unmounted(): void {
        this.pond?.removeEventListener('entrieschange', this.entriesChangeListener)
        this.unsubscribeFromUpdates?.()
        this.pond?.removeEntries()
    }

    configurePond(): void {
        const options = this.options ?? {}
        const acceptedFileTypes = this.getAcceptedFileTypes()

        this.pond.noAttribution = true
        this.pond.multiple = options.allowMultiple ?? this.view.multiple
        this.pond.required = options.required ?? this.view.required
        if (acceptedFileTypes.length) {
            this.pond.accept = acceptedFileTypes.join(',')
        }
        // this.pond.labelFileTypeNotAllowed = options.labelFileTypeNotAllowed
        this.pond.FileMimeTypeValidator = {
            accept: acceptedFileTypes,
        }
        // this.pond.FileSizeValidator = {
        //     maxSize: options.maxFileSize ?? Infinity,
        // }
        this.pond.FormPostStore = {
            name: 'file',
            url: this.remote ? this.route('media.ajax.upload') : '',
            shouldStore: () => this.remote,
            resolveResponse: {
                store: ({ value }) => this.resolveStoredPath(value),
            },
        }
        this.pond.URLLoader = {
            fetchMetadata: false,
            resolveResponse: {
                load: ({ value }: { value: File }) => this.normalizeLoadedFile(value, acceptedFileTypes),
            },
        }
    }

    getAcceptedFileTypes(): string[] {
        const accepted = this.options?.acceptedFileTypes ?? this.view.accept ?? []

        return (Array.isArray(accepted) ? accepted : accepted.split(','))
            .map((type) => type.trim())
            .filter(Boolean)
    }

    normalizeLoadedFile(file: File, acceptedFileTypes: string[]): File {
        const serverType = this.file?.type
        const type = serverType || file.type

        if (type && type !== 'application/octet-stream') {
            if (file.type === type) {
                return file
            }

            return new File([file], file.name, {
                lastModified: file.lastModified,
                type,
            })
        }

        const acceptedType = acceptedFileTypes.length === 1 ? acceptedFileTypes[0] : null

        if (!acceptedType || acceptedType.includes('*') || acceptedType.startsWith('.')) {
            return file
        }

        return new File([file], file.name, {
            lastModified: file.lastModified,
            type: acceptedType,
        })
    }

    resolveStoredPath(value: string): string {
        try {
            return JSON.parse(value).path ?? value
        } catch {
            return value
        }
    }

    onEntriesChange(event: Event): void {
        const entries = (event as CustomEvent<FilePondEntry[]>).detail
        const entry = entries.find((item): item is FilePondFileEntry => 'file' in item)

        if (!entry) {
            if (this.lastEmittedValue) {
                this.lastEmittedValue = ''
                this.value = ''
            }

            return
        }

        const serverId = entry.state.value

        if (typeof serverId === 'string' && serverId !== this.lastEmittedValue) {
            this.lastEmittedValue = serverId
            this.value = serverId
            this.onProcessed(serverId)
        }
    }

    onEntryUpdate(entry: FilePondEntry): void {
        if (entry.state.editMedia !== true || !('file' in entry)) {
            return
        }

        this.editingEntryId = entry.id
        this.pond.updateEntryState(entry.id, { editMedia: null })
        const source = entry.file ?? (typeof entry.src === 'string' || entry.src instanceof Blob ? entry.src : undefined)

        if (source) {
            this.editor.show(source)
        }
    }

    onEditorUpdate(file: Blob): void {
        if (!this.editingEntryId) {
            return
        }

        this.pond.updateEntry(this.editingEntryId, { file, src: file })
        this.editingEntryId = null
    }

    @Emit('error')
    onError(error: unknown): unknown {
        this.instance.removeFiles()
        this.lastEmittedValue = ''
        return error
    }

    @Emit('processed')
    onProcessed(serverId: string): string {
        return serverId
    }
}

export default toNative(FilePond)
</script>
<style lang="scss">
file-pond {
    --default-color: currentColor;
    --default-background-color: var(--bs-tertiary-bg);
    --default-accent-color: var(--bs-primary);
    --default-border-radius: 0.375rem;
}
</style>
