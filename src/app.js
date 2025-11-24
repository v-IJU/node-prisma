import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/auth.js";
import prisma from "./prismaClient.js";

const app = express();
const router = express.Router();
app.use(cors());
app.use(express.json());

// Rate limit
app.use(rateLimit({ windowMs: 1 * 60 * 1000, max: 100 }));

// =============================
//   TEST DB CONNECTION ROUTE
// =============================
app.get("/test-db", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`; // simple test query
    res.json({ status: "ok", message: "Database connected successfully!" });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});

// Customer routes
// import customerTemplateRoutes from "./routes/customer/template.customer.routes.js";
// import cartRoutes from "./routes/customer/cart.routes.js";
// import purchaseRoutes from "./routes/customer/purchase.routes.js";

// Admin routes
import adminTemplateRoutes from "./routes/admin/template.admin.routes.js";
import adminCategoryRoutes from "./routes/admin/category.admin.routes.js";
// import adminTagRoutes from "./routes/admin/tag.admin.routes.js";

app.use("/api/v1/auth", authRoutes);

// Admin (secured with middleware)
app.use("/api/v1/admin/templates", adminTemplateRoutes);
app.use("/api/v1/admin/categories", adminCategoryRoutes);
// app.use("/api/v1/admin/tags", adminTagRoutes);

// Customer public template routes
// app.use("/api/v1/templates", customerTemplateRoutes);
// app.use("/api/v1/cart", cartRoutes);
// app.use("/api/v1/purchase", purchaseRoutes);

app.listen(5000, () => console.log("Server running on port 5000"));
