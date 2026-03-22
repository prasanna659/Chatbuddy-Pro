export const tools = {
  calculator: (expression) => {
    try {
      const sanitized = expression.replace(/[^0-9+\-*/(). ]/g, '');
      if (!sanitized) throw new Error("Invalid expression");
      const result = new Function(`return ${sanitized}`)();
      return result;
    } catch {
      return null;
    }
  },
  
  task_executor: (task) => {
    const lower = task.toLowerCase();
    if (lower.includes("reminder") || lower.includes("remind")) {
      const details = task.replace(/.*remind(er|\s*me)?(\s*to)?/i, "").trim();
      return `[SIMULATED] Reminder set successfully for: "${details}"`;
    }
    if (lower.includes("plan")) {
      return `[SIMULATED] I have drafted a preliminary day plan for you based on common routines.`;
    }
    if (lower.includes("search") || lower.includes("find")) {
      return `[SIMULATED] Searching local files for "${task.replace(/.*(search|find)/i, "").trim()}"... 0 results found (simulated local mode).`;
    }
    return `[SIMULATED] Tool executed task: ${task}`;
  }
};
