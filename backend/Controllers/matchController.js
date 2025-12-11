// ---------- SMART NORMALIZATION ----------
function normalize(str) {
  if (!str) return "";

  let s = String(str).toLowerCase().trim();

  // remove punctuation
  s = s.replace(/[\.\,\(\)]/g, " ");

  // simplify framework variations
  s = s.replace(/\breact js\b/g, "react");
  s = s.replace(/\breactjs\b/g, "react");

  s = s.replace(/\bnode js\b/g, "node");
  s = s.replace(/\bnodejs\b/g, "node");

  s = s.replace(/\bexpress js\b/g, "express");
  s = s.replace(/\bexpressjs\b/g, "express");

  // AWS mapping
  if (s.includes("aws")) s = "aws";

  // cleanup extra spaces
  return s.replace(/\s+/g, " ").trim();
}


export const matchResumeToJD = async (req, res) => {
  try {
    const { resumeData, jdData } = req.body;

    if (!resumeData || !jdData) {
      return res.status(400).json({ message: "Resume data and JD data are required" });
    }

    // Normalized lists
    const resumeSkills = resumeData.skills.map(normalize);
    const jdSkills = jdData.requiredSkills.map(normalize);

    // ---------- SKILLS MATCHING ----------
    const matchedSkills = jdSkills.filter(skill => resumeSkills.includes(skill));
    const missingSkills = jdSkills.filter(skill => !resumeSkills.includes(skill));

    const skillMatchPercent =
      jdSkills.length > 0
        ? Math.round((matchedSkills.length / jdSkills.length) * 100)
        : 0;


    // ---------- TECHNOLOGY MATCHING ----------
    const resumeTech = resumeData.technologies.map(normalize);
    const jdTech = jdData.preferredSkills.map(normalize);

    const matchedTechnologies = jdTech.filter(t => resumeTech.includes(t));
    const missingTechnologies = jdTech.filter(t => !resumeTech.includes(t));

    const techMatchPercent =
      jdTech.length > 0
        ? Math.round((matchedTechnologies.length / jdTech.length) * 100)
        : 0;


    // ---------- KEYWORD MATCHING ----------
    const resumeKeywords = resumeData.keywords.map(normalize);
    const jdKeywords = jdData.keywords.map(normalize);

    const matchedKeywords = jdKeywords.filter(k => resumeKeywords.includes(k));
    const missingKeywords = jdKeywords.filter(k => !resumeKeywords.includes(k));

    const keywordMatchPercent =
      jdKeywords.length > 0
        ? Math.round((matchedKeywords.length / jdKeywords.length) * 100)
        : 0;


    // ---------- EXPERIENCE MATCHING ----------
    const resumeYears = Number(resumeData.experienceYears?.match(/\d+/)?.[0] || 0);
    const jdYears = Number(jdData.experience?.match(/\d+/)?.[0] || 0);

    let experienceMatchPercent = 0;
    let experienceGap = 0;

    if (jdYears > 0) {
      if (resumeYears >= jdYears) {
        experienceMatchPercent = 100;
      } else {
        experienceMatchPercent = Math.round((resumeYears / jdYears) * 100);
        experienceGap = jdYears - resumeYears;
      }
    }


    // ---------- FINAL ATS SCORE ----------
    const finalScore =
      skillMatchPercent * 0.5 +
      techMatchPercent * 0.2 +
      keywordMatchPercent * 0.15 +
      experienceMatchPercent * 0.15;

    const atsScore = Math.round(finalScore);


    // ---------- RECOMMENDATIONS ----------
    let recommendations = [];

    if (missingSkills.length > 0)
      recommendations.push(`You are missing required skills: ${missingSkills.join(", ")}`);

    if (missingTechnologies.length > 0)
      recommendations.push(`Missing technologies: ${missingTechnologies.join(", ")}`);

    if (missingKeywords.length > 0)
      recommendations.push(`Add keywords: ${missingKeywords.join(", ")}`);

    if (experienceGap > 0)
      recommendations.push(`Job requires ${experienceGap} more year(s) of experience.`);

    if (recommendations.length === 0)
      recommendations.push("Your resume aligns very well with this job!");


    // ---------- RESPONSE ----------
    return res.json({
      atsScore,
      skillMatchPercent,
      techMatchPercent,
      keywordMatchPercent,
      experienceMatchPercent,
      matchedSkills,
      missingSkills,
      matchedTechnologies,
      missingTechnologies,
      matchedKeywords,
      missingKeywords,
      experienceGap,
      recommendations
    });

  } catch (err) {
    return res.status(500).json({
      message: "ATS Matching Failed",
      error: err.message,
    });
  }
};
