# Fields and validation

User preference — keep [Phone.vue](../../app/components/Phone.vue) free of visible labels so the international dialing control has room. Use the label prop for the input’s accessible name.

[AI guide](../README.md) · [Application map](application.md) · [Form handling](forms.md)

1. Declare rules on the field. Register shared rules in `setValidators()` in [`app/ts/form.ts`](../../app/ts/form.ts). Registration uses `required|email`, `required|phone`, `required|password` and `required|confirmed:@password`. Login only requires presence. CAC numbers use `required|cac` for `RC-` followed by exactly seven digits. Verification uses `required|numeric|length:6`.
2. Follow [`app/components/InputField.vue`](../../app/components/InputField.vue) when adding a similar wrapper. It connects vee-validate through `@Setup` and `useField`, syncs the model, derives Bootstrap validity classes after interaction or validation, and renders `Errors` in the input's error slot. Keep page code free of duplicate field validation.

See [submission and feedback](submission.md) for invalid submissions and server errors.
