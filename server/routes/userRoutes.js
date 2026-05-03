import express from "express";
import { getUser, registerPushToken, removePushToken, searchUsers, updateAvatar, updateProfile } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/search", searchUsers);
router.post("/push-token", registerPushToken);
router.delete("/push-token", removePushToken);
router.get("/:id", getUser);
router.patch("/profile", updateProfile);
router.patch("/avatar", upload.single("avatar"), updateAvatar);

export default router;
