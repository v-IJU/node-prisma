import prisma from "../../prismaClient.js";
import slugify from "slugify";

// Create a Category
export const createCategory = async (req, res) => {
  try {
    const { name, parentId } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const slug = slugify(name, { lower: true, strict: true });

    // Check if category already exists
    const exists = await prisma.category.findUnique({ where: { slug } });
    if (exists) {
      return res
        .status(400)
        .json({ message: "Category already exists with this name" });
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        parentId: parentId || null,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    console.error("Create Category Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get categories
export const getCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: { children: true },
      orderBy: { id: "desc" },
    });

    return res.status(200).json({ success: true, categories });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update category
export const updateCategory = async (req, res) => {
  try {
    const { name, parentId } = req.body;
    const { id } = req.params;

    const slug = name
      ? slugify(name, { lower: true, strict: true })
      : undefined;

    const updatedCategory = await prisma.category.update({
      where: { id: Number(id) },
      data: {
        name,
        slug,
        parentId: parentId || null,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category: updatedCategory,
    });
  } catch (error) {
    console.error("Update Category Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Delete category
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.category.delete({ where: { id: Number(id) } });

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Delete Category Error:", error);
    res.status(500).json({ message: error.message });
  }
};
