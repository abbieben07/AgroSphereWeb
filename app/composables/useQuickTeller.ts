import 'https://newwebpay-sandbox.interswitchng.com/inline-checkout.js'

export default function useQuickTeller(options = {}) {

    return webpayCheckout({
        ...options
    })

}
