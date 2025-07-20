const { Router } = require("express");
const { body, validationResult } = require("express-validator");
const Blog = require("../models/blog");
const Comment = require("../models/comment");
const multer = require("multer");
const path = require("path");

const router = Router();

// Multer Setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.resolve("./public/uploads"));
  },
  filename: function (req, file, cb) {
    const fileName = `${Date.now()}-${file.originalname}`;
    cb(null, fileName);
  },
});

const upload = multer({ storage: storage });

// GET: Render Add Blog Page
router.get("/add-new", (req, res) => {
  return res.render("addBlog", {
    user: req.user,
  });
});

// GET: View Blog Post
router.get("/:id", async (req, res) => {
  const blog = await Blog.findById(req.params.id).populate("createdBy");
  const comments = await Comment.find({ blogId: req.params.id }).populate(
    "createdBy"
  );
  return res.render("blog", {
    user: req.user,
    blog,
    comments,
  });
});

// POST: Add Comment
router.post(
  "/comment/:blogId",
  [body("content").notEmpty().withMessage("Comment content cannot be empty")],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // You can also choose to show validation error in blog page
      return res.redirect(`/blog/${req.params.blogId}`);
    }

    await Comment.create({
      content: req.body?.content,
      blogId: req.params.blogId,
      createdBy: req.user._id,
    });

    return res.redirect(`/blog/${req.params.blogId}`);
  }
);

// POST: Create Blog
router.post(
  "/",
  upload.single("coverImage"),
  [
    body("title").notEmpty().withMessage("Blog title is required"),
    body("body").notEmpty().withMessage("Blog content is required"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // Optionally render "addBlog" with error message
      return res.render("addBlog", {
        user: req.user,
        error: errors.array()[0].msg,
      });
    }

    const { title, body: content } = req.body;

    const blog = await Blog.create({
      title,
      body: content,
      createdBy: req.user._id,
      coverImageURL: `/uploads/${req.file.filename}`,
    });

    return res.redirect(`/blog/${blog._id}`);
  }
);

module.exports = router;
