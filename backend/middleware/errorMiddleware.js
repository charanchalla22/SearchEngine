const errorMiddleware = (err, req, res, next) => {
  console.error("\n========== BACKEND ERROR ==========");
  console.error("Request:", req.method, req.originalUrl);
  console.error("Message:", err.message);
  console.error("Stack:", err.stack);
  console.error("===================================\n");

  if (res.headersSent) {
    return next(err);
  }

  return res.status(500).json({
    success: false,
    error: {
      code: "BACKEND_UNAVAILABLE",
      message: "Something went wrong. Please try again later."
    }
  });
};

module.exports = errorMiddleware;
