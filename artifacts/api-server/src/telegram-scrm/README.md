# Z28 Contact Desk — Telegram SCRM

This is a separate SCRM module inside the existing Z28 API server. It uses the existing Render Web Service and existing MongoDB URI; it does not create a second repository or service and does not change the Attendance Bot's collections or runtime.

## Implemented in this release

- Owner-only Contact Desk password login with a signed, 12-hour HttpOnly, Secure-on-Render, SameSite=Strict cookie.
- Same-origin checks for all state-changing API requests and per-IP throttling for password and Telegram login requests.
- Telegram user-account authorization through Teleproto 1.237.0, an independent MTProto client library that connects using Telegram API credentials. It is not a Telegram-owned application or official website.
- Phone-number login, Telegram login-code challenge, two-step verification password challenge and Telegram email-verification callbacks. New account sign-up is not enabled.
- Multiple connected Telegram accounts shown by Telegram user ID.
- Private one-to-one conversations, text-message history and one-to-one text sending.
- Incoming private messages are observed in memory and the sender's Telegram ID is recorded in the workspace-wide duplicate index.
- Telegram profile photos in the inbox, with a red duplicate marker layered over the avatar when that Telegram user ID has been seen through more than one connected account. Profile photos are kept in a bounded process-memory cache (100 entries, 512 KiB per photo) for five minutes only.
- Logout/revoke support for a selected Telegram account.
- Encrypted server-side Telegram sessions using AES-256-GCM. The database stores ciphertext, IV and authentication tag, never a clear StringSession.

## Isolated MongoDB collections

- `telegram_scrm_accounts` — account metadata and AES-256-GCM encrypted Telegram sessions.
- `telegram_scrm_contact_identities` — sender Telegram IDs, connected account IDs and first/last-seen times used for duplicate detection.

No message bodies, login codes or two-step verification passwords are stored in either collection. Telegram session values are never returned by the API and are never stored in browser localStorage or sessionStorage.

The SCRM module does not use or delete Z28 Attendance Bot collections, Customer Support collections, or existing bot data.

## Render environment

Keep the existing `MONGODB_URI`. Add these private values to the existing Z28 Render service:

| Key | Required value |
|---|---|
| `TELEGRAM_SCRM_API_ID` | Numeric API ID created at https://my.telegram.org/apps |
| `TELEGRAM_SCRM_API_HASH` | API hash from the same Telegram application |
| `TELEGRAM_SCRM_SESSION_KEY` | Base64-encoded 32-byte random key |
| `TELEGRAM_SCRM_ACCESS_PASSWORD` | Owner password, at least 16 characters |
| `TELEGRAM_SCRM_COOKIE_SECRET` | Random secret, at least 32 characters |

Generate the session key with `openssl rand -base64 32`. Generate a separate cookie secret with `openssl rand -hex 32`. Set the owner password privately in Render. Do not commit these values, put them in chat, paste them into issue comments or expose them in logs.

**Keep the session encryption key stable.** Changing it makes previously stored encrypted Telegram sessions undecryptable; accounts would need to be authorized again. Back up the key securely outside the repository.

## Routes

- `GET /telegram-scrm/` — private Contact Desk UI.
- `GET /api/telegram-scrm/status` — safe configuration-readiness summary; no secret values.
- `POST /api/telegram-scrm/auth/login` and `POST /api/telegram-scrm/auth/logout`.
- `GET /api/telegram-scrm/accounts`.
- `POST /api/telegram-scrm/accounts/login` — start phone authorization.
- `GET /api/telegram-scrm/accounts/login/:attemptId` and `POST .../:attemptId/submit` — challenge polling and one-time input.
- `GET /api/telegram-scrm/accounts/:accountId/dialogs`.
- `GET/POST /api/telegram-scrm/accounts/:accountId/dialogs/:peerId/messages`.
- `DELETE /api/telegram-scrm/accounts/:accountId` — revoke the Telegram session before removing its local record.
- `GET /api/telegram-scrm/duplicates`.

## Current scope and limitations

This first connected release focuses on private one-to-one chats and text messages. Group/channel inbox views, media transfer, QR authorization, contact-photo retrieval, browser push updates and historical backfill of old contacts are not included yet. Duplicate status is built from incoming private-message observations after an account connects; it is not a full scan of all historical chats.

The UI is an independent third-party client using Telegram's MTProto API. It does not embed or alter web.telegram.org and must not be presented as an official Telegram product.
