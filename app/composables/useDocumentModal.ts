import { createApp, nextTick } from 'vue'
import type Media from '@/models/Media'
import DocumentModalComponent from '@/vue/components/DocumentModal.vue'

interface DocumentModalOptions {
	media: Media
	title: string
}

interface DocumentModalInstance {
	modal?: {
		view?: HTMLDivElement
	}
	onShow: () => void
}

export function useDocumentModal() {
	const openDocument = ({ media, title }: DocumentModalOptions): Promise<void> => {
		return new Promise((resolve) => {
			const container = document.createElement('div')
			document.body.appendChild(container)

			const component = createApp(DocumentModalComponent, { media, title })
			const instance = component.mount(container) as unknown as DocumentModalInstance

			let settled = false

			const cleanup = () => {
				if (settled) {
					return
				}

				settled = true
				component.unmount()
				container.remove()
				resolve()
			}

			void nextTick(() => {
				instance.modal?.view?.addEventListener('hidden.bs.modal', cleanup, { once: true })
				instance.onShow()
			})
		})
	}

	return { openDocument }
}
