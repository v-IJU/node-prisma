import express from "express";
import {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
} from "../../controllers/admin/category.admin.controller.js";
import { authMiddleware } from "../../middleware/auth.js";
import { isAdmin } from "../../middleware/admin.middleware.js";

const router = express.Router();

// Create a category
router.post("/", authMiddleware, isAdmin, createCategory);

// Get all categories
router.get("/", authMiddleware, isAdmin, getCategories);

// Update category
router.put("/:id", authMiddleware, isAdmin, updateCategory);

// Delete category
router.delete("/:id", authMiddleware, isAdmin, deleteCategory);

export default router;
