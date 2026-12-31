import type Form from '@/components/Form.vue'
import type Step from '@/components/Step.vue'
import type { AxiosError } from 'axios'

export default function error(e: AxiosError, view?: ViewModel, _toast?: boolean) {
    console.error(e)

    if (view && typeof view.message !== 'undefined') {
        // @ts-ignore
        view.message = e.response?.data?.message
    }

    if (view?.steps) {
        for (let step of view.steps) {
            // @ts-ignore
            step?.form?.setErrors(e.response?.data?.errors)
        }
    }

    if (view?.form) {
        // @ts-ignore
        view.form.setErrors(e.response?.data?.errors)
    }

    if (e.response)
        // @ts-ignore
        useToast().error(e.response?.data?.message)
}

interface ViewModel {
    message: string
    form?: InstanceType<typeof Form>
    steps?: InstanceType<typeof Step>[]
}
