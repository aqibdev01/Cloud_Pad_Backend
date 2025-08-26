import express from "express";
import User from "../models/User.js";
import { body, validationResult } from "express-validator";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fetchUser from "../middleware/fetchuser.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.send(req.body);
});

router.post(
  "/createUser",
  [
    body("name", "Not a valid Name").notEmpty(),
    body("email", "Not a valid Email").isEmail().notEmpty(),
    body("password", "Not a valid Password").isLength({ min: 8 }),
  ],
  async (req, res) => {
    let success = false;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: success, errors: errors.array() });
    }
    try {
      let user = await User.findOne({ email: req.body.email });
      if (user) {
        return res
          .status(400)
          .json({ success: success, error: "Email already exists" });
      }
      const salt = await bcrypt.genSalt(10);
      const secPassword = await bcrypt.hash(req.body.password, salt);
      user = await User.create({
        name: req.body.name,
        email: req.body.email,
        password: secPassword,
      });
      let data = {
        user: {
          id: user.id,
        },
      };

      const authToken = jwt.sign(data, process.env.JWT_SECRET);

      res.json({ success: true, authToken: authToken });
    } catch (error) {
      console.error(error.message);
      res.status(500).json({ success: success, error: "Some Error Occured" });
    }
  }
);

router.post(
  "/login",
  [
    body("email", "Enter a corect address").isEmail(),
    body("password", "Password cannot be blank").exists(),
  ],
  async (req, res) => {
    let success = false;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: success, error: errors.array() });
    }

    const { email, password } = req.body;
    try {
      let user = await User.findOne({ email });
      if (!user) {
        return res
          .status(400)
          .json({ success: success, errors: "Invalid credentials" });
      }
      const passwordCompare = await bcrypt.compare(password, user.password);
      if (!passwordCompare) {
        return res
          .status(400)
          .json({ success: success, errors: "Invalid credentials" });
      }
      let data = {
        user: {
          id: user.id,
        },
      };
      const authToken = jwt.sign(data, process.env.JWT_SECRET);
      res.json({ success: true, authToken: authToken });
    } catch (error) {
      console.error(error.message);
      res.status(500).json({ success: success, error: "Internal Server Error" });
    }
  }
);

router.post("/getUser", fetchUser, async (req, res) => {
  let success = false;
  try {
    let userId = req.user.id;
    const user = await User.findById(userId).select("-password");
    res.json({ success: true, user: user });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: success, error: "Internal Server Error" });
  }
});
export default router;
