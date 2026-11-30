import mailer from "nodemailer";
import ejs from "ejs";
import path from "path";
import fs from "fs";
import SMTPPool from "nodemailer/lib/smtp-pool";

type templateProp = {
  url: string;
  userName: string;
  title: string;
  OTP: string;
  hour: number;
};

let mailTransporter:
  | mailer.Transporter<SMTPPool.SentMessageInfo, SMTPPool.Options>
  | undefined;
let templateFilePromise: Promise<string> | undefined;

export async function SendMailTemplate(
  email: string,
  template: templateProp
): Promise<SMTPPool.SentMessageInfo> {
  const user = process.env.AUTH_MAIL;
  const pass = process.env.AUTH_PASS;

  if (!user || !pass) {
    throw new Error("AUTH_MAIL and AUTH_PASS must be configured");
  }

  const transporter = (mailTransporter ??= mailer.createTransport({
    service: "gmail",
    secure: true,
    pool: true,
    maxConnections: 1,
    auth: { user, pass },
  }));

  if (!templateFilePromise) {
    templateFilePromise = fs.promises
      .readFile(
        path.join(process.cwd(), "src", "templates", "sendOTP-nodemailer.ejs"),
        "utf-8"
      )
      .catch((error: unknown) => {
        templateFilePromise = undefined;
        throw error;
      });
  }
  const templateFile = await templateFilePromise;
  const html = ejs.render(templateFile, template);

  return transporter.sendMail({
    from: user,
    to: email,
    subject: "Verification Code",
    html,
  });
}
