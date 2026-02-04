// testEmail.js
require("dotenv").config();
const nodemailer = require("nodemailer");

async function testEmail() {
  try {
    console.log("Testing Gmail SMTP with:", process.env.SMTP_USER);

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS, // your app password
      },
    });

    const info = await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: process.env.SMTP_USER, // send to yourself
      subject: "SMTP Test Email ✅",
      text: "This is a test email from your project backend!",
    });

    console.log("📧 Email sent successfully:", info.response);
  } catch (error) {
    console.error("💥 Error sending email:", error);
  }
}

testEmail();
