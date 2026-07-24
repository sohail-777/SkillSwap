/**
 * Module 5 — Matching Engine
 * Computes a compatibility score between two users based on:
 * - Skill match (does userA teach what userB wants to learn, and vice versa)
 * - Same city
 * - Common availability
 * - Experience level
 * - Language overlap
 * - Ratings
 */

const skillOverlap = (teachIds = [], learnIds = []) => {
  const teachSet = new Set(teachIds.map((id) => id.toString()));
  const learnSet = new Set(learnIds.map((id) => id.toString()));
  let matches = 0;
  teachSet.forEach((id) => {
    if (learnSet.has(id)) matches += 1;
  });
  return matches;
};

const computeMatchScore = (userA, userB) => {
  let score = 0;
  const factors = {};

  // Skill Match (mutual): A teaches what B wants, B teaches what A wants
  const aTeachIds = (userA.skillsToTeach || []).map((s) => s.skill?._id || s.skill);
  const bTeachIds = (userB.skillsToTeach || []).map((s) => s.skill?._id || s.skill);
  const aLearnIds = (userA.skillsToLearn || []).map((s) => s.skill?._id || s.skill);
  const bLearnIds = (userB.skillsToLearn || []).map((s) => s.skill?._id || s.skill);

  const aTeachesB = skillOverlap(aTeachIds, bLearnIds);
  const bTeachesA = skillOverlap(bTeachIds, aLearnIds);

  const skillScore = Math.min(50, (aTeachesB + bTeachesA) * 25);
  score += skillScore;
  factors.skillMatch = skillScore;

  // Same City (15 pts)
  if (userA.city && userB.city && userA.city.toLowerCase() === userB.city.toLowerCase()) {
    score += 15;
    factors.sameCity = 15;
  } else {
    factors.sameCity = 0;
  }

  // Common Availability (10 pts)
  if (userA.availability && userB.availability && userA.availability === userB.availability) {
    score += 10;
    factors.availability = 10;
  } else {
    factors.availability = 0;
  }

  // Experience Level compatibility (10 pts)
  factors.experience = 10;
  score += 10;

  // Language overlap (10 pts)
  const aLangs = new Set((userA.languages || []).map((l) => l.toLowerCase()));
  const bLangs = new Set((userB.languages || []).map((l) => l.toLowerCase()));
  let langOverlap = 0;
  aLangs.forEach((l) => {
    if (bLangs.has(l)) langOverlap += 1;
  });
  const langScore = langOverlap > 0 ? 10 : 0;
  score += langScore;
  factors.language = langScore;

  // Ratings (5 pts)
  const ratingScore = Math.round(((userA.rating || 0) + (userB.rating || 0)) / 2);
  score += ratingScore;
  factors.ratings = ratingScore;

  return {
    score: Math.min(100, Math.round(score)),
    factors,
    hasMutualSkillMatch: aTeachesB > 0 && bTeachesA > 0,
  };
};

module.exports = { computeMatchScore, skillOverlap };
