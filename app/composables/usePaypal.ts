
import { error } from '@/ts/utils'
import { loadScript } from "@paypal/paypal-js"

loadScript({ clientId: "test" })
    .then((paypal) => paypal.Buttons()
        .render("#your-container-element")
        .catch((e) => error(e)))
    .catch((e) => error(e))
