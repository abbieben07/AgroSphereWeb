import { createApp, h } from 'vue'
import ConfirmDialogComponent from '../components/ConfirmDialog.vue'

interface ConfirmOptions {
	title: string
	message: string
	okText?: string
}

export function useConfirm() {
	const confirm = (options: ConfirmOptions): Promise<boolean> => {
		return new Promise((resolve) => {
			const container = document.createElement('div')
			document.body.appendChild(container)

			const onConfirm = () => {
				resolve(true)
				component.unmount()
				document.body.removeChild(container)
			}

			const onCancel = () => {
				resolve(false)
				component.unmount()
				document.body.removeChild(container)
			}

			const component = createApp(h(ConfirmDialogComponent, { ...options, onConfirm, onCancel }))
			component.mount(container)
		})
	}

	return { confirm }
}
