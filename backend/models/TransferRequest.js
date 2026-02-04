import mongoose from "mongoose";

const transferRequestSchema = new mongoose.Schema(
  {
    employeeName: { type: String, required: true },
    fromProject: { type: String, required: true },
    toProject: { type: String, required: true },

    // 🧩 Step-by-step approval
    adminStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    managerStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    // 👀 Final derived status
    overallStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// 🔄 Auto-update overall status
transferRequestSchema.pre("save", function (next) {
  if (this.adminStatus === "rejected" || this.managerStatus === "rejected") {
    this.overallStatus = "rejected";
  } else if (this.adminStatus === "approved" && this.managerStatus === "approved") {
    this.overallStatus = "approved";
  } else {
    this.overallStatus = "pending";
  }
  next();
});

export default mongoose.model("TransferRequest", transferRequestSchema);
