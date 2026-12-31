import type { FilePondElement, FilePondEntry, FilePondFileEntry } from 'filepond'


export default class FilePondInstance {
    constructor(private readonly element: FilePondElement) { }

    on(event: string, callback: (...args: any[]) => void): () => void {
        if (event === 'addfile') {
            const listener = () => {
                const entry = this.element.currentEntries.find((item): item is FilePondFileEntry => 'file' in item && item.file instanceof File)

                if (entry) {
                    callback(null, { file: entry.file, source: entry.src })
                }
            }

            this.element.addEventListener('entrieschange', listener)

            return () => this.element.removeEventListener('entrieschange', listener)
        }

        if (event === 'removefile') {
            const listener = (event: Event) => {
                const entries = (event as CustomEvent<FilePondEntry[]>).detail

                if (entries.length === 0) {
                    callback(null, null)
                }
            }

            this.element.addEventListener('entrieschange', listener)

            return () => this.element.removeEventListener('entrieschange', listener)
        }

        return this.element.on(event as never, callback as never)
    }

    removeFiles(): void {
        this.element.removeEntries()
    }
}

export interface FilePondOptions {
    acceptedFileTypes?: string[]
    allowMultiple?: boolean
    fileValidateTypeDetectType?: (source: unknown, type: string) => Promise<string>
    labelFileTypeNotAllowed?: string
    maxFileSize?: number | string
    required?: boolean
    [key: string]: unknown
}
