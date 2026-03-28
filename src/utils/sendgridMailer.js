// In test mode, skip real SendGrid calls
if (process.env.VITEST === 'true') {
  module.exports = { sendEmail: async () => ({ success: true }) };
  return;
}

const sendEmail = async ({ to, subject, html }) => {
  const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;

  if (!SENDGRID_API_KEY) {
    throw new Error("SENDGRID_API_KEY is not defined in environment variables");
  }

  const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SENDGRID_API_KEY}`,
    },
    body: JSON.stringify({
      personalizations: [
        {
          to: [{ email: to }],
        },
      ],
      from: {
        email: "aadityasigdel953@gmail.com",
        name: "ResolveNow",
      },
      subject: subject,
      content: [
        {
          type: "text/html",
          value: html,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    console.error("SendGrid Error Response:", JSON.stringify(errorData, null, 2));
    throw new Error(errorData.errors?.[0]?.message || "Failed to send email via SendGrid");
  }

  return { success: true };
};

module.exports = { sendEmail };
