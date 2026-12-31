# Submission and feedback

[AI guide](../README.md) · [Application map](application.md) · [Form handling](forms.md)

- Shared [`app/components/Form.vue`](../../app/components/Form.vue) owns the native form, vee-validate context and `handleSubmit`. Invalid submissions look up a parent with `error_message` or writable `message`, then scroll to and focus the first invalid control after the DOM updates. The wrapper also exposes `validate()`, `reset()`, `submit()` and `setErrors()`.
- Valid submissions pass through `onProcessing`, which adds `form` and `recaptcha` before emitting `submit`. Check the actual request shape when an endpoint restricts keys. The emitted payload can differ from `form_data`.

## Request lifecycle

- For a single request, follow registration's `onSubmit(payload)`. Guard against repeat submissions with `if (this.loading) return`, clear stale feedback, set loading, then post the validated payload via `useAxios().post(path, payload)`. The composable returns the configured client in [`app/utils/axios.ts`](../../app/utils/axios.ts). Use relative endpoint paths.
- Follow [registration](../../app/pages/register.vue) for page requests. Chain `.then()`, `.catch()` and `.finally(() => this.loading = false)` directly from `useAxios().post(...)`. Return the router promise when redirecting after success. Build each [setup form](multistep.md) payload from its own `form_data`.
- Define `action` on the class with `normal`, `loading` and `done` labels. Use a getter when labels depend on the current step or channel. Bind the shared [Button](../../app/components/Button.vue) with `type="submit"`, `:loading`, `:action` and, where applicable, `:done`. Both loading and done disable the button.

## Backend errors

- For backend field errors, keep the keyed map for `this.form.setErrors(errors)` and pass a flat string list to `this.alert.setErrors(Object.values(errors).flat())`. The [Alert](../../app/components/Alert.vue) displays the summary. A general failure can use `this.alert.setErrors([message])`. Use [showFormErrors](../../app/utils/formErrors.ts) for Axios failures. The email login maps the backend identifier error to its email field.

See [Sanctum SPA authentication](authentication.md) for credential handling and expired sessions.
