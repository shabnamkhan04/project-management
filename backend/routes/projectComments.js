import express from "express";
import { addComment, getComments } from "../controllers/projectCommentController.js";
const router = express.Router();

router.get("/:projectId/comments", getComments);
router.post("/:projectId/comments", addComment);

export default router;
