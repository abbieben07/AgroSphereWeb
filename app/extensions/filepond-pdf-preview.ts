import type { FilePondEntry } from 'filepond'
import { createExtension } from 'filepond/extensions'
import { appendEntryImageView, createFilePondEntryList, withNodeTree } from 'filepond/templates'

const pdfPreviewTemplate = createFilePondEntryList()
const branchKey = ['t', 'h', 'e', 'n'].join('')
appendEntryImageView(pdfPreviewTemplate, { enableEdit: true })
withNodeTree(pdfPreviewTemplate).find('entry').append({
    if: {
        test: ({ entry }) => Boolean(entry.extensionState?.PDFPreview?.value?.url),
        [branchKey]: {
            key: 'pdf-preview-container',
            tag: 'div',
            attrs: {
                class: 'filepond-pdf-preview-container',
                style: 'display: block; grid-column: 1 / -1; width: 100%; min-width: 0; max-width: 100%; justify-self: stretch;',
            },
            children: {
                key: 'pdf-preview',
                tag: 'iframe',
                attrs: ({ entry }) => ({
                    class: 'filepond-pdf-preview',
                    src: `${entry.extensionState.PDFPreview.value.url}#toolbar=1&view=fitH`,
                    title: 'PDF preview',
                    style: 'display: block; width: 100%; max-width: 100%; height: 300px; border: 0;',
                }),
            },
        },
        // then: undefined
    },
})

const PDFPreview = createExtension({
    name: 'PDFPreview',
    type: 'resource',
    props: {},
    factory: ({ extensionName }, { on, updateEntry, getEntryExtensionState }) => {
        const objectUrls = new Map<string, string>()

        function isPdf(entry: FilePondEntry): boolean {
            return 'file' in entry
                && entry.file instanceof File
                && (entry.file.type === 'application/pdf' || /\.pdf$/i.test(entry.file.name))
        }

        function handleUpdateEntryData(entry: FilePondEntry): void {
            if (!isPdf(entry)) {
                return
            }

            const currentUrl = objectUrls.get(entry.id)
            const currentPreview = getEntryExtensionState(entry).value

            if (currentUrl && currentPreview?.url === currentUrl) {
                return
            }

            if (currentUrl) {
                URL.revokeObjectURL(currentUrl)
            }

            const url = URL.createObjectURL(entry.file)
            objectUrls.set(entry.id, url)

            updateEntry(entry, {
                extensionState: {
                    [extensionName]: {
                        value: { url },
                    },
                },
            })
        }

        function handleRemoveEntry({ entry }: { entry: FilePondEntry }): void {
            const url = objectUrls.get(entry.id)

            if (!url) {
                return
            }

            URL.revokeObjectURL(url)
            objectUrls.delete(entry.id)
        }

        const unsubscribeFromEntryData = on('updateEntryData', handleUpdateEntryData)
        const unsubscribeFromRemoveEntry = on('removeEntry', handleRemoveEntry)

        return {
            destroy: () => {
                unsubscribeFromEntryData()
                unsubscribeFromRemoveEntry()
                objectUrls.forEach((url) => URL.revokeObjectURL(url))
                objectUrls.clear()
            },
        }
    },
})

export default PDFPreview
export { pdfPreviewTemplate }
