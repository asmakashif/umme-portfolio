# Local WhatsApp Business contact form

The local app sends contact form submissions through a Vite server endpoint. The Meta access token stays in the local server process and is never sent to the browser. The endpoint only accepts requests on localhost.

## Meta setup required

1. In Meta for Developers, set up a WhatsApp Business Platform app and add a registered sender phone number. Copy its **Phone Number ID**.
2. Create a system-user access token with the `whatsapp_business_messaging` permission.
3. In WhatsApp Manager, create and get approval for a message template named `portfolio_contact_notification` in `en_US`. Use this body, with one placeholder:

   ```text
   New portfolio enquiry:
   {{1}}
   ```

   Include a sample value for the placeholder when submitting the template. The site sends the visitor's name, email, phone, subject, and message as the value for `{{1}}`.

4. Copy `.env.local.example` to `.env.local`, then fill in the token and sender Phone Number ID. The destination is prefilled as `919164690169` (India country code plus the supplied number). Keep `.env.local` private; it is ignored by Git.
5. Restart the local app with `npm start` and submit a short contact message.

WhatsApp Business API requires an approved template for this notification flow. Until the token, sender ID, and approved template are configured, the form reports that the local API is not configured. This integration is local only; GitHub Pages does not expose the form or receive these secrets.
