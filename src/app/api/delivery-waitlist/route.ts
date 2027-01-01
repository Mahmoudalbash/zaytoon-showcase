import { z } from "zod";
import { formMailHandler } from "@/lib/formMail";
import { escapeHtml } from "@/lib/html";

const WaitlistSchema = z.object({
  email: z.string().trim().email().max(200),
  restaurant: z.string().trim().max(120).nullish(),
});

export const POST = formMailHandler(WaitlistSchema, ({ email, restaurant }) => ({
  replyTo: email,
  subject: `New delivery waitlist sign-up: ${email}`,
  text: `${email} signed up for the Zaytoon Delivery waitlist. Favourite restaurant: ${restaurant || "none given"}`,
  html: `
    <div dir="rtl" style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; width: 100%; max-width: 600px; margin: 0 auto; background-color: #f7fafc; border-radius: 12px; overflow: hidden;">

        <!-- Header with Logo -->
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-bottom: 3px solid #556B2F;">
            <tr>
                <td style="padding: 25px 15px; text-align: center;">
                    <div style="display: inline-block; padding: 8px; background-color: #ffffff; border-radius: 50%;">
                        <img src="https://zaytoon.site/delivey.jpg" alt="Zaytoon Delivery" style="width: 70px; height: 70px; border-radius: 50%; object-fit: cover; display: block; border: 2px solid #556B2F;">
                    </div>
                    <h1 style="color: #556B2F; margin: 12px 0 0 0; font-size: 24px; font-weight: 800;">زيتون دليفري</h1>
                    <p style="color: #64748b; margin: 3px 0 0 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Syria Waiting List</p>
                </td>
            </tr>
        </table>

        <!-- Content Area -->
        <div style="padding: 30px 20px; background-color: #ffffff;">
            <div style="text-align: center; margin-bottom: 25px;">
                <h2 style="color: #1a202c; font-size: 20px; margin-bottom: 12px;">خبر رائع! مشترك جديد انضم إلينا.</h2>
                <p style="color: #4a5568; line-height: 1.5; font-size: 15px; margin: 0;">
                    لقد قام شخص ما بالتعبير عن اهتمامه بخدمة زيتون دليفري الجديدة في سوريا.
                </p>
            </div>

            <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px 15px; text-align: center;">
                <p style="color: #64748b; font-size: 12px; margin: 0 0 8px 0; font-weight: bold;">البريد الإلكتروني المسجل:</p>
                <div style="word-break: break-all; margin-bottom: 15px;">
                    <a href="mailto:${escapeHtml(email)}" style="color: #556B2F; font-size: 18px; font-weight: 800; text-decoration: none;">
                        ${escapeHtml(email)}
                    </a>
                </div>

                <div style="border-top: 1px solid #e2e8f0; padding-top: 15px;">
                    <p style="color: #64748b; font-size: 12px; margin: 0 0 5px 0; font-weight: bold;">المطعم المفضل:</p>
                    <p style="color: #1a202c; font-size: 16px; font-weight: bold; margin: 0;">
                        ${escapeHtml(restaurant || "لم يتم تحديده")}
                    </p>
                </div>
            </div>

            <div style="margin-top: 25px; text-align: center;">
                <p style="color: #94a3b8; font-size: 12px; line-height: 1.4;">
                    تم استلام هذا الطلب عبر صفحة الهبوط الخاصة بـ <a href="https://zaytoon.site/delivery" style="color: #556B2F; text-decoration: underline;">zaytoon.site/delivery</a>
                </p>
            </div>
        </div>

        <!-- Footer -->
        <div style="padding: 25px 15px; text-align: center; border-top: 1px solid #edf2f7; background-color: #fdfdfd;">
            <p style="color: #556B2F; font-size: 13px; font-weight: bold; margin: 0;">
                © ${new Date().getFullYear()} Zaytoon Delivery Admin Port
            </p>
            <p style="color: #cbd5e0; font-size: 10px; margin-top: 4px;">
                Automated notification from Zaytoon Site Delivery Engine
            </p>
        </div>
    </div>
            `,
}));
