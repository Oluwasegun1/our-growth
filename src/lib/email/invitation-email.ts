import { getServerEnv } from "@/lib/env";

export interface SendInvitationEmailParams {
  toEmail: string;
  inviterName: string;
  workspaceName: string;
  inviteUrl: string;
  expiresAtIso: string;
  personalNote?: string | null;
}

export interface EmailDeliveryStatus {
  providerConfigured: boolean;
  sent: boolean;
  errorMessage?: string;
  setupInstructions?: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildInvitationEmailContent(params: SendInvitationEmailParams): {
  subject: string;
  html: string;
  text: string;
} {
  const formattedExpiry = new Date(params.expiresAtIso).toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    },
  );

  const subject = `${params.inviterName} invited you to share "${params.workspaceName}" on Our Growth`;

  const noteBlockHtml = params.personalNote
    ? `<blockquote style="margin: 20px 0; padding: 14px 16px; border-left: 3px solid #A4512F; background-color: #F3EFE8; border-radius: 6px; font-family: Georgia, serif; font-style: italic; color: #221F2E;">&ldquo;${escapeHtml(params.personalNote)}&rdquo;</blockquote>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="en">
  <body style="margin: 0; padding: 32px 16px; background-color: #FAF7F2; color: #221F2E; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6;">
    <div style="max-width: 540px; margin: 0 auto; background-color: #FFFFFF; border: 1px solid #E7E1D8; border-radius: 12px; padding: 32px;">
      <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #898393; font-weight: 600;">
        Our Growth · Growing Together, Building Intentionally
      </p>
      <h1 style="margin: 0 0 16px; font-family: Georgia, serif; font-size: 26px; font-weight: 500; color: #221F2E; line-height: 1.25;">
        ${escapeHtml(params.inviterName)} invited you to join ${escapeHtml(params.workspaceName)}
      </h1>
      <p style="margin: 0 0 16px; font-size: 15px; color: #625D70;">
        Our Growth is a calm, private personal development notebook for two partners. Accepting this invitation connects you to your shared workspace so you can collaborate on shared goals, activities, reading, savings plans, and weekly reflections — while keeping each person&rsquo;s private records completely private.
      </p>
      ${noteBlockHtml}
      <div style="margin: 28px 0;">
        <a href="${escapeHtml(params.inviteUrl)}" style="display: inline-block; background-color: #3B3A7A; color: #FFFFFF; text-decoration: none; font-size: 15px; font-weight: 600; padding: 12px 22px; border-radius: 8px;">
          Accept invitation
        </a>
      </div>
      <p style="margin: 0 0 8px; font-size: 13px; color: #625D70;">
        This secure invitation expires on <strong>${escapeHtml(formattedExpiry)}</strong> and can only be accepted by <strong>${escapeHtml(params.toEmail)}</strong>.
      </p>
      <p style="margin: 16px 0 0; padding-top: 16px; border-top: 1px solid #E7E1D8; font-size: 12px; color: #898393; word-break: break-all;">
        If the button above does not open, copy and paste this link into your browser:<br />
        ${escapeHtml(params.inviteUrl)}
      </p>
    </div>
  </body>
</html>`;

  const text = [
    "OUR GROWTH — Growing Together, Building Intentionally",
    "",
    `${params.inviterName} invited you to join "${params.workspaceName}" on Our Growth.`,
    "",
    "Accepting this invitation gives you access to your shared workspace for shared goals, scheduled activities, projects, and savings plans, while keeping personal records private.",
    params.personalNote ? `\nMessage from ${params.inviterName}: "${params.personalNote}"\n` : "",
    `Accept your invitation: ${params.inviteUrl}`,
    "",
    `Expires on ${formattedExpiry}. Valid only for ${params.toEmail}.`,
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, text };
}

export async function sendWorkspaceInvitationEmail(
  params: SendInvitationEmailParams,
): Promise<EmailDeliveryStatus> {
  if (typeof window !== "undefined") {
    throw new Error("sendWorkspaceInvitationEmail is server-only.");
  }

  const { RESEND_API_KEY, EMAIL_FROM } = getServerEnv();

  if (!RESEND_API_KEY || !EMAIL_FROM) {
    return {
      providerConfigured: false,
      sent: false,
      setupInstructions:
        "No email provider is configured yet. Set RESEND_API_KEY and EMAIL_FROM in .env.local to dispatch branded invitation emails automatically. No email was sent — share the secure one-time invitation link below directly with your partner.",
    };
  }

  const { subject, html, text } = buildInvitationEmailContent(params);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: [params.toEmail],
        subject,
        html,
        text,
      }),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => "");
      return {
        providerConfigured: true,
        sent: false,
        errorMessage: `Email provider returned ${response.status}${
          errBody ? `: ${errBody.slice(0, 160)}` : ""
        }. Share the invitation link manually.`,
      };
    }

    return {
      providerConfigured: true,
      sent: true,
    };
  } catch (err) {
    return {
      providerConfigured: true,
      sent: false,
      errorMessage:
        err instanceof Error
          ? `Could not reach email provider (${err.message}). Share the invitation link manually.`
          : "Could not reach email provider. Share the invitation link manually.",
    };
  }
}
