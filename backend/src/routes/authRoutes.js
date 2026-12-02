const express = require("express");

const {
  register,
  login,
  trocarSenha,
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.put("/senha", authMiddleware, trocarSenha);

module.exports = router;