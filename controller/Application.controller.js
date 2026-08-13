import Application from "../models/Application.model.js";

export const saveApplication = async (req, res) => {
  try {
    const { formType, data, sourceFile } = req.body;

    if (!formType) {
      return res.status(400).json({ error: "formType is required" });
    }
    if (!data || typeof data !== "object") {
      return res.status(400).json({ error: "data object is required" });
    }

    const application = await Application.create({
      formType,
      data,
      sourceFile: sourceFile || null,
    });

    return res.status(201).json(application);
  } catch (err) {
    console.error("saveApplication error:", err.message);
    return res.status(500).json({ error: "Failed to save application" });
  }
};

export const getApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }

    return res.status(200).json(application);
  } catch (err) {
    console.error("getApplication error:", err.message);
    return res.status(500).json({ error: "Failed to fetch application" });
  }
};

export const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find().sort({ createdAt: -1 });
    return res.status(200).json(applications);
  } catch (err) {
    console.error("getAllApplications error:", err.message);
    return res.status(500).json({ error: "Failed to fetch applications" });
  }
};