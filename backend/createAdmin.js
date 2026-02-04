const mongoose = require('mongoose');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://myUser:myPass123@projectmgmtcluster.qp14jg9.mongodb.net/pm?retryWrites=true&w=majority&appName=ProjectMgmtCluster';

async function createAdmin() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const email = 'admin@example.com';
    const existing = await User.findOne({ email });

    if (existing) {
      console.log(`⚠️ Admin already exists: ${email}`);
      process.exit(0);
    }

    const admin = new User({
      name: 'Admin User',
      email,
      password: 'admin123', // 🔐 Password in plain text (will be hashed by schema)
      role: 'admin',
      empId: 'EMP001'
    });

    await admin.save();
    console.log('✅ Admin created successfully:', admin.email);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating admin:', err);
    process.exit(1);
  }
}

createAdmin();
