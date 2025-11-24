import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../prismaClient.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

//
// REGISTER WEBSITE USER
//
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Check existing user
    // const existing = await prisma.user.findFirst({ where: { email } });

    console.log("Checking email:", email);
    const existing = await prisma.user.findFirst({ where: { email } });
    console.log("Found:", existing);
    if (existing) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Hash password
    const hash = await bcrypt.hash(password, 10);

    // Get WebsiteUser role
    const websiteRole = await prisma.role.findFirst({
      where: { name: "WebsiteUser" },
    });

    if (!websiteRole) {
      return res.status(500).json({ error: "WebsiteUser role not found" });
    }

    // Create user with role
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        password: hash,
        roles: {
          create: [{ roleId: websiteRole.id }],
        },
      },
      include: {
        roles: { include: { role: true } },
      },
    });

    // Generate JWT immediately after register
    const token = jwt.sign(
      {
        id: user.id,
        roles: user.roles.map((r) => r.role.name),
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      message: "User registered & logged in successfully",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        roles: user.roles.map((r) => r.role.name),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err });
  }
});

//
// LOGIN USER
//
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Fetch user with roles
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        roles: {
          include: { role: true },
        },
      },
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    if (!user.isActive)
      return res.status(403).json({ error: "User is inactive" });

    // Validate password
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: "Invalid password" });

    // Generate token
    const token = jwt.sign(
      {
        id: user.id,
        roles: user.roles.map((r) => r.role.name), // ["WebsiteUser"]
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        roles: user.roles.map((r) => r.role.name),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});
//
// GET USER
//
router.get("/user", authMiddleware, async (req, res) => {
  res.json({
    message: "Token verified successfully",
    user: req.user,
  });
});

export default router;
