import express from "express";
import { updateField } from "../controller/Update.controller.js";

const router = express.Router();

// POST /api/form/update
// JSON body: { formType: "job", currentData: {...}, instruction: "change course to Degree" }
router.post("/update", updateField);

export default router;