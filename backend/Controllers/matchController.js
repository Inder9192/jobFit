// ---------- GENERIC NORMALIZATION + FUZZY MATCH ----------

function normalize(str) {
  if (!str) return "";
  let s = String(str).toLowerCase().trim();

  // remove punctuation
  s = s.replace(/[\.\,\(\)\-_/]/g, " ");

  // common synonym normalization
  const map = {
    "javascript": "js",
    "node js": "node",
    "nodejs": "node",
    "express js": "express",
    "expressjs": "express",
    "react js": "react",
    "reactjs": "react",
    "amazon web services": "aws",
    "machine learning": "ml",
    "artificial intelligence": "ai",
    "postgres": "postgresql",
    "tensorflow": "tf",
    "c plus plus": "cpp",
    "c++": "cpp",
  };

  Object.keys(map).forEach(key => {
    // escape any regex-special chars in the key (eg. C++) and match whole tokens
    const escKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // use non-word boundary pattern to correctly match keys that contain non-word chars
    s = s.replace(new RegExp(`(^|\\W)${escKey}(?=\\W|$)`, "g"), `$1${map[key]}`);
  });

  // collapse multi-spaces
  return s.replace(/\s+/g, " ").trim();
}


// fuzzy similarity (token level)
function isSimilar(a, b) {
  if (!a || !b) return false;

  a = normalize(a);
  b = normalize(b);

  if (a === b) return true;

  // substring similarity
  if (a.includes(b) || b.includes(a)) return true;

  // token intersection
  const aTokens = a.split(" ");
  const bTokens = b.split(" ");

  return aTokens.some(token => bTokens.includes(token));
}



// ================= MAIN MATCH CONTROLLER ==================
export const matchResumeToJD = async (req, res) => {
  try {
    const { resumeData, jdData } = req.body;

    if (!resumeData || !jdData) {
      return res.status(400).json({ message: "Resume data and JD data are required" });
    }


    // ---------- SKILLS ----------
    const resumeSkills = resumeData.skills.map(normalize);
    const jdSkills = jdData.requiredSkills.map(normalize);

    const matchedSkills = jdSkills.filter(js =>
      resumeSkills.some(rs => isSimilar(rs, js))
    );

    const missingSkills = jdSkills.filter(
      js => !resumeSkills.some(rs => isSimilar(rs, js))
    );

    const skillMatchPercent =
      jdSkills.length > 0
        ? Math.round((matchedSkills.length / jdSkills.length) * 100)
        : 0;



    // ---------- TECHNOLOGIES ----------
    const resumeTech = resumeData.technologies.map(normalize);
    const jdTech = jdData.preferredSkills.map(normalize);

    const matchedTechnologies = jdTech.filter(jt =>
      resumeTech.some(rt => isSimilar(rt, jt))
    );

    const missingTechnologies = jdTech.filter(
      jt => !resumeTech.some(rt => isSimilar(rt, jt))
    );

    const techMatchPercent =
      jdTech.length > 0
        ? Math.round((matchedTechnologies.length / jdTech.length) * 100)
        : 0;



    // ---------- KEYWORDS ----------
    const resumeKeywords = resumeData.keywords.map(normalize);
    const jdKeywords = jdData.keywords.map(normalize);

    const matchedKeywords = jdKeywords.filter(jk =>
      resumeKeywords.some(rk => isSimilar(rk, jk))
    );

    const missingKeywords = jdKeywords.filter(
      jk => !resumeKeywords.some(rk => isSimilar(rk, jk))
    );

    const keywordMatchPercent =
      jdKeywords.length > 0
        ? Math.round((matchedKeywords.length / jdKeywords.length) * 100)
        : 0;



    // ---------- EXPERIENCE ----------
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



    // ---------- FINAL DYNAMIC ATS SCORE ----------
    let weights = {
      skills: 0.5,
      tech: 0.2,
      keywords: 0.15,
      experience: 0.15
    };

    if (jdTech.length === 0) weights.tech = 0;
    if (jdKeywords.length === 0) weights.keywords = 0;

    const totalWeight =
      weights.skills + weights.tech + weights.keywords + weights.experience;

    const atsScore = Math.round(
      (skillMatchPercent * weights.skills +
        techMatchPercent * weights.tech +
        keywordMatchPercent * weights.keywords +
        experienceMatchPercent * weights.experience) /
        totalWeight
    );



    // ---------- RECOMMENDATIONS ----------
    let recommendations = [];

    if (missingSkills.length > 0)
      recommendations.push(`Missing required skills: ${missingSkills.join(", ")}`);

    if (missingTechnologies.length > 0)
      recommendations.push(`Missing technologies: ${missingTechnologies.join(", ")}`);

    if (missingKeywords.length > 0)
      recommendations.push(`Missing important keywords: ${missingKeywords.join(", ")}`);

    if (experienceGap > 0)
      recommendations.push(
        `Job requires ${experienceGap} more year(s) experience — highlight projects, internships, freelance work.`
      );

    if (recommendations.length === 0)
      recommendations.push("Excellent match! Your resume aligns very well.");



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
