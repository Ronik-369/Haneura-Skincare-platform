const QUESTION_WEIGHTS = {
  q1: { 'Smooth and even': 1, 'Rough and flaky': -2, 'Greasy or slick': 3, 'Uneven with enlarged pores': 2 },
  q2: { 'Rarely reacts': 1, 'Frequently red or irritated': -1, 'Slight tingling initially': 0, 'Extremely sensitive': -3 },
  q3: { 'Active Acne/Breakouts': 2, 'Fine lines and aging': -1, 'Hyperpigmentation/Dark spots': 0, 'Dehydration and dullness': -2 },
  q4: { 'Multiple times daily': -1, 'Once daily': 0, 'Occasionally': 1, 'Rarely': 2 },
  q5: { 'Tight and uncomfortable': -3, 'Oily all over': 3, 'Oily only in the T-zone': 1, 'Balanced and comfortable': 0 },
  q6: { 'Yes, daily': -1, 'Yes, few times a week': 0, 'No, never': 1, 'I used to in the past': 0 },
  q7: { 'Nearly invisible': -1, 'Visible but not enlarged': 0, 'Enlarged and prone to congestion': 2, 'Very large and visible': 3 },
  q8: { 'Within 2-3 days': 0, 'Takes a week or more': -1, 'Leaves a dark mark for weeks': 1, 'Heals but remains red': -1 },
  q9: { 'Air-conditioned office': -1, 'High humidity/Outdoors': 2, 'Dry/Cold climate': -2, 'High pollution urban area': 1 },
  q10: { 'Very hydrated': 0, 'Slightly dehydrated': -1, 'Chronically dry': -3, 'Oily surface but feels tight': 2 }
};

function detectConcerns(answers) {
  const concerns = [];
  if (answers.q3 === 'Active Acne/Breakouts' || answers.q7 === 'Enlarged and prone to congestion') {
    concerns.push('Acne');
  }
  if (answers.q2 === 'Extremely sensitive' || answers.q2 === 'Frequently red or irritated') {
    concerns.push('Sensitivity');
  }
  if (answers.q3 === 'Hyperpigmentation/Dark spots' || answers.q8 === 'Leaves a dark mark for weeks') {
    concerns.push('Pigmentation');
  }
  if (answers.q10 === 'Chronically dry' || answers.q10 === 'Slightly dehydrated') {
    concerns.push('Dehydration');
  }
  return concerns;
}

function computeConfidence(answers) {
  let score = 0;
  const pairs = [['q5', 'q10'], ['q1', 'q7'], ['q2', 'q8']];
  pairs.forEach(([a, b]) => {
    const wa = QUESTION_WEIGHTS[a][answers[a]] ?? 0;
    const wb = QUESTION_WEIGHTS[b][answers[b]] ?? 0;
    if (Math.sign(wa) === Math.sign(wb) && wa !== 0) score += 33;
  });
  return Math.min(100, Math.max(0, score));
}

function analyzeSkin(answers) {
  const composite = Object.entries(answers).reduce((sum, [qId, opt]) => {
    return sum + (QUESTION_WEIGHTS[qId]?.[opt] ?? 0);
  }, 0);

  const skinType = composite > 5 ? 'Oily' : composite < 0 ? 'Dry' : 'Combination';
  const concerns = detectConcerns(answers);
  const confidence = computeConfidence(answers);

  return { skinType, concerns, confidence };
}

module.exports = { analyzeSkin, detectConcerns, computeConfidence, QUESTION_WEIGHTS };
