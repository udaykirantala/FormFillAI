import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

const FORM_FIELDS = {
  job: ["name", "email", "phone", "course", "skills", "experience"],
  college: ["name", "email", "phone", "course", "priorEducation", "statement"],
};

function cleanJsonResponse(text) {
  return text.replace(/```json/gi, "").replace(/```/g, "").trim();
}

export const updateField = async (req, res) => {
  try {
    const { formType, currentData, instruction } = req.body;

    if (!formType || !FORM_FIELDS[formType]) {
      return res.status(400).json({
        error: `formType must be one of: ${Object.keys(FORM_FIELDS).join(", ")}`,
      });
    }
    if (!currentData || typeof currentData !== "object") {
      return res.status(400).json({ error: "currentData object is required" });
    }
    if (!instruction || typeof instruction !== "string") {
      return res.status(400).json({ error: "instruction text is required" });
    }

    const fields = FORM_FIELDS[formType];

    const prompt = `
You are editing an existing ${formType} application form based on a user instruction.

Allowed fields (only these — never add new keys): ${fields.join(", ")}

Current form data:
${JSON.stringify(currentData, null, 2)}

User instruction:
"${instruction}"

Rules:
- Change ONLY what the instruction asks for. Every other field must stay exactly as it is.
- Never invent information that wasn't given to you.
- If the instruction does not correspond to any of the allowed fields (e.g. it asks
  about something the form doesn't have), do NOT change any data and do NOT add a new key.

Return ONLY valid JSON, no markdown, no explanation, in exactly this shape:
{
  "data": { ...the full updated (or unchanged) form data, same keys as above... },
  "matched": true or false,
  "message": "short plain-English note — what changed, or why nothing matched"
}
`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();
    const cleaned = cleanJsonResponse(rawText);

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error("Gemini returned non-JSON:", rawText);
      return res.status(502).json({
        error: "AI response could not be parsed as JSON",
        raw: rawText,
      });
    }

    return res.status(200).json({
      formType,
      data: parsed.data,
      matched: parsed.matched,
      message: parsed.message,
    });
  } catch (err) {
    console.error("updateField error:", err.message);
    return res.status(500).json({ error: "Failed to apply update" });
  }
};