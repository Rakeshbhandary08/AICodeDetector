// backend/score.js

// Weights for when geminiResult is passed in later (must add up to 1)
const HEURISTIC_WEIGHT = 0.4;
const GEMINI_WEIGHT = 0.6;

/**
 * Input:  signals array from detectSignals(code)
 *         Each item: { id, triggered, weight, value, reason }
 * Output: number from 0 to 100 (rounded integer)
 */
function calculateHeuristicScore(signals) {
  // TODO 1: Guard against empty input or invalid array (return 0)
  if(!Array.isArray(signals) || signals.length === 0) return 0;

  // TODO 2: Calculate maxPossibleWeight (sum of all signal.weight)
  //         Avoid hardcoding 58 so adding new signals later still works
   let maxPossibleWeight=signals.reduce((a,s)=>s.weight+a,0)

  // TODO 3: Guard against maxPossibleWeight === 0 (avoid dividing by zero / NaN)
  if(maxPossibleWeight <= 0){
    return 0;
  }

  // TODO 4: Calculate triggeredWeight (sum of weight only where signal.triggered === true)
  let triggeredWeight=signals.reduce((a,c)=>a + (c.triggered === true ? c.weight : 0),0)

  // TODO 5: Scale to 0–100 and return Math.round(...)
  return Math.round((triggeredWeight / maxPossibleWeight) * 100);
}

/**
 * Input:  score (number)
 * Output: string verdict label
 * Suggested bands:
 *   >= 70 -> "Likely AI-Assisted"
 *   >= 40 -> "Mixed / Edited"
 *   <  40 -> "Likely Human"
 */

function getVerdict(score) {
  // TODO: Return the matching label based on score
  if(score >= 70){
    return "Likely AI-Assisted"
  }
  else if(score >= 40){
    return 'Mixed / Edited'
  }
  else{
    return "Likely Human"
  }
}

/**
 * Input:  signals array, optional geminiResult
 * Output: array of non-empty reason strings, strongest clues first
 */
function extractReasons(signals, geminiResult = null) {
  // TODO 1: Filter signals where triggered is true AND reason is truthy
     let filterSignals=Array.isArray(signals) ? signals.filter((s)=>s.triggered === true && typeof s.reason === 'string' && s.reason.trim().length > 0) : [] 

  // TODO 2: Sort descending by weight so the biggest clue appears first
  filterSignals.sort((a,b)=>b.weight - a.weight)

  // TODO 3: Map each item to its signal.reason string
  let reasons=filterSignals.map((s)=>s.reason.trim())

  // TODO 4: If geminiResult?.reasons is an array, merge those reasons in too
  const llmReason=Array.isArray(geminiResult?.reasons) ? geminiResult.reasons
      .filter((r) => typeof r === "string" && r.trim().length > 0)
      .map((r) => r.trim()) : []

  return [...reasons,...llmReason]
}

/**
 * Input:  heuristicScore (0–100), optional geminiResult ({ score, reasons })
 * Output: final clamped integer score (0–100)
 */
function blendScores(heuristicScore, geminiResult = null) {
  // TODO 1: If geminiResult is null (or geminiResult.score isn't a valid number),
  //         just return heuristicScore
   if(!Number.isFinite(geminiResult?.score)){
     return heuristicScore
   }
    
  // TODO 2: Compute weighted average using HEURISTIC_WEIGHT and GEMINI_WEIGHT
  const weighted_average=(heuristicScore * HEURISTIC_WEIGHT) + (geminiResult?.score * GEMINI_WEIGHT)
  
  // TODO 3: Clamp between 0 and 100 and round to nearest integer
  return Math.round(Math.max(0,Math.min(weighted_average,100)))
}

/**
 * Main entry function
 * Input:  signals (from signals.js), geminiResult (optional, defaults to null)
 * Output: { score, verdict, reasons, source }
 */
export function calculateScore(signals = [], geminiResult = null) {
  // TODO 1: Compute heuristicScore
  let heuristicScore=calculateHeuristicScore(signals)

  // TODO 2: Compute final score with blendScores(...)
  let finalScore=blendScores(heuristicScore,geminiResult)

  // TODO 3: Compute verdict with getVerdict(...)
  const verdict=getVerdict(finalScore)

  // TODO 4: Collect reasons with extractReasons(...)
  const reasons=extractReasons(signals,geminiResult)

  // TODO 5: Set source to "hybrid" if geminiResult has a valid score, else "heuristics_only"
  const source = Number.isFinite(geminiResult?.score) ? "hybrid": "heuristics_only";

  // TODO 6: Return { score, verdict, reasons, source }
  return {score:finalScore,verdict,reasons,source}
}