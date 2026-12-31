# Naming conventions

[AI guide](../README.md) · [Application map](application.md) · [Form handling](forms.md)

## Explicit preference

Match the component class to the filename stem exactly. For example, [`app/pages/login.vue`](../../app/pages/login.vue) declares `login` and [`app/components/InputField.vue`](../../app/components/InputField.vue) declares `InputField`. See [Vue conventions](conventions.md).

Use `type` for the user’s farming classification throughout Web, including the store and API payloads. The enum is `Type` in [User.ts](../../app/models/User.ts).

## Observed patterns

- Keep API spelling intact. Examples include `firstname`, `lastname`, `type` and `state_id`. Local multiword data and getters often use snake_case, such as `form_data` and `options_area`. Methods use camelCase, including `onSubmit`, `onStateChanged` and `messageChanged`.
- Use PascalCase model types and enums in [`app/models`](../../app/models), uppercase enum members and API values such as `Type.ORGANIZATIONAL = 'organizational'`. See [`app/models/User.ts`](../../app/models/User.ts). Composables use `useXxx` and the user store exports `useUserStore` from [`app/stores/user.ts`](../../app/stores/user.ts).

- Pair a base control with its validated wrapper, as in [`app/components/Input.vue`](../../app/components/Input.vue) and [`app/components/InputField.vue`](../../app/components/InputField.vue). Use [nested validation paths](multistep.md) for repeated address sections.
