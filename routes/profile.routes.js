import express from "express";
import { ingestHandler } from "../controllers/profile.controller.js";
import { upload } from "../config/multer.js";
const router = express.Router();
router.post("/ingest",upload.single("image"), ingestHandler);
export default router;
