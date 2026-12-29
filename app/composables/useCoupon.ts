import CouponDialogComponent from "@/vue/components/CouponDialog.vue"
import { createApp, h } from "vue"

interface CouponDialogOptions {
    title?: string
    subtitle?: string
    message?: string
    amount?: string
    applyText?: string
}

interface CouponDialogInstance {
    modal?: {
        view?: HTMLDivElement
    }
}

export function useCoupon() {
    const requestCouponCode = (options: CouponDialogOptions = {}): Promise<string | null> => {
        return new Promise((resolve) => {
            const container = document.createElement("div")
            document.body.appendChild(container)

            let result: string | null = null
            let settled = false

            const onApply = (code: string) => {
                result = code.trim().toUpperCase()
            }

            const onCancel = () => {
                result = null
            }

            const component = createApp(h(CouponDialogComponent, { ...options, onApply, onCancel }))
            const instance = component.mount(container) as unknown as CouponDialogInstance

            const cleanup = () => {
                if (settled) {
                    return
                }

                settled = true
                component.unmount()
                container.remove()
                resolve(result)
            }

            if (instance.modal?.view) {
                instance.modal.view.addEventListener("hidden.bs.modal", cleanup, { once: true })
            } else {
                cleanup()
            }
        })
    }

    return { requestCouponCode }
}
