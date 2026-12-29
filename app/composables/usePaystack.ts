import Paystack from '@paystack/inline-js'

export default function usePaystack(options = {}) {
	return new Paystack().newTransaction({
		key: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY,
		onError: (e) => console.error(e),
		...options,
	} as any)
}
