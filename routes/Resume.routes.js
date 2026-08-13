import express from "express";
import multer from "multer";
import { parseResume } from "../controller/Resume.controller.js";

const router = express.Router();

const upload = multer({
    storage:multer.memoryStorage(),
    limits:{fileSize:5*1024*1024},
})


router.post("/parse",upload.single("file"),parseResume)

export default router;