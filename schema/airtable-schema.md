# Airtable Schema — PocketShield

Create a new Airtable base called `PocketShield` at https://airtable.com/create. Use these 5 tables exactly.

## Table: Users

| Field name | Field type | Notes |
| --- | --- | --- |
| user_id | Auto number | Primary field |
| chat_session_id | Single line text | The chat/webhook session id for this user |
| name | Single line text | From onboarding |
| phone | Phone number | From onboarding (used for activation) |
| plan | Single select | `early_access` |
| status | Single select | `trial` / `active` / `past_due` / `cancelled` |
| channel | Single line text | `web-chat` for MVP (where they came from: instagram/whatsapp/other) |
| instagram_handle | Single line text | For recruitment tracking |
| created_at | Created time | Auto |

## Table: Emails

| Field name | Field type | Notes |
| --- | --- | --- |
| email_id | Auto number | Primary field |
| user_id | Link to Users | Link record |
| email | Email | Validated on input |
| added_at | Created time | Auto |
| last_checked_at | Date | Updated by breach workflow |
| status | Single select | `active` / `removed` |

Cap enforced in workflow logic: **max 3 active emails per user**.

## Table: Checks

| Field name | Field type | Notes |
| --- | --- | --- |
| check_id | Auto number | Primary field |
| user_id | Link to Users | Link record |
| type | Single select | `breach` / `scam` / `redaction` / `digest` |
| result_summary | Long text | **Never full message content.** For scam: matched keywords/categories + reason. For redaction: counts only. |
| risk_level | Single select | `low` / `medium` / `high` (breach/scam only) |
| created_at | Created time | Auto |

## Table: Alerts

| Field name | Field type | Notes |
| --- | --- | --- |
| alert_id | Auto number | Primary field |
| user_id | Link to Users | Link record |
| type | Single select | `breach` / `digest` / `payment` |
| message_sent | Checkbox | Whether the chat message was delivered |
| sent_at | Date | When sent |

## Table: ScamLexicon (editable, drives Scam Shield scoring)

| Field name | Field type | Notes |
| --- | --- | --- |
| keyword | Single line text | e.g. `kyc` |
| category | Single select | e.g. `banking` / `government` / `lottery` / `courier` / `job` |
| weight | Number | Score contribution (default 1; higher = stronger signal) |
| is_active | Checkbox | Toggle on/off without deleting |

Edit this table live to tune false positives — workflow logic stays untouched.

---

## Click-by-click setup

1. Go to https://airtable.com/create and click **Add a base** → **Start from scratch** → name it `PocketShield`.
2. For each table above: create the table, then add fields with the exact types listed. Rename the default `Name` field to the primary field shown (e.g. `user_id`) and set it to **Auto number**.
3. For `Emails.user_id` (Link to Users): add a **Link to another record** field, select the Users table.
4. Create a view per module if you want quick dashboards: `All Users`, `Active`, `Trial ending`, `Recent Alerts`.
5. Get your credentials (needed later): open https://airtable.com/account → **Generate API key**. Note the **Base ID** from the API docs page of your base (the string starting with `app`).

> Save the API key + base ID to your password manager. They are used as n8n credentials / env vars only.