import nodemailer from 'nodemailer';

let transporter: nodemailer.Transporter | null = null;

async function getTransporter() {
  if (transporter) return transporter;
  const testAccount = await nodemailer.createTestAccount();
  transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: { user: testAccount.user, pass: testAccount.pass },
  });
  console.log('📧 Ethereal email configurado');
  return transporter;
}

export async function sendPriceAlert(productName: string, currentPrice: number, threshold: number): Promise<void> {
  const transport = await getTransporter();
  const info = await transport.sendMail({
    from: '"Price Monitor" <monitor@example.com>',
    to: 'user@example.com',
    subject: `⚠️ Alerta: ${productName} abaixo de ${threshold}`,
    text: `O produto "${productName}" está em $${currentPrice} (abaixo do limite $${threshold}).`,
    html: `<p>O produto <strong>${productName}</strong> está em <strong>$${currentPrice}</strong> (abaixo do limite <strong>$${threshold}</strong>).</p>`,
  });
  console.log(`✉️ Email enviado. Preview: ${nodemailer.getTestMessageUrl(info)}`);
}
