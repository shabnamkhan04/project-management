const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    console.log("👉 Using MONGO_URI:", process.env.MONGO_URI); // Debug
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
