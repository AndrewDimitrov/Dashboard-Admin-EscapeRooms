// app/api/projects/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Project from "@/models/Project";

export async function GET(request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    // Fetch projects from MongoDB with populated members if needed
    const projectsFromDB = await Project.find({})
      .populate("members.user", "name email") // Populate user details
      .sort({ createdAt: -1 })
      .lean();

    // Transform projects
    const projects = projectsFromDB.map((project) => ({
      id: project._id.toString(),
      name: project.name,
      description: project.description,
      websiteUrl: project.websiteUrl,
      embedToken: project.embedToken,
      settings: project.settings,
      setupVerified: project.setupVerified,
      teamMembersCompleted: project.teamMembersCompleted,
      members: project.members?.map((member) => ({
        userId: member.user?._id?.toString() || member.user?.toString(),
        userName: member.user?.name,
        userEmail: member.user?.email,
        role: member.role,
        addedAt: member.addedAt,
      })),
      status: project.status,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    }));

    return NextResponse.json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json([]);
  }
}
