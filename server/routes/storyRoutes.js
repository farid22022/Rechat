import express from "express";
import { createStory, deleteStory, getStories, markStoryViewed } from "../controllers/storyController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getStories);
router.post("/", upload.single("media"), createStory);
router.post("/:id/view", markStoryViewed);
router.delete("/:id", deleteStory);

export default router;
