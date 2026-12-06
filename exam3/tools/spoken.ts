/**
 * Pronunciation normalisation for the speech engine ONLY. Captions always show the exact script text.
 * This never adds, removes or reorders content words; it only rewrites symbols / code tokens /
 * numerals into the way they should be pronounced.
 */
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const DIGIT = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

export function intToWords(n: number): string {
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "");
  if (n < 1000) return ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + intToWords(n % 100) : "");
  if (n < 1_000_000) return intToWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + intToWords(n % 1000) : "");
  throw new Error(`too large ${n}`);
}
export function numberToWords(tok: string): string {
  const [i, f] = tok.replace(/,/g, "").split(".");
  const parts: string[] = [];
  if (i !== "") parts.push(intToWords(Number(i)));
  if (f !== undefined) parts.push("point", f.split("").map((d) => DIGIT[Number(d)]).join(" "));
  return parts.join(" ");
}

const PHRASES: [RegExp, string][] = [
  [/\bIN TIME ORDER\b/g, "in time order"],
  [/STAT 251/g, "Stat two fifty-one"],
  [/\bExam 3\b/g, "Exam three"],
  [/\bModule 7\b/g, "Module seven"],
  [/\bModule 8\b/g, "Module eight"],
  [/Pr\(>\|t\|\)/g, "P R of greater than absolute t"],
  [/Pr\(>F\)/g, "P R of greater than F"],
  [/\bStd\. Error\b/g, "standard error"],
  [/\bcheck_regression\(\)/g, "check regression"],
  [/\bx \+ group\b/g, "x plus group"],
  [/\bx \* group\b/g, "x times group"],
  [/\bfamily = binomial\b/g, "family equals binomial"],
  [/\bglm\b/g, "G L M"],
  [/\blwr\b/g, "L W R"],
  [/\bupr\b/g, "U P R"],
  [/\bp adj\b/g, "p adjusted"],
  [/\bANOVA\b/g, "[ANOVA](/ənˈOvə/)"],
  [/\bAirbnb\b/g, "[Airbnb](/ˈɛɹbˌiɛnbˈi/)"],
  [/\bt value\b/g, "t value"],
  [/\bQ-Q\b/g, "Q Q"],
  [/\bnaïve\b/gi, "naive"],
  [/\by-hat\b/gi, "y hat"],
  [/\by-value\b/g, "y value"],
  [/\bb-zero\b/gi, "b zero"],
  [/\bb-one\b/gi, "b one"],
  [/\bH-zero\b/g, "H zero"],
  [/\bH-a\b/g, "H A"],
  [/\bp-value(s?)\b/g, "p value$1"],
  [/\bR-squared\b/g, "R squared"],
  [/\bF-statistic\b/g, "F statistic"],
  [/\bF-test\b/g, "F test"],
  [/\bt-test\b/g, "t test"],
  [/\bS-shaped\b/g, "S shaped"],
  [/\bthree-sigma\b/g, "three sigma"],
  [/\bone-sigma\b/g, "one sigma"],
  [/\btwo-sigma\b/g, "two sigma"],
  [/\bfive-percent\b/g, "five percent"],
  [/\bwater-cement\b/g, "water cement"],
  [/\bhigh-school\b/g, "high school"],
  [/\bmother-and-father\b/g, "mother and father"],
  [/\bsalary-and-gender\b/g, "salary and gender"],
  [/\bmean-only\b/g, "mean only"],
  [/\bmean-square\b/g, "mean square"],
  [/\bbetween-group\b/g, "between group"],
  [/\bwithin-group\b/g, "within group"],
  [/\bmultiplicity-adjusted\b/g, "multiplicity adjusted"],
  [/\bupper-tail\b/g, "upper tail"],
  [/\btwo-sided\b/g, "two sided"],
  [/\bone-to-one\b/g, "one to one"],
  [/\bzero-or-one\b/g, "zero or one"],
  [/\byes-or-no\b/g, "yes or no"],
  [/\bnumber-of-reviews\b/g, "number of reviews"],
  [/\bentire-home\b/g, "entire home"],
  [/\bsingle-observation\b/g, "single observation"],
  [/\bprediction-error\b/g, "prediction error"],
  [/\bexplained-variation\b/g, "explained variation"],
  [/\bindividual-observation\b/g, "individual observation"],
  [/\bcourse-file\b/g, "course file"],
  [/\bcourse-material\b/g, "course material"],
  [/\bfinal-exam\b/g, "final exam"],
  [/\bsame-side\b/g, "same side"],
  [/\btwo-of-three\b/g, "two of three"],
  [/\bfour-of-five\b/g, "four of five"],
  [/\bstandard-deviation\b/g, "standard deviation"],
  [/\bmulti\b/g, "multi"],
  [/\bReaction-time\b/g, "Reaction time"],
  [/\breaction-time\b/g, "reaction time"],
  [/\bmade-up\b/g, "made up"],
  [/\bmajority-class\b/g, "majority class"],
  [/\bexperienced-player\b/g, "experienced player"],
  [/\blight-reactivity\b/g, "light reactivity"],
  [/\bclose-range\b/g, "close range"],
  [/\bone-way\b/gi, "one way"],
  [/\btwo-way\b/gi, "two way"],
  [/\bk minus one\b/g, "k minus one"],
];

export function toSpoken(display: string): string {
  let s = display;
  for (const [re, rep] of PHRASES) s = s.replace(re, rep as string);
  // emphasis capitals → normal words; keep acronyms
  const ACR = new Set(["ANOVA", "Airbnb", "GPA", "ACT", "SSE", "SST", "MSG", "MSE", "SSG", "RMSE", "HSD", "STAT", "SD"]);
  s = s.replace(/\b[A-Z]{3,}\b/g, (w) => (ACR.has(w) ? w : w.toLowerCase()));
  // numerals
  s = s.replace(/(?<![\w.])(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d*\.\d+|\d+)(?![\w])/g, (m) => numberToWords(m));
  return s
    .replace(/\s*—\s*/g, ", ")
    .replace(/[“”]/g, "")
    .replace(/’/g, "'")
    .replace(/\s+,/g, ",")
    .replace(/\s{2,}/g, " ")
    .trim();
}
