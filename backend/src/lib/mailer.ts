import nodemailer from "nodemailer";



const mailProvider = process.env.MAIL_PROVIDER ?? "google";
const mailUser = process.env.GOOGLE_SMTP_USER;
const mailPassword = process.env.GOOGLE_SMTP_APP_PASSWORD;
const mailFrom = process.env.MAIL_FROM ?? mailUser ?? "no-reply@driftmap.local";

const transporter =
  mailProvider === "google" && mailUser && mailPassword
    ? nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: mailUser,
          pass: mailPassword,
        },
      })
    : null;

export const isMailerReady = () => Boolean(transporter);

export const sendMail = async (params: {
  to: string;
  subject: string;
  text: string;
  html: string;
}) => {
  if (!transporter) {
    return false;
  }

  await transporter.sendMail({
    from: mailFrom,
    ...params,
  });

  return true;
};