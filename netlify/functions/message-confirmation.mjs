/* Sends a short confirmation email to whoever fills out the "Send a message"
   form on chippewa.io, so they know their details came through.

   Runs automatically when Netlify verifies a form submission (spam that
   Netlify filters out never triggers it). Emails go out through Resend
   (https://resend.com) from tyler@chippewa.io.

   Settings (Netlify > Project configuration > Environment variables,
   scope must include Functions):
     RESEND_API_KEY      required. Until it's set, the form still works and
                         Tyler still gets Netlify's notification; only the
                         confirmation email is skipped.
     CONFIRMATION_FROM   optional, defaults to "Tyler Cohoon <tyler@chippewa.io>"

   The email never repeats what the visitor typed (only a cleaned-up first
   name), so the form can't be used to send someone else spam. */

const FORM_NAME = "message";
const BOOKING_URL = "https://calendly.com/chippewa/intro-call";

export default {
  async formSubmitted(event) {
    const data = event.data || {};

    // Only answer the "Send a message" form.
    const formName = data["form-name"] || data.form_name;
    if (formName && formName !== FORM_NAME) return;

    const to = String(data.email || "").trim();
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(to) || to.length > 200) {
      console.log("Confirmation skipped: no usable email address.");
      return;
    }

    const apiKey = Netlify.env.get("RESEND_API_KEY");
    if (!apiKey) {
      console.warn("Confirmation skipped: RESEND_API_KEY is not set.");
      return;
    }
    const from = Netlify.env.get("CONFIRMATION_FROM") || "Tyler Cohoon <tyler@chippewa.io>";

    const first = firstName(data.name);
    const { subject, text, html } = buildEmail(first);

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: "tyler@chippewa.io",
        subject,
        text,
        html,
      }),
    });

    if (!res.ok) {
      // Logged in Netlify > Logs > Functions. Tyler still has the submission.
      console.error(`Confirmation email failed: ${res.status} ${await res.text()}`);
      return;
    }
    console.log("Confirmation email sent.");
  },
};

// First word of the name, letters only, so nothing else from the form
// (links, long text) ends up in the email. Falls back to "there".
function firstName(name) {
  const word = String(name || "").trim().split(/\s+/)[0] || "";
  const clean = word.replace(/[^\p{L}'\-]/gu, "").slice(0, 30);
  if (!clean || clean.length !== word.length) return "there";
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function buildEmail(first) {
  const subject = "Thanks for reaching out";

  const text = `Hi ${first},

Thanks so much for reaching out through chippewa.io. Your message came through just fine, and I'll write back personally, usually within one business day.

If anything else comes to mind in the meantime, you're welcome to reply right to this email. And if you'd ever like to talk things through live, you can grab a time for a free 30-minute intro call here:
${BOOKING_URL}

Talk soon,
Tyler

Tyler Cohoon
Chippewa LLC
Apple device management, IT automation and AI integrations
https://chippewa.io

(This is a quick automatic note so you know your message arrived. My reply will come from me, not a robot.)
`;

  const p = 'style="margin:0 0 16px"';
  const html = `<!doctype html>
<html><body style="margin:0;padding:24px;background:#F6F7F9">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #E2E6EC;border-radius:12px;padding:28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;font-size:16px;line-height:1.6;color:#0E1726">
<p ${p}>Hi ${first},</p>
<p ${p}>Thanks so much for reaching out through chippewa.io. Your message came through just fine, and I'll write back personally, usually within one business day.</p>
<p ${p}>If anything else comes to mind in the meantime, you're welcome to reply right to this email. And if you'd ever like to talk things through live, you can <a href="${BOOKING_URL}" style="color:#0B6767">grab a time for a free 30-minute intro call</a>.</p>
<p ${p}>Talk soon,<br>Tyler</p>
<p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #E2E6EC;font-size:14px;color:#4A5568">Tyler Cohoon<br>Chippewa LLC<br>Apple device management, IT automation and AI integrations<br><a href="https://chippewa.io" style="color:#0B6767">chippewa.io</a></p>
<p style="margin:16px 0 0;font-size:13px;color:#6B7686">This is a quick automatic note so you know your message arrived. My reply will come from me, not a robot.</p>
</div>
</body></html>`;

  return { subject, text, html };
}
