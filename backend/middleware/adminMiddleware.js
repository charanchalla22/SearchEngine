
const adminMiddleware = (req, res, next) => {
  try {
    // Check whether the user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          code: "UNAUTHENTICATED",
          message: "Please log in to continue."
        }
      });
    }

    // Check whether the account is active
    if (req.user.isActive === false) {
      return res.status(403).json({
        success: false,
        error: {
          code: "ACCOUNT_INACTIVE",
          message: "Your account is inactive."
        }
      });
    }

    // Allow only admin roles
    const allowedRoles = ["operator", "super_admin"];

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: {
          code: "ADMIN_ACCESS_DENIED",
          message: "You do not have permission to access this resource."
        }
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = adminMiddleware;
