import { useScriptTag } from '@vueuse/core'

let paga = false

export default async function usePaga(options = {}) {

    if (!paga) {
        const { load } = useScriptTag('https://checkout.paga.com/checkout/inline-js')
        await load(true)
        paga = true
    }

    if (!window.PagaCheckout) {
        throw new Error('Flutterwave SDK failed to load')
    }

    return window.PagaCheckout.setOptions({
        publicKey: import.meta.env.VITE_PAGA_PUBLIC_KEY,
        ...options
    })
}
