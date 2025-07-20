const { Router } = require("express");
const { body, validationResult } = require("express-validator");
const User = require("../models/user");

const router = Router();

router.get("/signin", (req, res) => {
  return res.render("signin");
});

router.get("/signup", (req, res) => {
  return res.render("signup");
});

// POST /signin
router.post(
  "/signin",
  [
    body("email").isEmail().withMessage("Enter a valid email"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render("signin", {
        error: errors.array()[0].msg, // Show first error
      });
    }

    const { email, password } = req.body;
    try {
      const token = await User.matchPasswordAndGenerateToken(email, password);
      return res.cookie("token", token).redirect("/");
    } catch {
      return res.render("signin", {
        error: "Incorrect email or password",
      });
    }
  }
);

// GET /logout
router.get("/logout", (req, res) => {
  res.clearCookie("token").redirect("/");
});

// POST /signup
router.post(
  "/signup",
  [
    body("fullName").notEmpty().withMessage("Full name is required"),
    body("email").isEmail().withMessage("Enter a valid email"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render("signup", {
        error: errors.array()[0].msg, // Show first error
      });
    }

    const { fullName, email, password } = req.body;
    try {
      await User.create({ fullName, email, password });
      return res.redirect("/");
    } catch (error) {
      return res.render("signup", {
        error: "User registration failed. Try again.",
      });
    }
  }
);

module.exports = router;
