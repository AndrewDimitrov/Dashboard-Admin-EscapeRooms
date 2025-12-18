import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb"; // your MongoDB connection
import Contact from "@/models/Contact"; // your Contact model

export async function GET(request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    // Fetch contacts from MongoDB
    const contactsFromDB = await Contact.find({}).sort({ createdAt: -1 }).lean();

    // Transform MongoDB _id to id and add seen field if it doesn't exist
    const contacts = contactsFromDB.map(contact => ({
      id: contact._id.toString(), // Convert MongoDB _id to string id
      name: `${contact.firstName} ${contact.lastName}`,
      email: contact.email,
      phone: contact.phone,
      message: contact.message,
      company: contact.company,
      topic: contact.topic,
      date: contact.createdAt,
      seen: contact.seen || false, // Default to false if not set
    }));

    return NextResponse.json(contacts);
  } catch (error) {
    console.error("Error fetching contacts:", error);
    return NextResponse.json(
      { error: "Failed to fetch contacts" },
      { status: 500 }
    );
  }
}