import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    developerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    developerName: { type: String, required: true },

    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    managerName: { type: String },

    teamName: { type: String, required: true },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    date: { type: Date, default: Date.now },
    approvedTime: { type: Date },

    remarks: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("Report", reportSchema);
