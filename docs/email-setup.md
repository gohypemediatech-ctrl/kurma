# Transactional email

The server uses Nodemailer and Hostinger SMTP. Configure these private environment variables locally and in the deployment environment:

| Variable | Value |
| --- | --- |
| `SMTP_HOST` | `smtp.hostinger.com` |
| `SMTP_PORT` | `465` (TLS) |
| `SMTP_USER` | `info@kurmaluxury.com` |
| `SMTP_PASSWORD` | Info mailbox password |
| `SMTP_SUPPORT_USER` | `support@kurmaluxury.com` |
| `SMTP_SUPPORT_PASSWORD` | Support mailbox password |

Keep passwords in environment settings, never in source control or `NEXT_PUBLIC_*` variables. Restart the server after changing them. Local `.env` is ignored by Git; it is not automatically included in a deployment.

Order confirmations are sent from info after saving a cash-on-delivery order or verifying a captured Razorpay payment. Replies go to support. An atomic payment-status update prevents concurrent/repeated verification requests from sending multiple confirmations. Pending online orders do not receive confirmations.

Contact inquiries are saved to the database, then emailed from support to the support inbox with the visitor as Reply-To. The form reports submission failures instead of displaying a success message.

Email runs through Next.js `after()`. SMTP failures are logged with the order/inquiry reference and error code, without credentials or message contents. Saved orders and inquiries remain successful. There is no durable email queue or automatic retry; failed deliveries require manual follow-up. SMTP acceptance does not guarantee inbox placement.

Validation: `npx tsc --noEmit`. Mailbox authentication can be checked using Nodemailer's `verify()` without sending a message.

Provider settings: https://www.hostinger.com/support/1575756-how-to-get-email-account-configuration-details-for-hostinger-email/
