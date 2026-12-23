// backend/signals.js

const C_DIRECTIVE_REGEX =
  /^#(include|define|ifdef|ifndef|endif|pragma|if|else|elif|undef)\b/;

const NARRATOR_REGEX =
  /^(step\s*\d+|initialize|init\b|iterate|loop through|traverse|create a|declare|check if|update the|return\b|finally\b|edge case|base case|handle\b)/i;

const LEFTOVER_REGEX =
  /(example usage:|your code here|replace with|as an ai|certainly!|here(?:'s| is) the (?:updated |optimized )?(?:code|solution)|```)/i;

const GUARD_PATTERNS = [
  { label: "JSDoc tags", regex: /@param\b|@returns?\b/i },
  { label: "Array.isArray check", regex: /Array\.isArray\s*\(/ },
  { label: "typeof guard", regex: /typeof\s+\w+\s*!==?\s*['"`]/ },
  { label: "try/catch block", regex: /try\s*\{[\s\S]*?\}\s*catch\b/ },
  { label: "explicit Error throw", regex: /throw\s+new\s+(?:Type|Range)?Error\s*\(/ },
  { label: "Python ValueError/TypeError", regex: /raise\s+(?:Value|Type)Error\s*\(/ },
];

function createSignal({ id, triggered, weight, value, reason }) {
  return {
    id,
    triggered,
    weight,
    value,
    reason: triggered ? reason : null,
  };
}

function extractCommentLines(trimmedLines) {
  const comments = [];
  let inBlockComment = false;

  for (const line of trimmedLines) {
    if (inBlockComment) {
      comments.push(line);
      if (line.includes("*/")) inBlockComment = false;
      continue;
    }

    if (line.startsWith("//")) {
      comments.push(line);
    } else if (line.startsWith("#") && !C_DIRECTIVE_REGEX.test(line)) {
      comments.push(line);
    } else if (line.startsWith("/*")) {
      comments.push(line);
      if (!line.includes("*/")) inBlockComment = true;
    }
  }

  return comments;
}

function stripCommentMarkers(line) {
  return line
    .replace(/^(\/\/|#|\/\*+|\*\/|\*)\s*/, "")
    .replace(/\s*\*\/$/, "")
    .trim();
}

function gcd(a, b) {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

function checkCommentDensity(nonEmptyLines, commentLines) {
  const ratio = nonEmptyLines.length
    ? commentLines.length / nonEmptyLines.length
    : 0;
  const triggered = nonEmptyLines.length >= 8 && ratio >= 0.15;

  return createSignal({
    id: "comment_density",
    triggered,
    weight: 10,
    value: Number(ratio.toFixed(2)),
    reason: `${Math.round(ratio * 100)}% of non-empty lines are comments`,
  });
}

function checkNarratorComments(commentLines) {
  const count = commentLines
    .map(stripCommentMarkers)
    .filter((text) => NARRATOR_REGEX.test(text)).length;
  const triggered = count >= 2;

  return createSignal({
    id: "narrator_comments",
    triggered,
    weight: 15,
    value: count,
    reason: `${count} comments read like step-by-step narration`,
  });
}

function checkBoilerplateLeftovers(code) {
  const match = code.match(LEFTOVER_REGEX);
  const triggered = Boolean(match);

  return createSignal({
    id: "boilerplate_leftovers",
    triggered,
    weight: 20,
    value: triggered ? 1 : 0,
    reason: match ? `Contains template/chat leftover text: "${match[0]}"` : null,
  });
}

function checkUniformIndentation(rawLines) {
  const codeLines = rawLines.filter((line) => {
    const trimmed = line.trim();
    return trimmed.length > 0 && !trimmed.startsWith("*");
  });

  const indented = codeLines.filter((line) => /^[ \t]+/.test(line));
  const hasTabs = indented.some((line) => line.startsWith("\t"));
  const hasSpaces = indented.some((line) => line.startsWith(" "));
  const hasMixedIndent = indented.some((line) => /^( +\t|\t+ )/.test(line));

  if (indented.length < 5 || (hasTabs && hasSpaces) || hasMixedIndent) {
    return createSignal({
      id: "uniform_indentation",
      triggered: false,
      weight: 5,
      value: 0,
      reason: null,
    });
  }

  if (hasTabs) {
    return createSignal({
      id: "uniform_indentation",
      triggered: true,
      weight: 5,
      value: 1,
      reason: "All indented code lines consistently use tabs",
    });
  }

  const spaceCounts = indented.map((line) => line.match(/^ +/)[0].length);
  const indentUnit = spaceCounts.reduce((acc, n) => gcd(acc, n));
  const triggered = indentUnit === 2 || indentUnit === 4;

  return createSignal({
    id: "uniform_indentation",
    triggered,
    weight: 5,
    value: triggered ? indentUnit : 0,
    reason: `All indented code lines align to a ${indentUnit}-space step`,
  });
}

function checkDefensiveGuards(code, nonEmptyLines) {
  const matchedLabels = GUARD_PATTERNS.filter((p) => p.regex.test(code)).map(
    (p) => p.label
  );
  const count = matchedLabels.length;
  const triggered = nonEmptyLines.length <= 60 && count >= 1;

  return createSignal({
    id: "defensive_guards",
    triggered,
    weight: 8,
    value: count,
    reason: `Includes extra guards on a short snippet (${matchedLabels.join(", ")})`,
  });
}

export function detectSignals(code) {
  const rawLines = code.split("\n");
  const nonEmptyLines = rawLines.map((l) => l.trim()).filter(Boolean);
  const commentLines = extractCommentLines(nonEmptyLines);

  console.log("Rawlines",rawLines)
  console.log("Non Empty lines",nonEmptyLines)
  console.log("Comment Lines",commentLines)

  return [
    checkCommentDensity(nonEmptyLines, commentLines),
    checkNarratorComments(commentLines),
    checkBoilerplateLeftovers(code),
    checkUniformIndentation(rawLines),
    checkDefensiveGuards(code, nonEmptyLines),
  ];
}