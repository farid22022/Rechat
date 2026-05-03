import express from "express";
import {
  createGroupConversation,
  createPrivateConversation,
  deleteConversation,
  getConversation,
  getConversations,
  updateConversation
} from "../controllers/conversationController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getConversations);
router.post("/private", createPrivateConversation);
router.post("/group", upload.single("photo"), createGroupConversation);
router.get("/:id", getConversation);
router.patch("/:id", upload.single("photo"), updateConversation);
router.delete("/:id", deleteConversation);

export default router;
