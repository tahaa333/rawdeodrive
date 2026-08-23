import { Resend } from 'resend';
import { formatPrice } from '@/lib/utils';

const resendApiKey = process.env.RESEND_API_KEY || 're_mock_api_key';
const resend = new Resend(resendApiKey);
const fromEmail = process.env.RESEND_FROM_EMAIL || 'RAWdeoDRIVE™ <concierge@rawdeodrive.com>';

function getEmailBaseTemplate(contentHtml: string, previewText: string = ''): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>RAWdeoDRIVE™</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #050505;
      color: #FFFFFF;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .wrapper {
      width: 100%;
      background-color: #050505;
      padding: 40px 0;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #0D0D10;
      border: 1px solid rgba(212, 175, 55, 0.3);
      border-radius: 4px;
      overflow: hidden;
    }
    .header {
      text-align: center;
      padding: 32px 20px;
      background: linear-gradient(180deg, #141418 0%, #0D0D10 100%);
      border-bottom: 1px solid rgba(212, 175, 55, 0.2);
    }
    .logo-text {
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 0.25em;
      color: #D4AF37;
      text-transform: uppercase;
      margin: 0;
    }
    .tagline {
      font-size: 11px;
      letter-spacing: 0.3em;
      color: #A3A3A8;
      text-transform: uppercase;
      margin-top: 6px;
    }
    .content {
      padding: 36px 32px;
      color: #E5E5E7;
      line-height: 1.6;
      font-size: 15px;
    }
    .heading {
      color: #D4AF37;
      font-size: 22px;
      font-weight: 600;
      letter-spacing: 0.05em;
      margin-top: 0;
      margin-bottom: 16px;
    }
    .order-box {
      background-color: #15151A;
      border: 1px solid rgba(212, 175, 55, 0.15);
      border-radius: 4px;
      padding: 20px;
      margin: 24px 0;
    }
    .item-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #222228;
    }
    .item-row:last-child {
      border-bottom: none;
    }
    .btn {
      display: inline-block;
      background: linear-gradient(135deg, #F3E5AB 0%, #D4AF37 50%, #AA771C 100%);
      color: #050505 !important;
      font-weight: 700;
      font-size: 13px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      text-decoration: none;
      padding: 14px 28px;
      border-radius: 2px;
      margin: 24px 0;
      text-align: center;
    }
    .footer {
      text-align: center;
      padding: 28px 20px;
      background-color: #08080A;
      border-top: 1px solid #1A1A20;
      font-size: 12px;
      color: #71717A;
      line-height: 1.6;
    }
    .footer a {
      color: #D4AF37;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div style="display:none;font-size:1px;color:#333;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
    ${previewText}
  </div>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <h1 class="logo-text">RAWdeoDRIVE™</h1>
        <div class="tagline">The Art of Health · Creative Health Culture</div>
      </div>
      <div class="content">
        ${contentHtml}
      </div>
      <div class="footer">
        <p>© ${new Date().getFullYear()} RAWdeoDRIVE™ LLC. All rights reserved.<br>Beverly Hills, California · United States</p>
        <p>
          <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://rawdeodrive.com'}/track-order">Track Order</a> · 
          <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://rawdeodrive.com'}/contact">Customer Concierge</a> · 
          <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://rawdeodrive.com'}/privacy-policy">Privacy Policy</a>
        </p>
      </div>
    </div>
  </div>
</body>
</html>
`;
}

export class EmailService {
  /**
   * Send Order Confirmation Email
   */
  static async sendOrderConfirmation(order: {
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    items: Array<{ productName: string; quantity: number; priceSnapshot: number; subtotal: number }>;
    subtotal: number;
    discountAmount: number;
    taxAmount: number;
    shippingAmount: number;
    totalAmount: number;
    shippingAddress: any;
  }) {
    const itemsHtml = order.items
      .map(
        (item) => `
      <div style="padding: 10px 0; border-bottom: 1px solid #222228; display: flex; justify-content: space-between;">
        <div>
          <strong style="color: #FFFFFF;">${item.productName}</strong><br>
          <span style="font-size: 13px; color: #A3A3A8;">Qty: ${item.quantity} × ${formatPrice(item.priceSnapshot)}</span>
        </div>
        <div style="color: #D4AF37; font-weight: 600;">
          ${formatPrice(item.subtotal)}
        </div>
      </div>
    `
      )
      .join('');

    const html = getEmailBaseTemplate(
      `
      <h2 class="heading">ORDER CONFIRMATION</h2>
      <p>Dear ${order.customerName},</p>
      <p>Thank you for entering the world of RAWdeoDRIVE™. Your order has been placed successfully and our private fulfillment laboratory is preparing your formulation with meticulous care.</p>
      
      <div class="order-box">
        <div style="font-size: 12px; letter-spacing: 0.1em; color: #D4AF37; margin-bottom: 12px; text-transform: uppercase;">
          Order Reference: <strong>${order.orderNumber}</strong>
        </div>
        ${itemsHtml}
        <div style="margin-top: 16px; padding-top: 12px; border-top: 1px solid #33333E; font-size: 14px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span style="color: #A3A3A8;">Subtotal:</span>
            <span>${formatPrice(order.subtotal)}</span>
          </div>
          ${
            order.discountAmount > 0
              ? `<div style="display: flex; justify-content: space-between; margin-bottom: 4px; color: #E5C158;">
                  <span>Privilege Discount:</span>
                  <span>-${formatPrice(order.discountAmount)}</span>
                </div>`
              : ''
          }
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span style="color: #A3A3A8;">Estimated Tax:</span>
            <span>${formatPrice(order.taxAmount)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
            <span style="color: #A3A3A8;">Standard Delivery:</span>
            <span>${order.shippingAmount === 0 ? 'COMPLIMENTARY' : formatPrice(order.shippingAmount)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 16px; font-weight: 700; color: #D4AF37; border-top: 1px solid #444; padding-top: 8px;">
            <span>Total:</span>
            <span>${formatPrice(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      <p style="font-size: 13px; color: #A3A3A8;">
        Shipping Destination:<br>
        <strong style="color: #FFF;">${order.shippingAddress?.fullName || order.customerName}</strong><br>
        ${order.shippingAddress?.addressLine1 || ''}<br>
        ${order.shippingAddress?.city || ''}, ${order.shippingAddress?.state || ''} ${order.shippingAddress?.zipCode || ''} (United States)
      </p>

      <div style="text-align: center;">
        <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://rawdeodrive.com'}/track-order" class="btn">Track Your Order</a>
      </div>
      `,
      `Order Confirmed: ${order.orderNumber} - RAWdeoDRIVE™`
    );

    return await this.sendWithFallback({
      to: order.customerEmail,
      subject: `Order Confirmation #${order.orderNumber} — RAWdeoDRIVE™`,
      html,
    });
  }

  /**
   * Send Shipment Status Update Email (Dispatched, In Transit, Out for Delivery)
   */
  static async sendShipmentUpdate(data: {
    customerEmail: string;
    customerName: string;
    orderNumber: string;
    courierName: string;
    trackingNumber: string;
    trackingUrl?: string;
    status: string;
    notes?: string;
  }) {
    const statusLabels: Record<string, { title: string; desc: string }> = {
      PACKED: {
        title: 'YOUR ORDER IS PACKED & SEALED',
        desc: 'Your RAWdeoDRIVE™ formulation has been custom-packed, quality verified, and sealed in our artisanal black & gold luxury containers.',
      },
      SHIPPED: {
        title: 'YOUR ORDER HAS BEEN DISPATCHED',
        desc: `Your package has departed our laboratory and is officially in transit via ${data.courierName}.`,
      },
      IN_TRANSIT: {
        title: 'IN TRANSIT TO YOUR DESTINATION',
        desc: `Your package is moving swiftly through the courier network towards your local hub.`,
      },
      OUT_FOR_DELIVERY: {
        title: 'OUT FOR DELIVERY TODAY',
        desc: 'Your RAWdeoDRIVE™ delivery is on the courier vehicle and scheduled for arrival today.',
      },
      DELIVERED: {
        title: 'YOUR ORDER HAS ARRIVED',
        desc: 'Your delivery has been completed. We invite you to savor your ritual and experience the Art of Health.',
      },
    };

    const currentStatus = statusLabels[data.status] || {
      title: `SHIPMENT UPDATE: ${data.status}`,
      desc: 'Your order status has been updated by our logistics team.',
    };

    const html = getEmailBaseTemplate(
      `
      <h2 class="heading">${currentStatus.title}</h2>
      <p>Dear ${data.customerName},</p>
      <p>${currentStatus.desc}</p>

      <div class="order-box">
        <div style="font-size: 13px; color: #A3A3A8; margin-bottom: 8px;">Order Reference: <strong style="color: #FFF;">${data.orderNumber}</strong></div>
        <div style="font-size: 13px; color: #A3A3A8; margin-bottom: 8px;">Courier: <strong style="color: #FFF;">${data.courierName}</strong></div>
        <div style="font-size: 13px; color: #A3A3A8; margin-bottom: 8px;">Tracking Number: <strong style="color: #D4AF37;">${data.trackingNumber}</strong></div>
        ${data.notes ? `<div style="font-size: 13px; color: #E5E5E7; margin-top: 12px; border-top: 1px solid #333; padding-top: 8px;"><em>Note: ${data.notes}</em></div>` : ''}
      </div>

      <div style="text-align: center;">
        <a href="${data.trackingUrl || `${process.env.NEXT_PUBLIC_SITE_URL || 'https://rawdeodrive.com'}/track-order`}" class="btn">Track Live Shipment</a>
      </div>
      `,
      `Shipment Update: Order ${data.orderNumber} is ${data.status}`
    );

    return await this.sendWithFallback({
      to: data.customerEmail,
      subject: `Shipment Update: #${data.orderNumber} (${data.status}) — RAWdeoDRIVE™`,
      html,
    });
  }

  /**
   * Send Email OTP / Verification Code
   */
  static async sendEmailOtp(email: string, otpCode: string, type: string = 'Verification') {
    const html = getEmailBaseTemplate(
      `
      <h2 class="heading">VERIFY YOUR IDENTITY</h2>
      <p>Please enter the following 6-digit security code to complete your RAWdeoDRIVE™ account ${type.toLowerCase()}.</p>

      <div style="text-align: center; margin: 32px 0;">
        <div style="display: inline-block; background-color: #141418; border: 2px solid #D4AF37; color: #D4AF37; font-size: 32px; font-weight: 700; letter-spacing: 0.3em; padding: 16px 32px; border-radius: 4px;">
          ${otpCode}
        </div>
      </div>

      <p style="font-size: 13px; color: #A3A3A8; text-align: center;">
        This code expires in 10 minutes. If you did not request this verification code, please ignore this email.
      </p>
      `,
      `Your RAWdeoDRIVE™ Verification Code: ${otpCode}`
    );

    return await this.sendWithFallback({
      to: email,
      subject: `${otpCode} is your RAWdeoDRIVE™ Security Code`,
      html,
    });
  }

  /**
   * Centralized sender with automatic sandbox fallback (delivered@resend.dev)
   */
  private static async sendWithFallback(options: {
    to: string;
    subject: string;
    html: string;
    text?: string;
  }): Promise<{ success: boolean; data?: any; error?: any; simulated?: boolean }> {
    if (!resendApiKey || resendApiKey.includes('mock') || !resendApiKey.startsWith('re_')) {
      console.log(`[EmailService DEV] Simulated email to ${options.to}: ${options.subject}`);
      return { success: true, simulated: true };
    }

    const cleanRecipient = options.to.trim();
    const targetRecipient = process.env.RESEND_OVERRIDE_RECIPIENT || cleanRecipient;

    try {
      // 1. Initial attempt with standard fromEmail
      let res = await resend.emails.send({
        from: fromEmail,
        to: targetRecipient,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });

      // 2. Fallback: If custom domain is not yet verified on Resend, switch to onboarding@resend.dev
      if (
        res.error &&
        (res.error.message?.includes('domain') ||
          res.error.name === 'validation_error' ||
          (res.error as any).statusCode === 403)
      ) {
        console.warn(`[EmailService] Retrying with onboarding@resend.dev: ${res.error.message}`);
        res = await resend.emails.send({
          from: 'RAWdeoDRIVE™ <onboarding@resend.dev>',
          to: targetRecipient,
          subject: options.subject,
          html: options.html,
          text: options.text,
        });
      }

      // 3. Fallback: If recipient is not authorized in Resend sandbox (i.e. not the owner rawdeodrive@proton.me),
      // route to the official Resend test sink (delivered@resend.dev) per official Resend documentation.
      if (
        res.error &&
        (res.error.message?.includes('only send testing emails to your own email address') ||
          res.error.message?.includes('delivered@resend.dev') ||
          (res.error as any).statusCode === 403)
      ) {
        const testSink = 'delivered@resend.dev';
        console.warn(
          `[EmailService Sandbox] Redirecting test email intended for "${cleanRecipient}" to official Resend test sink: ${testSink}`
        );
        res = await resend.emails.send({
          from: 'RAWdeoDRIVE™ <onboarding@resend.dev>',
          to: testSink,
          subject: `[TEST FOR ${cleanRecipient}] ${options.subject}`,
          html: options.html,
          text: options.text,
        });
      }

      if (res.error) {
        console.error('[EmailService Error] Final Resend error:', res.error);
        return { success: false, error: res.error };
      }

      console.log(`[EmailService] Email sent successfully via Resend. ID: ${res.data?.id}`);
      return { success: true, data: res.data };
    } catch (error: any) {
      console.error('[EmailService Exception]:', error);
      return { success: false, error: error.message || error };
    }
  }
}

export default EmailService;
