function stripCodeFences(s: string) {
  return s
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();
}

function firstJsonObjectCandidate(s: string) {
  const start = s.indexOf("{");
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (inString) {
      if (escape) {
        escape = false;
        continue;
      }
      if (ch === "\\") {
        escape = true;
        continue;
      }
      if (ch === '"') inString = false;
      continue;
    }

    if (ch === '"') {
      inString = true;
      continue;
    }

    if (ch === "{") depth++;
    if (ch === "}") depth--;

    if (depth === 0) return s.slice(start, i + 1);
  }

  return null;
}

function removeTrailingCommas(s: string) {
  // Best-effort: remove trailing commas in objects/arrays
  return s.replace(/,\s*([}\]])/g, "$1");
}

export function parseJsonLoose<T = unknown>(raw: string): { ok: true; value: T } | { ok: false; error: string } {
  const cleaned = stripCodeFences(raw);

  try {
    return { ok: true, value: JSON.parse(cleaned) as T };
  } catch {
    // continue
  }

  const candidate = firstJsonObjectCandidate(cleaned);
  if (!candidate) return { ok: false, error: "No JSON object found in model output." };

  const candidate2 = removeTrailingCommas(candidate);
  try {
    return { ok: true, value: JSON.parse(candidate2) as T };
  } catch (e) {
    return {
      ok: false,
      error: `Failed to parse JSON from model output: ${(e as Error).message}`,
    };
  }
}

