import { prisma } from "../lib/prisma.js";
import { isMailerReady, sendMail } from "../lib/mailer.js";

const appBaseUrl = (process.env.APP_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export class SubscriptionServiceError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

const buildSubscriptionConfirmationEmail = (email: string) => {
  const dashboardUrl = `${appBaseUrl}/dashboard`;
  const signInUrl = `${appBaseUrl}/auth/sign-in`;

  return {
    subject: "You’re subscribed to DriftMap updates",
    text:
      `Thank you for subscribing to DriftMap updates.\n\n` +
      `Hi ${email},\n\n` +
      `You will now receive product updates, release highlights, and practical API reliability insights.\n\n` +
      `Open DriftMap dashboard: ${dashboardUrl}\n` +
      `Sign in to your account: ${signInUrl}\n\n` +
      `If you did not request this subscription, you can ignore this email.\n\n` +
      `DriftMap Team`,
    html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <title>DriftMap subscription confirmed</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f3f6fb;color:#0f172a;font-family:Inter,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f6fb;padding:28px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
            <tr>
              <td style="padding:0 0 14px 0;text-align:center;">
                <span style="display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:10px;background:#06b6d4;color:#0f172a;font-weight:700;font-size:14px;line-height:34px;">DM</span>
                <span style="display:block;margin-top:8px;font-size:18px;font-weight:700;color:#0f172a;letter-spacing:0.2px;">DriftMap</span>
              </td>
            </tr>
            <tr>
              <td style="background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;padding:28px 24px;box-shadow:0 8px 24px rgba(15,23,42,0.06);">
                <p style="margin:0 0 14px 0;font-size:14px;line-height:22px;color:#334155;">Hi ${email},</p>
                <h1 style="margin:0 0 12px 0;font-size:24px;line-height:32px;color:#0f172a;font-weight:700;">Thank you for subscribing</h1>
                <p style="margin:0 0 18px 0;font-size:14px;line-height:22px;color:#334155;">
                  Your DriftMap subscription is now active. You’ll receive product updates, release highlights,
                  and practical API reliability guidance.
                </p>

                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px 0;">
                  <tr>
                    <td style="padding:0;">
                      <table role="presentation" cellpadding="0" cellspacing="0">
                        <tr>
                          <td align="center" style="border-radius:10px;background:#06b6d4;">
                            <a href="${dashboardUrl}" style="display:inline-block;padding:12px 18px;font-size:14px;font-weight:700;line-height:20px;color:#0f172a;text-decoration:none;">Open DriftMap Dashboard</a>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 8px 0;font-size:13px;line-height:20px;color:#64748b;">
                  Already have an account? <a href="${signInUrl}" style="color:#0891b2;text-decoration:none;font-weight:600;">Sign in</a>
                </p>
                <p style="margin:0;font-size:13px;line-height:20px;color:#64748b;">
                  If you didn’t request this, you can safely ignore this email.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 8px 0 8px;text-align:center;">
                <p style="margin:0 0 5px 0;font-size:11px;line-height:16px;color:#94a3b8;">DriftMap · API Drift Monitoring</p>
                <p style="margin:0 0 5px 0;font-size:11px;line-height:16px;color:#94a3b8;">Questions? Reply to this email for support.</p>
                <p style="margin:0;font-size:11px;line-height:16px;color:#94a3b8;">© ${new Date().getFullYear()} DriftMap. All rights reserved.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`,
    previewMessage:
      "Thank you for subscribing to DriftMap. Your product update emails are now enabled.",
    recipient: email,
  };
};

export const subscribeForUpdates = async (input?: {
  email?: string;
  source?: string;
}) => {
  const payload = input ?? {};
  const email = payload.email?.trim().toLowerCase();
  const source = payload.source?.trim().slice(0, 64) || "landing-cta";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new SubscriptionServiceError("A valid email is required.", 400);
  }

  const existingSubscriber = await prisma.newsletterSubscriber.findUnique({
    where: { email },
  });

  if (existingSubscriber) {
    return {
      message:
        "You are already subscribed to DriftMap updates. We will keep sharing product updates and related insights.",
      emailSent: false,
      alreadySubscribed: true,
    };
  }

  await prisma.newsletterSubscriber.create({
    data: {
      email,
      source,
    },
  });

  let emailSent = false;

  if (isMailerReady()) {
    const emailPayload = buildSubscriptionConfirmationEmail(email);
    try {
      await sendMail({
        to: emailPayload.recipient,
        subject: emailPayload.subject,
        text: `${emailPayload.previewMessage}\n\n${emailPayload.text}`,
        html: `<p style="display:none;max-height:0;overflow:hidden;opacity:0;">${emailPayload.previewMessage}</p>${emailPayload.html}`,
      });
      emailSent = true;
    } catch {
      emailSent = false;
    }
  }

  return {
    message:
      "Thank you for subscribing to DriftMap. You will receive product updates and related information in your inbox.",
    emailSent,
    alreadySubscribed: false,
  };
};
