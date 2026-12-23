# Z28 Contact Desk (Telegram SCRM module)

This module is isolated under the existing Z28 API server. It does not create a new Render service or modify the Attendance Bot runtime.

## Current release status

This is the isolated foundation release, not a completed Telegram client. The workspace page and readiness endpoint are mounted, and a MongoDB-backed duplicate identity store has been added for the future authenticated client adapter. Telegram account login is deliberately disabled until the Telegram client engine and encrypted session lifecycle are implemented and verified.

Do not enter an OTP, Telegram password, or login code into this page. It does not collect credentials.

## Folder layout

- assets/ — dedicated SCRM UI assets.
- config.ts — reads only readiness flags; never returns environment-variable values.
- duplicate-store.ts — isolated contact-ID index and cross-account duplicate decision.
- index.ts — UI and API routers.

## Routes

- GET /telegram-scrm/ — SCRM workspace.
- GET /api/telegram-scrm/status — safe configuration readiness summary; returns booleans and missing key names only.

## Duplicate identity rule

A contact is marked as a duplicate only when the same Telegram user ID has been observed through more than one connected account inside the same workspace. Repeated messages from the same account do not make a contact a duplicate.

The store persists only:
- workspace owner Telegram user ID;
- contact Telegram user ID;
- connected account Telegram user IDs that have seen the contact;
- first-seen and last-seen timestamps;
- observation count and duplicate status.

Message bodies, OTPs, Telegram passwords, and raw authorization data are not stored by the duplicate index.

The collection is telegram_scrm_contact_identities. It has a separate name from all Z28 attendance, Telegram Bot, and Customer Support collections.

## Remaining activation prerequisites

1. Create an application at https://my.telegram.org/apps and obtain an API ID and API hash for this client. Keep both private.
2. Configure TELEGRAM_SCRM_API_ID and TELEGRAM_SCRM_API_HASH in the existing Render service's Environment page.
3. Generate a 32-byte base64 session-encryption key and configure it as TELEGRAM_SCRM_SESSION_KEY. Never commit it or send it in chat.
4. Complete and review the TDLib client adapter, account authorization, session encryption/decryption, logout/revocation, workspace authentication, and end-to-end tests before enabling account login.

The application name shown to users is Z28 Contact Desk. It is an independent third-party Telegram API client and is not affiliated with Telegram. Do not use Telegram's official logo or present this as an official Telegram product.
