import { Router } from "express";

import {
  createTemplate,
  updateTemplate,
  publishTemplate,
} from "../../controllers/admin/template.admin.controller.js";
import { authMiddleware } from "../../middleware/auth.js";
import { isAdmin } from "../../middleware/admin.middleware.js";

const router = Router();

router.post("/", authMiddleware, isAdmin, createTemplate);
router.put("/:id", authMiddleware, isAdmin, updateTemplate);
router.post("/:id/publish", authMiddleware, isAdmin, publishTemplate);

export default router;
