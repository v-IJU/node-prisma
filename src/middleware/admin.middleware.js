export const isAdmin = (req, res, next) => {
  try {
    const userRoles = req.user?.roles || [];

    const isAdmin = userRoles.some((r) => r.role?.name === "Admin");

    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin only.",
        roles: userRoles.map((r) => r.role?.name),
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({ message: "Role check failed", error });
  }
};

export const isManager = (req, res, next) => {
  if (req.user.role !== "MANAGER") {
    return res.status(403).json({ message: "Access denied. Manager only." });
  }
  next();
};
