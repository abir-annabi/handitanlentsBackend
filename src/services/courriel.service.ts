import nodemailer from "nodemailer";
import { env } from "../config/env";

export class CourrielService {
  private transporteur = env.smtpHost
    ? nodemailer.createTransport({
        host: env.smtpHost,
        port: env.smtpPort,
        secure: env.smtpSecure,
        auth: env.smtpUser ? { user: env.smtpUser, pass: env.smtpPass } : undefined,
      })
    : nodemailer.createTransport({
        jsonTransport: true,
      });

  async envoyerCourrielActivation(email: string, nom: string, token_activation: string) {
    const lienActivation = `${env.frontendUrl}/activer?token=${token_activation}`;

    const info = await this.transporteur.sendMail({
      from: env.emailFrom,
      to: email,
      subject: "Activation de votre compte HandiTalents",
      html: `
        <div style="font-family: Arial, sans-serif; color: #1f2937;">
          <h2>Activation de compte</h2>
          <p>Bonjour ${nom},</p>
          <p>Votre demande a ete approuvee. Veuillez activer votre compte en cliquant sur le lien ci-dessous :</p>
          <p><a href="${lienActivation}">${lienActivation}</a></p>
          <p>Si vous n'etes pas a l'origine de cette demande, vous pouvez ignorer cet email.</p>
        </div>
      `,
    });

    return {
      messageId: info.messageId,
      apercu: JSON.stringify(info, null, 2),
    };
  }
}
