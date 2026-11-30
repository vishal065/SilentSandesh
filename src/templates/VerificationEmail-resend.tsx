interface VerificationEmailProps {
  username: string;
  otp: string;
}

export default function VerificationEmail({
  username,
  otp,
}: VerificationEmailProps) {
  return (
    <html lang="en" dir="ltr">
      <body
        style={{
          fontFamily: "Arial, Helvetica, sans-serif",
          color: "#333",
          lineHeight: 1.6,
        }}
      >
        <div style={{ display: "none", maxHeight: 0, overflow: "hidden" }}>
          Here&apos;s your verification code: {otp}
        </div>
        <h2>Hello {username},</h2>
        <p>
          Thank you for registering. Please use the following verification code
          to complete your registration:
        </p>
        <p style={{ fontSize: 22, fontWeight: "bold", letterSpacing: 2 }}>
          {otp}
        </p>
        <p>If you did not request this code, please ignore this email.</p>
      </body>
    </html>
  );
}
