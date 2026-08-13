import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv"

dotenv.config()
const geminiApiKey = process.env.GEMINI_API_KEY

const genAI = new GoogleGenerativeAI(geminiApiKey);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });



const FORM_FIELDS = {
    job: ["name", "email", "phone", "course", "skills", "experience"],
    college: ["name", "email", "phone", "course", "priorEducation", "statement"]
}


function cleanJsonResponse(text) {
    return text.replace(/```json/gi, "").replace(/```/g, "").trim();
}


export const parseResume = async (req, res, next) => {
    try {
        const { formType } = req.body;

        if (!formType || !FORM_FIELDS[formType]) {
            return res.status(400).json({
                error: `formType must be one of: ${Object.keys(FORM_FIELDS).join(", ")}`,
            });
        }

        if (!req.file) {
            return res.status(400).json({ error: "No resume file uploaded" });
        }

        const fields = FORM_FIELDS[formType];

        const prompt = `
            You are extracting structured data from a resume for a ${formType} application form.
            
            Return ONLY valid JSON, no markdown formatting, no explanation, no code fences.
            Use exactly these keys: ${fields.join(", ")}
            If a field cannot be found in the resume, use an empty string "" — never omit a key,
            never invent information that is not in the resume.
            
            JSON shape:
            ${JSON.stringify(Object.fromEntries(fields.map((f) => [f, ""])), null, 2)}
            `;

        const result = await model.generateContent([
            {
                inlineData: {
                    data: req.file.buffer.toString("base64"),
                    mimeType: req.file.mimetype,
                },
            },
            { text: prompt },
        ]);

        const rawText = result.response.text();
        const cleaned = cleanJsonResponse(rawText);

        let extractedData;
        try {
            extractedData = JSON.parse(cleaned);
        } catch (parseErr) {
            console.error("Gemini returned non-JSON:", rawText);
            return res.status(502).json({
                error: "AI response could not be parsed as JSON",
                raw: rawText,
            });
        }
        return res.status(200).json({
            formType,
            data: extractedData,
            sourceFile: req.file.originalname,
        });
    } catch (error) {
        console.error("parseResume error:", error.message);
        return res.status(500).json({ error: "Failed to parse resume" });
    }
}