import { callBedrock } from "../Services/bedrockService.js";

function fixJson(jsonString) {
  return jsonString
    .replace(/(\r\n|\n|\r)/gm, " ")
    .replace(/,(\s*[}\]])/g, "$1")
    .replace(/“|”/g, '"')
    .trim();
}

export const analyzeJobDescription = async (req, res) => {
  try {
    const { jobDescription } = req.body;

    if (!jobDescription) {
      return res.status(400).json({ message: "Job description is required" });
    }

    const prompt = `
Extract ATS-relevant fields from this job description:

- requiredSkills
- preferredSkills
- job_role
- years_experience
- key_responsibilities
- keywords

Return ONLY valid JSON:

{
  "requiredSkills": [],
  "preferredSkills": [],
  "job_role": "",
  "years_experience": "",
  "key_responsibilities": [],
  "keywords": []
}

Job Description:
${jobDescription}
`;

    const aiRaw = await callBedrock(prompt);

    let parsed;
    try {
      parsed = JSON.parse(fixJson(aiRaw));
    } catch (err) {
      console.log("RAW AI OUTPUT:", aiRaw);
      return res.status(500).json({
        message: "Failed to parse AI JSON",
        error: err.message,
      });
    }

    return res.json({
      requiredSkills: parsed.requiredSkills || [],
      preferredSkills: parsed.preferredSkills || [],
      role: parsed.job_role || "",
      experience: parsed.years_experience || "",
      responsibilities: parsed.key_responsibilities || [],
      keywords: parsed.keywords || [],
      rawResponse: parsed,
    });

  } catch (err) {
    console.log("JD Analyzer Error →", err);
    return res.status(500).json({
      message: "AI JD Analysis Failed",
      error: err.message,
    });
  }
};
