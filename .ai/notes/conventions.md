# Vue conventions

[AI guide](../README.md) · [Application map](application.md) · [Form handling](forms.md)

## Explicit Vue preferences

Use TypeScript class components with `vue-facing-decorator` and `export default toNative(ClassName)`. Keep each decorator on its own line immediately above its declaration. Match the filename stem exactly, including case. Use `class login` in `login.vue` and `class InputField` in `InputField.vue`. Avoid introducing Composition API components or `<script setup>` unless the project explicitly overrides this preference.

Write fixed choices directly in the Vue template, especially when there are fewer than 10. Give each option its own markup, label and description, as in [setup.vue](../../app/pages/setup.vue). Keep loops for dynamic data such as submitted invitations.

Keep static SVG icons and illustrations in [app/assets/images](../../app/assets/images/) and reference them with `<img>` in Vue templates. Reuse the same asset wherever the artwork repeats.

User preference — keep the four model pages separate. See Farm [group](../../app/pages/farm/group.vue), [create](../../app/pages/farm/create.vue), [single](../../app/pages/farm/[farm]/single.vue) and [update](../../app/pages/farm/[farm]/update.vue). Use [Datatable.vue](../../app/components/Datatable.vue) on group pages with the singular table endpoint, such as `/farm/table`. Use [LocationField](../../app/components/LocationField.vue) to place a farm pin. Nest [Plot pages](../../app/pages/farm/[farm]/plot/) under the farm and use [ShapefileField](../../app/components/ShapefileField.vue) for a plot polygon. Owners and members of the owning organization can edit. Directly assigned users can view.

## Patterns to follow in neighbouring code

- Put the template first, followed by `<script lang="ts">` and any existing style block. Preserve SCSS and its scoping. Use single quotes and omit trailing semicolons. Prettier specifies tabs, EditorConfig specifies spaces. Match the surrounding file and avoid unrelated formatting.
- Use lowercase route filenames in [`app/pages`](../../app/pages) and PascalCase for reusable components and templates. Import shared components via `@/components` on pages and use relative imports for siblings. Login explicitly registers components in `@Component({ components: { ... } })`. Registration only registers Auth.
- Use typed `readonly` members for `@Prop`, `@Ref` and `@Setup`. Use `@Model` for the writable binding. Derive values with getters and use watchers for side effects. Keep existing composable integrations inside the class, as in `Form.vue`.
- See [naming conventions](naming.md) for state, event handlers and model types.
- For auth pages use `Auth` from [`app/templates/Auth.vue`](../../app/templates/Auth.vue), its `#heading` and `#banner` slots, and the default slot for content. Compose the responsive Bootstrap grid with `Row` and `Col`. Use `NuxtLink` for links and `this.$router.replace(...)` where a completed step should leave history.
