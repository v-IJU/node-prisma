import prisma from "../../prismaClient.js";

/**
 * Admin – Create Template
 */
export const createTemplate = async (req, res) => {
  try {
    const { title, slug, description, price, categoryId, tagIds } = req.body;

    // ----------------------------
    // 1. BASIC VALIDATION
    // ----------------------------
    if (!title || !slug || !price || !categoryId) {
      return res.status(400).json({
        success: false,
        message: "title, slug, price, and categoryId are required",
      });
    }

    if (isNaN(price)) {
      return res.status(400).json({
        success: false,
        message: "price must be a valid number",
      });
    }

    if (!Array.isArray(tagIds) && tagIds !== undefined) {
      return res.status(400).json({
        success: false,
        message: "tagIds must be an array",
      });
    }

    // ----------------------------
    // 2. CHECK UNIQUE SLUG
    // ----------------------------
    const existingSlug = await prisma.template.findUnique({
      where: { slug },
    });

    if (existingSlug) {
      return res.status(409).json({
        success: false,
        message: "Slug already exists",
      });
    }

    // ----------------------------
    // 3. CHECK CATEGORY EXISTS
    // ----------------------------
    const categoryExists = await prisma.category.findUnique({
      where: { id: Number(categoryId) },
    });

    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: "Category does not exist",
      });
    }

    // ----------------------------
    // 4. CHECK ALL TAGS EXISTS
    // ----------------------------
    if (tagIds && tagIds.length > 0) {
      const tags = await prisma.tag.findMany({
        where: { id: { in: tagIds } },
      });

      if (tags.length !== tagIds.length) {
        return res.status(400).json({
          success: false,
          message: "One or more tagIds are invalid",
        });
      }
    }

    // ----------------------------
    // 5. CREATE TEMPLATE
    // ----------------------------
    const template = await prisma.template.create({
      data: {
        title,
        slug,
        longDescription: description,
        price: Number(price),
        primaryCategoryId: Number(categoryId),
        tags: tagIds ? { connect: tagIds.map((id) => ({ id })) } : undefined,
        createdById: req.user.id, // admin user ID
      },
      include: {
        category: true,
        tags: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Template created successfully",
      template,
    });
  } catch (err) {
    console.error("Create Template Error:", err);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err.message,
    });
  }
};

/**
 * Admin – Update Template
 */
export const updateTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, slug, description, price, categoryId, tagIds } = req.body;

    const templateExists = await prisma.template.findUnique({
      where: { id: Number(id) },
    });

    if (!templateExists) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    const updated = await prisma.template.update({
      where: { id: Number(id) },
      data: {
        title,
        slug,
        description,
        price: Number(price),
        categoryId,
        tags: tagIds ? { set: tagIds.map((id) => ({ id })) } : undefined,
      },
      include: {
        category: true,
        tags: true,
      },
    });

    res.json({
      success: true,
      message: "Template updated successfully",
      template: updated,
    });
  } catch (err) {
    console.error("Update Template Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Admin – Publish / Unpublish Template
 */
export const publishTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPublished } = req.body; // true or false

    const template = await prisma.template.findUnique({
      where: { id: Number(id) },
    });

    if (!template) {
      return res.status(404).json({
        success: false,
        message: "Template not found",
      });
    }

    const updated = await prisma.template.update({
      where: { id: Number(id) },
      data: {
        isPublished: Boolean(isPublished),
        publishedAt: isPublished ? new Date() : null,
      },
    });

    res.json({
      success: true,
      message: isPublished ? "Template published" : "Template unpublished",
      template: updated,
    });
  } catch (err) {
    console.error("Publish Template Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * Admin – Upload New Version (Scaffold)
 * You can integrate S3 / Cloud storage later.
 */
export const uploadVersion = async (req, res) => {
  try {
    const { id } = req.params;
    const { version, fileUrl, notes } = req.body;

    const exists = await prisma.template.findUnique({
      where: { id: Number(id) },
    });

    if (!exists) {
      return res
        .status(404)
        .json({ success: false, message: "Template not found" });
    }

    const newVersion = await prisma.templateVersion.create({
      data: {
        version,
        notes,
        fileUrl,
        templateId: Number(id),
      },
    });

    res.status(201).json({
      success: true,
      message: "New version uploaded",
      version: newVersion,
    });
  } catch (err) {
    console.error("Upload Version Error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
