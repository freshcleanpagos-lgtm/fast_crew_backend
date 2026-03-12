import { Injectable, Logger } from '@nestjs/common';
import { createTransport, type Transporter } from 'nodemailer';
import type { EmailSenderPort, SendEmailInput } from '../../application/ports/email-sender.port';

@Injectable()
export class NodemailerEmailSenderAdapter implements EmailSenderPort {
  private readonly logger = new Logger(NodemailerEmailSenderAdapter.name);
  private readonly transporter: Transporter | null;
  private readonly fromAddress: string;

  constructor() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const secure = (process.env.SMTP_SECURE || 'false').toLowerCase() === 'true';
    const user = process.env.MAIL_USERNAME;
    const passRaw = process.env.MAIL_PASSWORD;
    const from = process.env.MAIL_FROM || user || 'no-reply@localhost';

    this.fromAddress = from;

    if (!host || !user || !passRaw) {
      this.transporter = null;
      this.logger.warn(
        'SMTP is not fully configured. Emails will be skipped. Configure SMTP_HOST, MAIL_USERNAME, MAIL_PASSWORD.',
      );
      return;
    }

    // Gmail app passwords are often shown with spaces; remove them safely.
    const pass = passRaw.replace(/\s+/g, '');
    this.transporter = createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });
  }

  async send(input: SendEmailInput): Promise<void> {
    if (!this.transporter) {
      this.logger.warn(`Email skipped for ${input.to}: SMTP not configured`);
      return;
    }

    await this.transporter.sendMail({
      from: this.fromAddress,
      to: input.to,
      subject: input.subject,
      text: input.text,
      html: input.html,
    });
  }
}
