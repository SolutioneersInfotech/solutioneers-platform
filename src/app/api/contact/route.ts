import { after, NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Contact } from "@/lib/models/Contact";
import { ContactDeliveryError, sendContactEmail } from "@/lib/email";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, company, service, budget, message } = body;
    const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 32) : undefined;
    const submissionId =
      typeof body.submissionId === "string" &&
      /^[a-f0-9-]{36}$/i.test(body.submissionId)
        ? body.submissionId
        : undefined;

    // Validation
    if (!name || !email || !service || !budget || !message) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields",
        },
        { status: 400 },
      );
    }
    if (!process.env.MONGODB_URI && !process.env.RESEND_API_KEY) {
      return NextResponse.json(
        {
          success: false,
          code: "CONTACT_NOT_CONFIGURED",
          error: "Online enquiries are not configured on this server.",
        },
        { status: 503 },
      );
    }

    // Email delivery and database storage are independent. A database failure
    // must not turn an already delivered email into a failed submission.
    let emailDelivered = false;
    if (process.env.RESEND_API_KEY) {
      try {
        await sendContactEmail({
          name,
          email,
          phone,
          company,
          service,
          budget,
          message,
          submissionId,
        });
        emailDelivered = true;
      } catch (error) {
        if (!process.env.MONGODB_URI) throw error;
        console.error(
          "Contact email failed; attempting database storage:",
          error,
        );
      }
    }
    let contactId: string | undefined;
    const saveContact = async () => {
      try {
        await connectDB();
        const contact = await Contact.create({
          name,
          email,
          phone,
          company,
          service,
          budget,
          message,
        });
        contactId = String(contact._id);
      } catch (error) {
        if (!emailDelivered) throw error;
        console.error("Contact was emailed but could not be saved:", error);
      }
    };
    if (process.env.MONGODB_URI) {
      // Once the notification is accepted, database work is supplementary.
      if (emailDelivered) after(saveContact);
      else await saveContact();
    }

    return NextResponse.json(
      {
        success: true,
        message: "Form submitted successfully",
        contactId,
        delivery: emailDelivered ? "email" : "database",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Contact form error:", error);

    const deliveryError = error instanceof ContactDeliveryError;
    const errorMessage = deliveryError
      ? "Email delivery is temporarily unavailable. Your enquiry has not been sent. Please email us directly."
      : "Unable to submit your enquiry. Please try again or email info@solutioneers.in.";

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        code: deliveryError ? error.code : "CONTACT_SUBMISSION_FAILED",
      },
      { status: deliveryError ? 503 : 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { message: "This endpoint only accepts POST requests" },
    { status: 405 },
  );
}
