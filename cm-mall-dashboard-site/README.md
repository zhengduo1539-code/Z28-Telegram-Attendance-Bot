# CM Mall Dashboard Site

This is the isolated frontend product folder for the CM Mall Owner, Admin and Agent workspaces.

## Entry points

- Owner: `/owner-dashboard/`
- Admin: `/admin-dashboard/`
- Agent: `/agent-dashboard/`

All three entry points serve this folder's `index.html`. The authenticated account role returned by the existing Support API determines the permitted navigation and role module. Opening the wrong role URL redirects to the correct role-specific URL after session validation.

## Structure

- `assets/css/`: design tokens, shared application components and responsive layout.
- `assets/js/core/`: API transport, authentication and safe DOM helpers.
- `assets/js/roles/`: role-specific navigation and workspace section definitions.
- `assets/js/modules/`: independent feature modules shared by roles where permitted.
- `assets/js/app.js`: application bootstrap, role routing, session lifecycle and shell.

Owner has team access management. Owner and Admin have work allocation and case-management controls. Agent sees their assigned customer work and the private Owner message thread. The API remains the authority for all role and conversation permissions; frontend visibility is not a security boundary.

## API and data

The frontend uses the same-origin `/api/support` route and the existing `x-admin-session` session header. It does not create a second login system, database, customer store, or API service. Message sends include a client-generated idempotency key to preserve the existing duplicate-send protection.

## Hosting

The folder is served by the existing `Z28-Telegram-Attendance-Bot` Render Web Service through the three static mounts registered in `artifacts/api-server/src/app.ts`. It is part of the existing GitHub repository. No Render service or repository is created for this project.

The separate `craigslist-mall-site/` folder and its Render Static Site are not used or modified by this dashboard. Keep future Owner/Admin/Agent frontend work inside this folder; only adjust the API server's static mount if the hosting path itself needs to change.

## Validation

Run:

```sh
node scripts/check-cm-mall-dashboard.mjs
pnpm --filter @workspace/api-server run build
```

The CI workflow performs the same dashboard syntax/import checks and builds the existing API server. Production deployment is managed separately from pull-request validation.
