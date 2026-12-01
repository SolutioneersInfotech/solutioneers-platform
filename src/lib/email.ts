import { Resend } from "resend";
import { render } from "@react-email/components";
import ContactEmail from "@/../emails/ContactEmail";
export class ContactDeliveryError extends Error {
  constructor(
    public readonly code: "EMAIL_DOMAIN_NOT_VERIFIED" | "EMAIL_DELIVERY_FAILED",
  ) {
    super(
      code === "EMAIL_DOMAIN_NOT_VERIFIED"
        ? "The email sender domain is not verified in Resend"
        : "Email delivery failed",
    );
    this.name = "ContactDeliveryError";
  }
}
interface SendContactEmailProps {
  name: string;
  email: string;
  company?: string;
  service: string;
  budget: string;
  message: string;
}

export async function sendContactEmail({
  name,
  email,
  company,
  service,
  budget,
  message,
}: SendContactEmailProps) {
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const from =
      process.env.RESEND_FROM_EMAIL ||
      "Solutioneers <no-reply@solutioneers.in>";
    // Send email to admin
    const adminResponse = await resend.emails.send({
      from,
      replyTo: email,
      to: process.env.ADMIN_EMAIL || "connect@solutioneers.in",
      subject: `New Contact Form Submission from ${name}`,
      html: await render(
        ContactEmail({
          name,
          email,
          company,
          service,
          budget,
          message,
        }),
      ),
    });
    if (adminResponse.error) {
      console.error("Error sending email to admin:", adminResponse.error);
      throw new ContactDeliveryError(
        /domain.*not verified/i.test(adminResponse.error.message)
          ? "EMAIL_DOMAIN_NOT_VERIFIED"
          : "EMAIL_DELIVERY_FAILED",
      );
    }
    // Send confirmation email to user
    try {
      const userResponse = await resend.emails.send({
        from,
        to: email,
        subject: "We received your message - Solutioneers",
        html: `
        <h2>Thank you, ${name}!</h2>
        <p>We have received your enquiry and will get back to you shortly.</p>
        <p>Our team will review your requirements and contact you within 24-48 hours.</p>
        <hr />
        <p><strong>Your submission details:</strong></p>
        <ul>
          <li><strong>Service:</strong> ${service.replace("-", " ").toUpperCase()}</li>
          <li><strong>Budget Range:</strong> ${budget}</li>
        </ul>
        <p>Best regards,<br />The Solutioneers Team</p>
      `,
      });
      if (userResponse.error) {
        console.error(
          "Error sending confirmation email to user:",
          userResponse.error,
        );
      }
    } catch (error) {
      console.error(
        "Confirmation email failed after contact notification was delivered:",
        error,
      );
    }
    return {
      success: true,
    };
  } catch (error) {
    console.error("Error sending email:", error);
    if (error instanceof ContactDeliveryError) throw error;
    throw new ContactDeliveryError("EMAIL_DELIVERY_FAILED");
  }
}
