import formData from "form-data";
import Mailgun from "mailgun.js";

const mg = new Mailgun(formData).client({
    username: 'api',
    key: process.env.MAILGUN_API_KEY,
    url: "https://api.eu.mailgun.net"
});

const DOMAIN = process.env.MAILGUN_DOMAIN;
const FROM = process.env.MAILGUN_FROM || 'no-reply@' + DOMAIN;

export async function sendMail({ to, subject, text, html }) {
    if (!to) throw new Error('sendMail: missing "to"');
    try {
        await mg.messages.create(DOMAIN, {
            from: FROM,
            to,
            subject,
            text: text || undefined,
            html: html || undefined,
        });
    } catch (err) {
        // Log and swallow so we don’t break main flow
        console.error('Mailgun error:', err?.message || err);
    }
}
