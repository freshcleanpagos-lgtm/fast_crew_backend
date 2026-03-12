const BRAND_500 = '#02929A';
const BRAND_100 = '#D9EFF0';
const NEUTRAL_900 = '#2D3434';
const NEUTRAL_300 = '#CFD3D3';
const NEUTRAL_100 = '#E6F4F5';

interface BaseTemplateInput {
  preheader: string;
  title: string;
  body: string;
  highlightedBlock: string;
  footerNote?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderBrandHeader(): string {
  return `
    <div style="font-size:28px;font-weight:800;letter-spacing:0.4px;color:#ffffff;">
      Fast<span style="color:${BRAND_100};">Crew</span>
    </div>
  `;
}

function baseTemplate(input: BaseTemplateInput): string {
  return `
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>FastCrew</title>
  </head>
  <body style="margin:0;padding:0;background:${NEUTRAL_100};font-family:Arial,sans-serif;color:${NEUTRAL_900};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
      ${escapeHtml(input.preheader)}
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${NEUTRAL_100};padding:24px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border:1px solid ${NEUTRAL_300};border-radius:16px;overflow:hidden;">
            <tr>
              <td align="center" style="background:${BRAND_500};padding:24px 20px;">
                ${renderBrandHeader()}
              </td>
            </tr>
            <tr>
              <td style="padding:30px 30px 14px 30px;">
                <h1 style="margin:0;font-size:28px;line-height:34px;color:${NEUTRAL_900};">${escapeHtml(input.title)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:0 30px 12px 30px;">
                <p style="margin:0;font-size:16px;line-height:24px;color:${NEUTRAL_900};">
                  ${input.body}
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 30px 24px 30px;">
                <div style="background:${BRAND_100};border:1px dashed ${BRAND_500};border-radius:12px;padding:18px;text-align:center;">
                  ${input.highlightedBlock}
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:0 30px 28px 30px;">
                <p style="margin:0;font-size:13px;line-height:20px;color:#5b6666;">
                  ${input.footerNote || 'Este correo fue enviado por FastCrew. Si no reconoces esta acción, ignora este mensaje.'}
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
  `;
}

export function buildOtpEmailTemplate(input: {
  otpCode: string;
  expiresInMinutes: number;
  contextLabel: string;
}): { subject: string; text: string; html: string } {
  const subject = `FastCrew | Código OTP - ${input.contextLabel}`;
  const text = [
    `Tu código OTP de FastCrew es: ${input.otpCode}`,
    `Este código expira en ${input.expiresInMinutes} minutos.`,
    '',
    'Si no solicitaste este código, ignora este correo.',
  ].join('\n');

  const html = baseTemplate({
    preheader: `Tu código OTP de FastCrew: ${input.otpCode}`,
    title: 'Verifica tu cuenta',
    body: `Usa este código OTP para completar tu verificación en <strong>FastCrew</strong>.`,
    highlightedBlock: `
      <div style="font-size:36px;line-height:40px;font-weight:800;letter-spacing:8px;color:${BRAND_500};">
        ${escapeHtml(input.otpCode)}
      </div>
      <div style="margin-top:10px;font-size:14px;color:${NEUTRAL_900};">
        Expira en <strong>${input.expiresInMinutes} minutos</strong>.
      </div>
    `,
  });

  return { subject, text, html };
}

export function buildForgotPasswordTemplate(input: {
  resetToken: string;
  expiresInMinutes: number;
}): { subject: string; text: string; html: string } {
  const subject = 'FastCrew | Recuperación de contraseña';
  const text = [
    `Tu token de recuperación es: ${input.resetToken}`,
    `Expira en ${input.expiresInMinutes} minutos.`,
    '',
    'Si no solicitaste restablecer tu contraseña, ignora este correo.',
  ].join('\n');

  const html = baseTemplate({
    preheader: 'Token de recuperación de contraseña FastCrew',
    title: 'Recupera tu contraseña',
    body: 'Recibimos una solicitud para cambiar tu contraseña. Usa este token para continuar el proceso.',
    highlightedBlock: `
      <div style="font-size:18px;line-height:26px;font-weight:700;letter-spacing:1px;word-break:break-all;color:${BRAND_500};">
        ${escapeHtml(input.resetToken)}
      </div>
      <div style="margin-top:10px;font-size:14px;color:${NEUTRAL_900};">
        Expira en <strong>${input.expiresInMinutes} minutos</strong>.
      </div>
    `,
    footerNote: 'Si no solicitaste recuperar tu contraseña, no compartas este token y elimina este correo.',
  });

  return { subject, text, html };
}
