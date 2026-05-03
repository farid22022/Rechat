import express from "express";
import {
  createMessage,
  deleteMessage,
  getMessages,
  reactToMessage,
  updateMessage
} from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/:conversationId", getMessages);
router.post("/", upload.array("files", 5), createMessage);
router.patch("/:id", updateMessage);
router.delete("/:id", deleteMessage);
router.post("/:id/reactions", reactToMessage);

export default router;
