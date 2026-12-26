import { after, NextResponse } from "next/server";
import { deliverEmail, isEmail, sendContactInquiry } from "@/lib/email";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, phone, company, message, type } = body;

    if (![name, email, message, phone].every((value) => typeof value === "string" && value.trim()) ||
        (company !== undefined && typeof company !== "string")) {
      return NextResponse.json(
        { error: "Name, email, phone number, and message are required" },
        { status: 400 }
      );
    }

    if (!isEmail(email.trim()) || name.length > 200 || message.length > 10000 || phone.length > 50 || (company && company.length > 200)) {
      return NextResponse.json({ error: "Enter a valid email and keep your message under 10,000 characters." }, { status: 400 });
    }

    const cleanedPhone = phone.trim().replace(/[\s\-\(\)]/g, "");
    if (!/^\+?[0-9]{10,15}$/.test(cleanedPhone)) {
      return NextResponse.json(
        { error: "Please enter a valid phone number (at least 10 digits)" },
        { status: 400 }
      );
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone?.trim() || null,
        company: company?.trim() || null,
        message: message.trim(),
        type: type === "CORPORATE" ? "CORPORATE" : "BESPOKE",
      },
    });

    after(() => deliverEmail("contact", inquiry.id, () => sendContactInquiry(inquiry)));

    return NextResponse.json({
      success: true,
      message: "Your inquiry has been received",
      inquiryId: inquiry.id,
    });
  } catch (error: unknown) {
    console.error("Error in /api/contact:", error);
    return NextResponse.json(
      { error: "Failed to submit inquiry. Please try again." },
      { status: 500 }
    );
  }
}

