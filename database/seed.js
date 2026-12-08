/**
 * MongoDB Seed Script
 * Replaces the old schema.sql / seed.sql (MySQL) entirely.
 * Run with: npm run seed  (from /server, uses ../database/seed.js)
 */
const path = require("path");
const { createRequire } = require("module");
const serverRequire = createRequire(path.join(__dirname, "../server/package.json"));

serverRequire("dotenv").config({ path: path.join(__dirname, "../server/.env") });
const mongoose = serverRequire("mongoose");

const User = require("../server/models/User");
const Category = require("../server/models/Category");
const Skill = require("../server/models/Skill");
const Badge = require("../server/models/Badge");

const categories = [
  { name: "Programming", color: "#6366F1", icon: "💻" },
  { name: "Design", color: "#EC4899", icon: "🎨" },
  { name: "Business", color: "#F59E0B", icon: "📊" },
  { name: "Language", color: "#10B981", icon: "🗣️" },
  { name: "Music", color: "#8B5CF6", icon: "🎵" },
  { name: "Lifestyle", color: "#EF4444", icon: "🌿" },
  { name: "General", color: "#06B6D4", icon: "✨" },
];

const skillsSeed = [
  { skillName: "Python", category: "Programming", icon: "🐍" },
  { skillName: "Java", category: "Programming", icon: "☕" },
  { skillName: "React", category: "Programming", icon: "⚛️" },
  { skillName: "Node.js", category: "Programming", icon: "🟢" },
  { skillName: "Photoshop", category: "Design", icon: "🖌️" },
  { skillName: "Public Speaking", category: "Business", icon: "🎤" },
  { skillName: "Photography", category: "Lifestyle", icon: "📷" },
  { skillName: "Excel", category: "Business", icon: "📈" },
  { skillName: "UI Design", category: "Design", icon: "🧩" },
  { skillName: "Cooking", category: "Lifestyle", icon: "🍳" },
  { skillName: "Chess", category: "Lifestyle", icon: "♟️" },
  { skillName: "Music Production", category: "Music", icon: "🎧" },
  { skillName: "Video Editing", category: "Design", icon: "🎬" },
  { skillName: "Machine Learning", category: "Programming", icon: "🤖" },
  { skillName: "Cloud Computing", category: "Programming", icon: "☁️" },
  { skillName: "English Speaking", category: "Language", icon: "🇬🇧" },
];

const badgesSeed = [
  { badgeName: "First Swap", description: "Completed your very first skill swap", icon: "🥇", criteria: "Complete 1 swap" },
  { badgeName: "10 Sessions", description: "Attended 10 learning sessions", icon: "🔟", criteria: "10 sessions" },
  { badgeName: "Top Mentor", description: "Taught 50+ hours to others", icon: "👨‍🏫", criteria: "50 hours taught" },
  { badgeName: "100 Learning Hours", description: "Learned for over 100 hours", icon: "📚", criteria: "100 hours learned" },
  { badgeName: "5-Star Teacher", description: "Maintained a perfect 5-star rating", icon: "⭐", criteria: "5.0 rating, 3+ reviews" },
  { badgeName: "Fast Learner", description: "Quick progress with a hot streak", icon: "⚡", criteria: "5 sessions + streak" },
  { badgeName: "Community Helper", description: "Helped 5+ different members", icon: "🤝", criteria: "5 swaps" },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB for seeding...");

    await Promise.all([
      Category.deleteMany({}),
      Skill.deleteMany({}),
      Badge.deleteMany({}),
    ]);

    const catDocs = await Category.insertMany(categories);
    const catMap = {};
    catDocs.forEach((c) => (catMap[c.name] = c._id));

    const skillDocs = await Skill.insertMany(
      skillsSeed.map((s) => ({ ...s, category: catMap[s.category] }))
    );

    await Badge.insertMany(badgesSeed);

    // Admin user
    const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (!adminExists) {
      await User.create({
        name: "SkillSwap Admin",
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        role: "admin",
        status: "active",
        city: "Bengaluru",
        bio: "Platform administrator",
      });
      console.log(`✅ Admin created: ${process.env.ADMIN_EMAIL} / ${process.env.ADMIN_PASSWORD}`);
    }

    // Demo users: Alice (teaches Python, wants Design) & Bob (teaches Design, wants Python)
    const pythonSkill = skillDocs.find((s) => s.skillName === "Python");
    const uiSkill = skillDocs.find((s) => s.skillName === "UI Design");
    const reactSkill = skillDocs.find((s) => s.skillName === "React");
    const psSkill = skillDocs.find((s) => s.skillName === "Photoshop");

    const demoUsers = [
      {
        name: "Alice Johnson",
        email: "alice@skillswap.com",
        password: "Alice@123",
        city: "Bengaluru",
        college: "IIT Bombay",
        occupation: "Software Engineer",
        bio: "Full-stack developer who loves teaching Python and learning design.",
        languages: ["English", "Hindi"],
        availability: "Weekends",
        skillsToTeach: [{ skill: pythonSkill._id, level: "Advanced", experience: "3 years", certificate: "Yes" }],
        skillsToLearn: [{ skill: uiSkill._id, priority: "High" }],
        rating: 4.7,
        totalReviews: 12,
        totalSwaps: 6,
        hoursLearned: 24,
        hoursTaught: 40,
        streak: 4,
      },
      {
        name: "Bob Williams",
        email: "bob@skillswap.com",
        password: "Bob@123",
        city: "Bengaluru",
        college: "NID Ahmedabad",
        occupation: "Product Designer",
        bio: "Graphic & UI designer, excited to finally learn Python properly!",
        languages: ["English"],
        availability: "Weekends",
        skillsToTeach: [{ skill: uiSkill._id, level: "Expert", experience: "5 years", certificate: "Yes" }, { skill: psSkill._id, level: "Advanced", experience: "5 years" }],
        skillsToLearn: [{ skill: pythonSkill._id, priority: "High" }],
        rating: 4.9,
        totalReviews: 20,
        totalSwaps: 9,
        hoursLearned: 15,
        hoursTaught: 60,
        streak: 7,
      },
      {
        name: "Priya Sharma",
        email: "priya@skillswap.com",
        password: "Priya@123",
        city: "Mumbai",
        college: "Delhi University",
        occupation: "Frontend Developer",
        bio: "React enthusiast, learning cloud computing.",
        languages: ["English", "Hindi", "Marathi"],
        availability: "Weekdays",
        skillsToTeach: [{ skill: reactSkill._id, level: "Advanced", experience: "2 years" }],
        skillsToLearn: [{ skill: pythonSkill._id, priority: "Medium" }],
        rating: 4.5,
        totalReviews: 8,
        totalSwaps: 3,
      },
    ];

    for (const u of demoUsers) {
      const exists = await User.findOne({ email: u.email });
      if (!exists) await User.create(u);
    }
    console.log("✅ Demo users seeded: alice@skillswap.com / Alice@123, bob@skillswap.com / Bob@123, priya@skillswap.com / Priya@123");

    console.log("🎉 Seeding complete!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding error:", err);
    process.exit(1);
  }
};

seed();
