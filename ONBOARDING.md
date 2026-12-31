# Farmer onboarding API

Web uses the configured Nuxt public API base. See [Sanctum SPA authentication](.ai/notes/authentication.md) for browser session handling.

## POST /api/register

Accept only firstname, lastname, email, phone, password and password_confirmation from Web. Validate and normalise both contacts. Create an unverified user without a farmer relationship. Return HTTP 201 with the UserResource under `user` and `verification_required` set to `email`. Registration must accept this request without a verification token, government ID, address or user type.

## Setup and invitations

This is the Web client's expected API contract. The sibling Server project still needs changes for these flows.

| Page | Request | Expected result |
| --- | --- | --- |
| Protected routes | `GET /api/user` | `{ user }` or HTTP 401 for guests |
| State dropdown | `GET /api/states` | `{ results: [{ id, text }], pagination: { more } }` |
| Area dropdown | `GET /api/states/{state}/areas` | Same format, limited to the selected state |
| Both setup forms | `POST /api/profile/setup` | `{ user }` with the saved `type` |
| Invite members | `POST /api/organization/invitations` | Accept `{ email }` for the signed-in user's organization. Send one invitation link per successful request. |
| Open invitation | `GET /api/organization/invitations/{id}` | `{ organization: { title } }` for the intended recipient |
| Accept invitation | `POST /api/organization/invitations/{id}/accept` | Add the verified recipient and return `{ user }` with `type: "organizational"` |

Both dropdowns send `search`, `number` (10) and `offset` (starting at 0).

## Setup payloads

The choice at `/setup` only selects a page. Both forms submit after the user enters their details. An address contains `street`, `city`, `state_id` and `area_id`. The server should validate the area against the selected state. Neither form collects government ID.

### Individual

```json
{
  "type": "individual",
  "address": { "street": "12 Farm Road", "city": "Ikeja", "state_id": "<state-id>", "area_id": "<area-id>" }
}
```

### Organization

```json
{
  "type": "organizational",
  "organization": {
    "title": "Example Farms",
    "cac": "RC-1234567",
    "email": "team@example.com",
    "phone": "+2348031234567",
    "website": "",
    "address": { "street": "12 Farm Road", "city": "Ikeja", "state_id": "<state-id>", "area_id": "<area-id>" }
  }
}
```

Only `website` is optional. Web accepts HTTP and HTTPS URLs. Return validation errors using nested keys such as `organization.email` and `organization.address.area_id`.

## Invitation links

Use `{WEB_APP_URL}/organization/accept?invitation={id}` in the email. Use a URL-safe invitation identifier containing letters, numbers, underscores or hyphens. Web retains the ID in the current tab during login, registration and contact verification. Viewing a link only previews the organization. Joining requires an explicit acceptance.

Server authorization should check the sender’s membership and permission to invite, the recipient’s verified email, the invitation’s validity and any existing membership before joining. Failed requests should return a user-facing JSON `message` or field `errors`. The client does not send an organization ID when inviting members.
