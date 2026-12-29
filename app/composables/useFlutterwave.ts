import { useScriptTag } from '@vueuse/core'

let flutterwaveLoaded = false

export default async function useFlutterwave(options = {}) {

    if (!flutterwaveLoaded) {
        const { load } = useScriptTag('https://checkout.flutterwave.com/v3.js')
        await load(true)
        flutterwaveLoaded = true
    }

    if (!window.FlutterwaveCheckout) {
        throw new Error('Flutterwave SDK failed to load')
    }

    return window.FlutterwaveCheckout({
        public_key: import.meta.env.VITE_FLW_PUBLIC_KEY,
        customizations: {
            title: 'LGHGR',
            description: 'Payment for LGHGR',
            logo: 'https://app.lghgr.com/images/logo/coloured.png',
        },
        ...options
    })
}
