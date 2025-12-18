import mongoose from "mongoose";
import Project from "@/models/Project";

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: {
      type: String,
      required: true,
    },
    image: String,
    hasAccess: {
      type: Boolean,
      default: false,
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    accessibleProjects: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
      },
    ],
  },
  {
    timestamps: true,
  }
);

userSchema.methods.addAccessibleProject = async function (projectId) {
  if (!this.accessibleProjects.includes(projectId)) {
    this.accessibleProjects.push(projectId);
    await this.save();
  }
  return this;
};

export default mongoose.models.User || mongoose.model("User", userSchema);
