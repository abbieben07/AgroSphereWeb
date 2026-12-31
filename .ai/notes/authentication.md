# Sanctum SPA authentication

[AI guide](../README.md) · [Application map](application.md) · [Submission and feedback](submission.md)

## Browser session

- The [client plugin](../../app/plugins/api.client.ts) creates a dedicated [Axios client](../../app/utils/axios.ts) using Nuxt runtime config. Use [useAxios()](../../app/composables/useAxios.ts) with relative paths such as `/login`. The configured API URL already includes `/api`.
- Axios sends credentials and copies the readable `XSRF-TOKEN` cookie into `X-XSRF-TOKEN`. Before a write with no CSRF cookie, the client calls `/sanctum/csrf-cookie` at the Laravel origin. Concurrent writes share that request. A 419 requires a fresh cookie on the next submission. The client never replays a failed write automatically.
- [Login](../../app/pages/login.vue) calls `setUser(data.user)`. [Route middleware](../../app/middleware/01.auth.global.ts) restores the user through `GET /api/user` on protected routes when the [Pinia store](../../app/stores/user.ts) is empty. Laravel owns the session cookie.
- User preference — call `useAxios()` directly and use `useUserStore()` without a separate onboarding composable.
- User preference — keep session restoration free of `try/catch`. Redirect to `/login` when the session response does not confirm a valid user.
- The [email](../../app/middleware/02.verify.email.global.ts) and [phone](../../app/middleware/03.verify.phone.global.ts) middleware check the store’s verification timestamps in that order. After verification, continue to `/setup` or `/profile` according to user type.
- User preference — [email](../../app/pages/verification/email.vue) and [phone](../../app/pages/verification/phone.vue) require a manual Send code click. Keep the form, send and submit handlers, and 60-second resend timer directly in each page class. Use the existing CodeField for the six digits. Do not extract a shared verification component or composable.
- [Blank](../../app/templates/Blank.vue) posts to `/logout`. An ordinary network error leaves the user signed in and displays a retry message. Authenticated 401 and 419 responses clear session state and redirect to login.

## Environment

[Nuxt configuration](../../nuxt.config.ts) reads `NUXT_PUBLIC_API_URL` and defaults to `/api`. For local HTTPS set `NUXT_DEV_HOST`, `NUXT_SSL_CERT` and `NUXT_SSL_KEY` in the ignored environment file. Use the ServBay hostname and certificate file paths. Keep private key contents out of the repository and public runtime config.

Laravel must accept the exact frontend origin for credentialed CORS and recognize its host including port as stateful. Both origins must share a parent domain and the browser must be able to read the XSRF cookie. See [Laravel Sanctum SPA authentication](https://laravel.com/docs/13.x/sanctum#spa-authentication).
