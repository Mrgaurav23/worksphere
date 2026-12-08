import nodemailer from "nodemailer";

interface SendInvitationEmailInput {
  to: string;
  organizationName: string;
  inviterName: string;
  role: string;
  token: string;
  expiresAt: Date;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function getInvitationEmailContent(input: SendInvitationEmailInput) {
  const webAppUrl = process.env.WEB_APP_URL;

  if (!webAppUrl) {
    throw new Error("EMAIL_CONFIGURATION_MISSING");
  }

  const invitationUrl =
    `${webAppUrl.replace(/\/$/, "")}/accept-invitation?token=${encodeURIComponent(input.token)}`;

  const organizationName = escapeHtml(input.organizationName);
  const inviterName = escapeHtml(input.inviterName);
  const role = escapeHtml(input.role);
  const safeUrl = escapeHtml(invitationUrl);

  return {
    subject: `Invitation to join ${input.organizationName} on WorkSphere`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#222">
        <h2>You're invited to WorkSphere!</h2>
        <p><strong>${inviterName}</strong> invited you to join
        <strong>${organizationName}</strong>.</p>
        <p>Your assigned role: <strong>${role}</strong></p>
        <p>This invitation expires on ${input.expiresAt.toUTCString()}.</p>
        <a href="${safeUrl}"
           style="display:inline-block;padding:12px 22px;background:#2563eb;color:white;text-decoration:none;border-radius:6px">
          Accept Invitation
        </a>
        <p style="margin-top:24px;font-size:13px;color:#666">
          If you were not expecting this invitation, you can ignore this email.
        </p>
      </div>
    `,
  };
}

async function sendWithResend(
  input: SendInvitationEmailInput,
  content: ReturnType<typeof getInvitationEmailContent>
) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    throw new Error("RESEND_CONFIGURATION_MISSING");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: content.subject,
      html: content.html,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Resend email error:", errorText);
    throw new Error("INVITATION_EMAIL_DELIVERY_FAILED");
  }

  return response.json();
}

async function sendWithGmail(
  input: SendInvitationEmailInput,
  content: ReturnType<typeof getInvitationEmailContent>
) {
  const gmailUser = process.env.GMAIL_USER;
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;

  if (!gmailUser || !gmailAppPassword) {
    throw new Error("GMAIL_CONFIGURATION_MISSING");
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    requireTLS: true,
    auth: {
      user: gmailUser,
      pass: gmailAppPassword.replace(/\s/g, ""),
    },
  });

  return transporter.sendMail({
    from: {
      name: "WorkSphere",
      address: gmailUser,
    },
    to: input.to,
    subject: content.subject,
    html: content.html,
  });
}

export async function sendInvitationEmail(
  input: SendInvitationEmailInput
) {
  const content = getInvitationEmailContent(input);
  const provider = process.env.EMAIL_PROVIDER || "resend";

  switch (provider.toLowerCase()) {
    case "resend":
      return sendWithResend(input, content);

    case "gmail":
      return sendWithGmail(input, content);

    default:
      throw new Error("UNSUPPORTED_EMAIL_PROVIDER");
  }
}
