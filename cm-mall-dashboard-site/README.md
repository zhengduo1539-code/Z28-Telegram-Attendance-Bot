# CM Mall Dashboard Site

This is the isolated frontend product folder for the CM Mall Owner, Admin and Agent workspaces.

## Entry points

- Owner: `/owner-dashboard/`
- Admin: `/admin-dashboard/`
- Agent: `/agent-dashboard/`

All three entry points serve this folder's `index.html`. After session validation, the authenticated role selects its own dashboard entry module and permitted navigation. Opening the wrong role URL redirects to the correct role-specific URL.

## Structure

- `assets/css/`: design tokens, shared application components and responsive layout.
- `assets/js/core/`: API transport, authentication and safe DOM helpers.
- `assets/js/dashboards/owner/`: Owner dashboard entry and navigation definition.
- `assets/js/dashboards/admin/`: Admin dashboard entry and navigation definition.
- `assets/js/dashboards/agent/`: Agent dashboard entry and navigation definition.
- `assets/js/modules/`: independent feature modules shared by roles where permitted.
- `assets/js/app.js`: application bootstrap, role routing, session lifecycle and shell.

Owner has team access management. Owner and Admin have work allocation and case-management controls. Agent sees assigned customer work and the private Owner message thread. Shared feature modules avoid duplicated code; the dashboard entry and navigation remain separated by role. The API is the authority for permissions, so frontend visibility is not a security boundary.

## API and data

The frontend uses the same-origin `/api/support` route and existing `x-admin-session` session header. It does not create a second login system, database, customer store or API service. Message sends include a client-generated idempotency key to preserve existing duplicate-send protection.

## Hosting

The folder is served by the existing `Z28-Telegram-Attendance-Bot` Render Web Service through the three static mounts registered in `artifacts/api-server/src/app.ts`. It remains in the existing GitHub repository. No Render service or repository is created for this project.

The separate `craigslist-mall-site/` folder and its Render Static Site are not used or modified. Keep future dashboard frontend work inside this folder; only adjust the API server static mount if the hosting path itself needs to change.

## Validation

Run:

```sh
node scripts/check-cm-mall-dashboard.mjs
pnpm --filter @workspace/api-server run build
```

The CI workflow performs dashboard syntax/import checks and builds the existing API server using the Render build toolchain. Production deployment is managed separately from pull-request validation.
