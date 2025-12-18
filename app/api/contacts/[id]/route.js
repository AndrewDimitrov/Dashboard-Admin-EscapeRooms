import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Contact from "@/models/Contact";
import mongoose from "mongoose";

export async function PATCH(request, { params }) {
  try {
    // Get auth token
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get contact ID from URL params
    const { id } = await params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid contact ID" },
        { status: 400 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { seen } = body;

    if (typeof seen !== "boolean") {
      return NextResponse.json(
        { error: "Invalid seen value. Must be boolean." },
        { status: 400 }
      );
    }

    // Connect to database
    await dbConnect();

    // Update the contact in MongoDB
    const updatedContact = await Contact.findByIdAndUpdate(
      id,
      { seen: seen },
      { new: true } // Return the updated document
    ).lean();

    if (!updatedContact) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 });
    }

    // Transform response to match frontend expectations
    const response = {
      id: updatedContact._id.toString(),
      name: `${updatedContact.firstName} ${updatedContact.lastName}`,
      email: updatedContact.email,
      phone: updatedContact.phone,
      message: updatedContact.message,
      company: updatedContact.company,
      topic: updatedContact.topic,
      date: updatedContact.createdAt,
      seen: updatedContact.seen,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error updating contact:", error);
    return NextResponse.json(
      { error: "Failed to update contact" },
      { status: 500 }
    );
  }
}

// Optional: Add GET method to retrieve single contact
export async function GET(request, { params }) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    verify(token, JWT_SECRET);

    const contactId = parseInt(params.id);
    const contact = contacts.find((c) => c.id === contactId);

    if (!contact) {
      return NextResponse.json({ error: "Contact not found" }, { status: 404 });
    }

    return NextResponse.json(contact);
  } catch (error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
