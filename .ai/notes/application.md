# Application map

[AI guide](../README.md) · [Vue conventions](conventions.md) · [Form handling](forms.md)

AgroSphere Web is a Nuxt application with server-side rendering disabled in [nuxt.config.ts](../../nuxt.config.ts). Check [package.json](../../package.json) for dependencies and scripts.

| Responsibility | Source |
| --- | --- |
| Route-level screens | [Pages](../../app/pages/), including [login](../../app/pages/login.vue) and [registration](../../app/pages/register.vue) |
| Authentication layout and slots | [Auth.vue](../../app/templates/Auth.vue) |
| Reusable controls and form wrappers | [Components](../../app/components/) and [validation rules](../../app/ts/form.ts) |
| HTTP requests | [useAxios](../../app/composables/useAxios.ts) exposes the [configured Axios client](../../app/utils/axios.ts) |
| User state and types | [User store](../../app/stores/user.ts) and [User model](../../app/models/User.ts) |
| Navigation checks | [Global auth middleware](../../app/middleware/01.auth.global.ts) |

The [onboarding document](../../ONBOARDING.md) describes intended API behavior. Check [review findings](findings.md) and the relevant page before assuming a flow is implemented.
