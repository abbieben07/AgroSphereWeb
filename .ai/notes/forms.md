# Form handling

[AI guide](../README.md) · [Application map](application.md) · [Vue conventions](conventions.md)

Reviewed 2026-12-29. Start with [`app/pages/login.vue`](../../app/pages/login.vue) and [`app/pages/register.vue`](../../app/pages/register.vue) for single-page forms. See [setup](multistep.md) for separate route-level forms. The [review findings](findings.md) distinguish incomplete wiring from patterns to reuse.

User preference — for simple navigation choices like [setup](../../app/pages/setup.vue), use [Radio](../../app/components/Radio.vue) with local state named `type` on the setup page and a native HTML button. Skip the native `<form>`, Form and validated field wrappers when the choice only controls navigation.

## Page and field responsibilities

1. The page owns `form_data`, initialized with the expected API keys, plus separate UI state such as `loading`, `done` and `message`. Keep feedback in the Auth banner. Bind `<Form ref="form" @submit="onSubmit">` and `<Alert ref="alert" class="alert-danger" />` to typed class refs.
2. Use the appropriate validated wrapper, such as `InputField`, `PasswordField`, `PhoneField`, `CodeField` or `SelectField`. For simple fields align the DOM id, validation name and model key. Keep meaningful labels and autocomplete attributes.

```vue
<InputField id="email" name="email" v-model="form_data.email" label="Email" rules="required|email" autocomplete="email" type="email" />
```

```ts
@Ref('form')
readonly form!: InstanceType<typeof Form>

@Ref('alert')
readonly alert!: InstanceType<typeof Alert>
```

## Follow the data

1. [Fields and validation](validation.md) explains how input values and rules reach the shared form.
2. [Submission and feedback](submission.md) covers the emitted payload, request lifecycle, button states and errors.
3. [Multi-step forms](multistep.md) explains when the page needs to assemble the final payload from accumulated values.
