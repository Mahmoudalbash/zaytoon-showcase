import { z } from "zod";
import { formMailHandler } from "@/lib/formMail";
import { escapeHtml } from "@/lib/html";

const RegistrationSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
});

export const POST = formMailHandler(RegistrationSchema, ({ name, email }) => ({
  replyTo: email,
  subject: `New restaurant registration: ${name}`,
  text: `New restaurant registration request from ${name} (${email}).`,
  html: `
                <div dir="rtl" style="font-family: 'Cairo', Tahoma, sans-serif; max-width: 600px; margin: 20px auto; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background-color: #ffffff;">
                    <div style="background-color: #3D4F1E; padding: 30px; text-align: center;">
                        <h2 style="color: #ffffff; margin: 0; font-size: 24px;">طلب انضمام مطعم جديد</h2>
                    </div>
                    <div style="padding: 30px; text-align: right;">
                        <p style="font-size: 18px; color: #1e293b; margin-bottom: 20px;">لقد تلقيت طلب انضمام جديد عبر موقع زيتون دليفري:</p>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 15px 0; border-bottom: 1px solid #f1f5f9;">
                                    <div style="font-weight: bold; color: #3D4F1E;">اسم المطعم:</div>
                                    <div style="color: #475569; font-size: 20px;">${escapeHtml(name)}</div>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding: 15px 0; border-bottom: 1px solid #f1f5f9;">
                                    <div style="font-weight: bold; color: #3D4F1E;">البريد الإلكتروني:</div>
                                    <div style="color: #0ea5e9; font-size: 18px;">${escapeHtml(email)}</div>
                                </td>
                            </tr>
                        </table>
                        <div style="margin-top: 30px; padding: 20px; background-color: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0;">
                            <p style="margin: 0; color: #64748b; font-size: 14px;">يرجى التواصل مع صاحب المطعم في أقرب وقت ممكن لإتمام عملية التسجيل.</p>
                        </div>
                    </div>
                    <div style="background-color: #f1f5f9; padding: 20px; text-align: center;">
                        <p style="margin: 0; color: #94a3b8; font-size: 12px;">هذه الرسالة مرسلة آلياً من نظام زيتون دليفري</p>
                    </div>
                </div>
            `,
}));
