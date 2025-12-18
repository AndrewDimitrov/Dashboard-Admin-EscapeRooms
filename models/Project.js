import mongoose from "mongoose";
import User from "@/models/User";

const inviteTokenSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
  },
  inviterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  isUsed: {
    type: Boolean,
    default: false,
  },
  usedAt: {
    type: Date,
    default: null,
  },
  usedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
});

const projectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    websiteUrl: {
      type: String,
      required: true,
      trim: true,
    },
    settings: {
      timeSpentEnabled: {
        type: Boolean,
        default: false,
      },
      timeSpentSeconds: {
        type: Number,
        default: 300,
      },
      exitIntentEnabled: {
        type: Boolean,
        default: true,
      },
      excludedReferrers: {
        type: [String],
        default: [],
      },
      excludedReferrersMode: {
        type: String,
        enum: ["exclude", "include"],
        default: "exclude",
      },
      discountType: {
        type: String,
        enum: ["fixed", "percentage"],
        default: "fixed",
      },
      discountValue: {
        type: Number,
        default: 10,
      },
      couponExpiryDays: {
        type: Number,
        default: 7,
        min: 1,
      },
      couponCode: {
        type: String,
        default: "",
        trim: true,
        uppercase: true,
      },
      timezone: {
        type: String,
        required: true,
        default: "UTC",
      },
    },
    embedToken: {
      type: String,
      unique: true,
      required: true,
    },
    setupVerified: {
      type: Boolean,
      default: false,
    },
    teamMembersCompleted: {
      type: Boolean,
      default: false,
    },
    inviteTokens: [inviteTokenSchema],
    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        role: {
          type: String,
          enum: ["owner", "member"],
          required: true,
        },
        addedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

projectSchema.pre("save", function (next) {
  const hasOwner = this.members.some(
    (member) =>
      member.user.toString() === this.user.toString() && member.role === "owner"
  );

  if (!hasOwner) {
    this.members.push({
      user: this.user,
      role: "owner",
      addedAt: new Date(),
    });
  }

  next();
});

projectSchema.methods.isOwner = function (userId) {
  return this.members.some(
    (member) =>
      member.user.toString() === userId.toString() && member.role === "owner"
  );
};

projectSchema.methods.isMember = function (userId) {
  return this.members.some(
    (member) => member.user.toString() === userId.toString()
  );
};

projectSchema.methods.getActiveInviteTokens = function () {
  const now = new Date();
  return this.inviteTokens.filter(
    (invite) => !invite.isUsed && invite.expiresAt > now
  );
};

projectSchema.methods.useInviteToken = async function (token, userId) {
  const now = new Date();
  const invite = this.inviteTokens.find(
    (invite) =>
      invite.token === token && !invite.isUsed && invite.expiresAt > now
  );

  if (!invite) {
    return false;
  }

  const isMember = this.members.some(
    (member) => member.user.toString() === userId.toString()
  );

  if (isMember) {
    return false;
  }

  this.members.push({
    user: userId,
    role: "member",
    addedAt: now,
  });

  invite.isUsed = true;
  invite.usedAt = now;
  invite.usedBy = userId;

  const saved = await this.save();
  return true;
};

export default mongoose.models.Project ||
  mongoose.model("Project", projectSchema);
