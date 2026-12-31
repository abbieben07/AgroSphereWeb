# Review findings

[AI guide](../README.md) · [Application map](application.md) · [Form handling](forms.md)

## Naming

Static review on 2026-12-29 found [Check.vue](../../app/components/Check.vue) declaring `Input`. Follow the [filename rule](naming.md) for new work.

## Authentication

The [Sanctum setup](authentication.md) replaces the earlier bearer-token assumption for Web. On 2026-12-29, Chrome confirmed guest handling and Laravel validation errors. Successful login, session restoration, onboarding redirects and logout were checked with mocked session responses. A real authenticated round trip remains unverified.
