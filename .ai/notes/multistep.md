# Multi-step forms and nested data

[AI guide](../README.md) · [Application map](application.md) · [Form handling](forms.md)

User preference — keep setup on separate pages with inline templates and existing components. [Setup](../../app/pages/setup.vue) selects the path. [Individuals](../../app/pages/individual/address.vue) enter only their home address, then go to the dashboard. The [organization form](../../app/pages/organization/create.vue) collects name, CAC, email, phone, optional website and address. [Email invitations](../../app/pages/organization/invite.vue) are optional and lead to a separate [acceptance page](../../app/pages/organization/accept.vue). See the [Web API contract](../../ONBOARDING.md).

In [`app/components/AddressFields.vue`](../../app/components/AddressFields.vue), the local model is `form_data.state_id`. The validation path is `address.state_id` or `organization.address.state_id`. DOM ids distinguish personal and business sections. Render both setup forms immediately. Use Select2 AJAX for server-side search and pagination through the Laravel Select helper. Changing state clears `area_id` and remounts the dependent select with the new state endpoint.

See [submission and feedback](submission.md) for single-request forms.
