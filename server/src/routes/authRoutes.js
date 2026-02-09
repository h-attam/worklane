import { Router } from "express";
import { findUserByEmail } from "../services/storeService.js";
import { createToken, comparePassword } from "../services/authService.js";

const router = Router();

router.post("/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ message: "Geçersiz kimlik bilgileri." });
  }
  const isValid = await comparePassword(password, user.password);
  if (!isValid) {
    return res.status(401).json({ message: "Geçersiz kimlik bilgileri." });
  }
  const token = createToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });
  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
  });
});

export default router;
