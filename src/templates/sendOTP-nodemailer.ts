import mailer from "nodemailer";
import ejs from "ejs";
import path from "path";
import fs from "fs";
import SMTPTransport from "nodemailer/lib/smtp-transport";
// import { fileURLToPath } from "url";

type templateProp = {
  url: string;
  userName: string;
  title: string;
  OTP: string;
  hour: number;
};

export async function SendMailTemplate(
  email: string,
  template: templateProp
): Promise<SMTPTransport.SentMessageInfo> {
  const user = process.env.AUTH_MAIL;
  const pass = process.env.AUTH_PASS;

  if (!user || !pass) {
    throw new Error("AUTH_MAIL and AUTH_PASS must be configured");
  }

  const mailtransporter: mailer.Transporter<
    SMTPTransport.SentMessageInfo,
    SMTPTransport.Options
  > = mailer.createTransport({
    service: "gmail",
    secure: true,
    auth: { user, pass },
  });

  const absolutePath = path.join(
    process.cwd(),
    "src",
    "templates",
    "sendOTP-nodemailer.ejs"
  );
  const templateFile = fs.readFileSync(absolutePath, "utf-8");
  const html = ejs.render(templateFile, template);

  return mailtransporter.sendMail({
    from: user,
    to: email,
    subject: "Verification Code",
    html,
  });
}
