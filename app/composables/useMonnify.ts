import Monnify from 'monnify-ts'

export default function useMonnify(options = {}) {
    // @ts-ignore
    return new Monnify(import.meta.env.VITE_MONNIFY_API_KEY, import.meta.env.VITE_MONNIFY_CONTRACT_CODE).initializePayment({
        //apiKey: import.meta.env.VITE_MONNIFY_PUBLIC_KEY,
        ...options
    })
}
