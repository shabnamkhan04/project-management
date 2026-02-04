const connectDB = require('./config/db');
const User = require('./models/User');
const Project = require('./models/Project');

(async()=>{
  await connectDB();
  await User.deleteMany({});
  await Project.deleteMany({});

  const pass = 'password';
  const admin = await User.create({ name: 'Admin', email: 'admin@example.com', password: pass, role: 'admin', empId: 'A001' });
  const mgr = await User.create({ name: 'Manager', email: 'manager@example.com', password: pass, role: 'manager', empId: 'M001' });
  const dev = await User.create({ name: 'Dev', email: 'dev@example.com', password: pass, role: 'developer', empId: 'D001' });

  const proj = await Project.create({ name: 'Project Alpha', description: 'First project', managers: [mgr._id], developers: [dev._id] });
  mgr.projects.push(proj._id); await mgr.save();
  dev.projects.push(proj._id); await dev.save();

  console.log('Seed done');
  process.exit(0);
})();
