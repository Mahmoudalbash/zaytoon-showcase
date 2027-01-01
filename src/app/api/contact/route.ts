import { z } from "zod";
import { formMailHandler } from "@/lib/formMail";
import { escapeHtml } from "@/lib/html";

const ContactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  company: z.string().trim().max(120).optional().default(""),
  service: z.string().trim().max(60).optional().default("Other"),
  message: z.string().trim().min(1).max(5000),
});

export const POST = formMailHandler(ContactSchema, ({ name, email, phone, company, service, message }) => ({
  replyTo: email,
  subject: `New inquiry - ${name}`,
  text: `${name} (${email}, ${phone || "no phone"}, ${company || "no company"}) about ${service}:\n\n${message}`,
  html: `
    <div dir="ltr" style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 20px auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background-color: #ffffff;">

        <div style="background-color: #1e293b; padding: 30px; text-align: center;">
            <img src="https://zaytoon.site/logo.svg" alt="Zaytoon Logo" style="max-height: 60px; width: auto; margin-bottom: 10px;">
            <h2 style="color: #ffffff; margin: 0; font-size: 20px; letter-spacing: 1px;">NEW CONTACT FORM SUBMISSION</h2>
            <h2 dir="rtl" style="color: #cbd5e1; margin: 5px 0 0 0; font-size: 18px;">طلب اتصال جديد</h2>
        </div>

        <div style="padding: 30px;">
            <table style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="padding: 15px 0; border-bottom: 1px solid #f1f5f9;">
                        <div style="font-weight: bold; color: #1e293b;">Name / الاسم</div>
                        <div style="color: #475569;">${escapeHtml(name)}</div>
                    </td>
                </tr>

                <tr>
                    <td style="padding: 15px 0; border-bottom: 1px solid #f1f5f9;">
                        <div style="font-weight: bold; color: #1e293b;">Email / البريد الإلكتروني</div>
                        <div style="color: #0ea5e9;">${escapeHtml(email)}</div>
                    </td>
                </tr>

                <tr>
                    <td style="padding: 15px 0; border-bottom: 1px solid #f1f5f9;">
                        <div style="font-weight: bold; color: #1e293b;">Phone / الهاتف</div>
                        <div style="color: #475569;">${escapeHtml(phone || "-")}</div>
                    </td>
                </tr>

                <tr>
                    <td style="padding: 15px 0; border-bottom: 1px solid #f1f5f9;">
                        <div style="font-weight: bold; color: #1e293b;">Service / الخدمة المطلوبة</div>
                        <div style="color: #475569;">${escapeHtml(service)}</div>
                    </td>
                </tr>

                <tr>
                    <td style="padding: 15px 0;">
                        <div style="font-weight: bold; color: #1e293b; margin-bottom: 10px;">Message / الرسالة</div>
                        <div style="background-color: #f8fafc; padding: 20px; border-radius: 12px; color: #334155; line-height: 1.6; white-space: pre-wrap; border: 1px solid #edf2f7;">${escapeHtml(message)}</div>
                    </td>
                </tr>
            </table>
        </div>

        <div style="background-color: #f8fafc; padding: 20px; text-align: center; border-top: 1px solid #f1f5f9;">
            <p style="margin: 0; color: #94a3b8; font-size: 12px;">
                This message was sent from zaytoon.site contact form.
            </p>
            <p dir="rtl" style="margin: 5px 0 0 0; color: #94a3b8; font-size: 12px;">
                تم إرسال هذه الرسالة عبر نموذج الاتصال في zaytoon.site
            </p>
        </div>
    </div>
      `,
}));
