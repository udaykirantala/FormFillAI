import express from "express";
import { getAllApplications, getApplication, saveApplication } from "../controller/Application.controller.js";


const router = express.Router();

// POST /api/applications         -> save a finished form
// GET  /api/applications         -> list all saved applications
// GET  /api/applications/:id     -> fetch one saved application
router.post("/", saveApplication);
router.get("/", getAllApplications);
router.get("/:id", getApplication);

export default router;