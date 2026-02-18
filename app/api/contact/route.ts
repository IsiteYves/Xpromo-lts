import { NextRequest, NextResponse } from "next/server";
import { generateContactEmailHtml } from '@/lib/email-templates/contact-submission';
import { generateQuoteConfirmationEmailHtml } from '@/lib/email-templates/quote-confirmation';
import { sendQuoteSubmissionEmail, sendQuoteConfirmationEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  try {
    console.log("bouta send email");
    const body = await req.json();
    const { name, email, phone, message, source = "Website", company } = body;

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required" },
        { status: 400 }
      );
    }

    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    const emailData = {
      name,
      company: company || "Not provided",
      phone: phone || "Not provided",
      email,
      message,
      submissionDate: new Date(),
      source
    };

    const emailHtml = generateContactEmailHtml(emailData);
    const subject = `New ${source} submission on XPromo.com.au`;

    const adminResult = await sendQuoteSubmissionEmail(emailHtml, subject);

    if (!adminResult.success) {
      return NextResponse.json(
        { error: "Failed to send email", details: adminResult.error },
        { status: 500 }
      );
    }

    const confirmationHtml = generateQuoteConfirmationEmailHtml({
      name,
      email,
      submissionDate: new Date()
    });
    console.log("bouta se");
    const confirmationResult = await sendQuoteConfirmationEmail(email, confirmationHtml);

    if (!confirmationResult.success) {
      console.warn('Confirmation email failed, but admin notification was sent');
    }

    return NextResponse.json(
      {
        success: true,
        message: "Contact form submitted successfully. We'll get back to you soon!",
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Failed to submit contact form", details: error?.message },
      { status: 500 }
    );
  }
}

