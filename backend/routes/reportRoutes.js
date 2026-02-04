import express from "express";
import Report from "../models/Report.js";
import nodemailer from "nodemailer";
import User from "../models/User.js";

const router = express.Router();


// 📡 GET all reports
router.get("/", async (req, res) => {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: "Error fetching reports" });
  }
});


// ➕ POST - create a new report (admin or manager can create)
router.post("/", async (req, res) => {
  try {
    const { developerId, developerName, managerId, managerName, teamName } = req.body;
    const report = await Report.create({
      developerId,
      developerName,
      managerId,
      managerName,
      teamName,
    });
    res.status(201).json(report);
  } catch (err) {
    res.status(500).json({ message: "Error creating report" });
  }
});


// ✏️ PATCH - update report status (admin approval)
router.patch("/:id", async (req, res) => {
  try {
    const { status, remarks } = req.body;
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: "Report not found" });

    report.status = status || report.status;
    report.remarks = remarks || report.remarks;
    if (status === "Approved") {
      report.approvedTime = new Date();
    }
    await report.save();

    // 📧 Send email notification to developer
    const developer = await User.findById(report.developerId);
    if (developer && developer.email) {
      await sendStatusEmail(developer.email, developer.name, report.status, report.teamName);
    }

    res.json({ message: "Report updated successfully", report });
  } catch (err) {
    res.status(500).json({ message: "Error updating report" });
  }
});


// ✉️ Email function
async function sendStatusEmail(to, name, status, teamName) {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const subject = `Report Status Update - ${teamName}`;
    const text = `Hello ${name},\n\nYour report for team "${teamName}" has been updated to status: ${status}.\n\nPlease login to view details.\n\nBest,\nAdmin`;

    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      text,
    });

    console.log(`📧 Email sent to ${to}`);
  } catch (err) {
    console.error("Email send error:", err);
  }
}

export default router;
