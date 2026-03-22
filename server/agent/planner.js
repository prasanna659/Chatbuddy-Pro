export function planTask(input) {
  // Very simplistic planner logic that breaks down compound tasks by keywords "and", "then".
  let steps = [];
  
  const delimiters = /\b(?:and|then)\b/i;
  if (delimiters.test(input)) {
    const parts = input.split(delimiters);
    steps = parts.map((p, i) => `Step ${i+1}: ${p.trim()}`);
    return steps;
  }
  
  // Single step task
  return [`Step 1: ${input}`];
}
