import { Email } from "@convex-dev/auth/providers/Email";
import { Resend as ResendAPI } from "resend";

declare const process: { env: Record<string, string | undefined> };

const EMAIL_FROM = process.env.EMAIL_FROM ?? "Pantri <pantri@tochinweke.xyz>";
const EMAIL_LOGO_URL =
  process.env.EMAIL_LOGO_URL ?? "https://pantri.tochinweke.xyz/pantri-logo.png";

export const ResendOTP = Email({
  id: "resend-otp",
  apiKey: process.env.AUTH_RESEND_KEY,
  maxAge: 60 * 10,
  async generateVerificationToken() {
    const random = new Uint32Array(1);
    const limit = Math.floor(2 ** 32 / 1_000_000) * 1_000_000;

    do {
      crypto.getRandomValues(random);
    } while (random[0] >= limit);

    return String(random[0] % 1_000_000).padStart(6, "0");
  },
  async sendVerificationRequest({ identifier, provider, token }) {
    const resend = new ResendAPI(provider.apiKey);
    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to: [identifier],
      subject: "Your Pantri verification code",
      text: `Your Pantri verification code is ${token}. It expires in 10 minutes.`,
      html: renderOtpEmail({ token }),
    });

    if (error) {
      throw new Error(JSON.stringify(error));
    }
  },
});

function renderOtpEmail({ token }: { token: string }) {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:32px 16px;background:#0f0f0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#0f0f0f">
    <tr>
      <td align="center">
        <table width="400" align="center" style="width:400px;max-width:100%" cellpadding="0" cellspacing="0" role="presentation">
          <tr>
            <td style="padding:32px 24px;background:#ffffff;border-radius:12px;text-align:center">
              <img src="${EMAIL_LOGO_URL}" width="78" height="24" alt="Pantri" style="display:block;margin:0 auto 24px;border:0;outline:none" />
              <h1 style="margin:0 0 8px;font-size:20px;font-weight:600;color:#171717">Your Pantri code</h1>
              <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#525252">Enter this code in the Pantri app to continue.</p>
              <p style="margin:0 0 24px;font-size:32px;line-height:1;font-weight:700;letter-spacing:0.3em;color:#171717">${token}</p>
              <p style="margin:0;font-size:12px;line-height:1.5;color:#737373">This code expires in 10 minutes and can only be used once. If you did not request this, you can safely ignore it.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
