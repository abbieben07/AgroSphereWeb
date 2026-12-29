import { createApp, h } from 'vue'
import PromptDialogComponent from '../components/PromptDialog.vue'

interface PromptOptions {
    title: string
    message: string
    label?: string
    type?: string
    defaultValue?: string
    okText?: string
}

export function usePrompt() {
    const prompt = (options: PromptOptions): Promise<string | null> => {
        return new Promise((resolve) => {
            const container = document.createElement('div')
            document.body.appendChild(container)

            const onConfirm = (value: string) => {
                resolve(value)
                component.unmount()
                document.body.removeChild(container)
            }

            const onCancel = () => {
                resolve(null)
                component.unmount()
                document.body.removeChild(container)
            }

            const component = createApp(
                h(PromptDialogComponent, { ...options, onConfirm, onCancel, }),
            )

            component.mount(container)
        })
    }

    return { prompt }
}
