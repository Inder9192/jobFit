import { callBedrock } from "../Services/bedrockService.js";

// JSON cleanup helper
function fixJson(jsonString) {
  return jsonString
    .replace(/(\r\n|\n|\r)/gm, " ")   // remove newlines
    .replace(/,(\s*[}\]])/g, "$1")   // remove trailing commas
    .replace(/“|”/g, '"')            // replace fancy quotes
    .trim();
}

export const analyzeResume = async (req, res) => {
  try {
    const { resumeText } = req.body;

    if (!resumeText) {
      return res.status(400).json({ message: "Resume text is required" });
    }

    const safeText = resumeText.substring(0, 8000); // safety limit

    const prompt = `
Extract the following ATS-relevant fields from the resume:

- skills (technical skills only)
- technologies (frameworks, libraries, cloud services)
- keywords (important resume keywords)
- experienceYears (estimate if possible)
- education (list of degrees with institute + year)
- projects (title + short description)

Return ONLY valid JSON in EXACTLY this format:

{
  "skills": [],
  "technologies": [],
  "keywords": [],
  "experienceYears": "",
  "education": [],
  "projects": []
}

DO NOT include any explanation or intro text.

Resume:
${safeText}
`;

    const aiRaw = await callBedrock(prompt);

    let parsed;
    try {
      // Extract JSON between first { and last }
      const jsonMatch = aiRaw.match(/\{[\s\S]*\}/);

      if (!jsonMatch) {
        console.log("NO JSON FOUND → RAW OUTPUT:", aiRaw);
        throw new Error("No valid JSON found in AI response");
      }

      const cleanJson = fixJson(jsonMatch[0]); // only JSON content

      parsed = JSON.parse(cleanJson);
    } catch (err) {
      console.log("FAILED TO PARSE JSON → RAW:", aiRaw);
      return res.status(500).json({
        message: "Failed to parse AI JSON",
        error: err.message,
      });
    }

    return res.json({
      skills: parsed.skills || [],
      technologies: parsed.technologies || [],
      keywords: parsed.keywords || [],
      experienceYears: parsed.experienceYears || "",
      education: parsed.education || [],
      projects: parsed.projects || [],
      raw: parsed,
    });

  } catch (e) {
    console.log("analyzeResume Error →", e);
    return res.status(500).json({
      message: "AI Resume Analysis Failed",
      error: e.message,
    });
  }
};
