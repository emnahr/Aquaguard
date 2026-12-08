import express from "express";
import { getUsers, getUser, createUser, updateUser, deleteUser } from "../controllers/user.controller.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();
router.use(protect);
router.use(adminOnly); // toute la gestion des comptes est réservée à l'admin

router.get("/", getUsers);
router.get("/:id", getUser);
router.post("/", createUser);
router.put("/:id", updateUser);
router.delete("/:id", deleteUser);

export default router;
