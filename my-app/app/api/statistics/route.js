import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Statistics from "@/models/Statistics";

export async function GET(request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader || authHeader !== `Bearer ${process.env.API_PASSWORD}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const statistics = await Statistics.find({})
      .populate("projectId", "websiteUrl")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(statistics);
  } catch (error) {
    console.error("Error fetching statistics:", error);
    return NextResponse.json(
      { error: "Failed to fetch statistics" },
      { status: 500 }
    );
  }
}
