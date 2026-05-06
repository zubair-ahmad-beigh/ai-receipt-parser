import { GoogleGenerativeAI } from "@google/generative-ai";

import type { ReceiptExtracted } from "../types/receipt";
import { ReceiptExtractedSchema } from "../validators/receiptSchemas";
import { parseJsonLoose } from "../utils/jsonExtract";
import { HttpError } from "../utils/HttpError";

function bufferToBase64(buf: Buffer) {
  return buf.toString("base64");
}

export async function extractReceiptWithGemini(params: {
  imageBuffer: Buffer;
  mimeType: string;
}): Promise<ReceiptExtracted> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new HttpError(500, "Server missing GEMINI_API_KEY.");

  const genAI = new GoogleGenerativeAI(apiKey);
  // Note: model availability can change over time. Default to a current Flash model,
  // but allow override via env to match assignment requirements.
  const modelId = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
  const model = genAI.getGenerativeModel({
    model: modelId,
    generationConfig: {
      temperature: 0.1,
      responseMimeType: "application/json",
    },
  });

  const prompt = `You are extracting structured data from a receipt image.

Return ONLY valid JSON with this exact shape:
{
  "merchant": string,
  "date": "YYYY-MM-DD",
  "items": [{ "name": string, "amount": number }],
  "total": number
}

Rules:
- Use ISO date (YYYY-MM-DD). If the receipt shows a different format, convert it.
- Amounts must be numbers (no currency symbols).
- If an item amount is unclear, omit that item instead of guessing.
- total must be the final amount paid (not subtotal/tax) when possible.
- Do not include extra keys. Do not include markdown code fences.`;

  let text: string;
  try {
    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          data: bufferToBase64(params.imageBuffer),
          mimeType: params.mimeType,
        },
      },
    ]);
    text = result.response.text();
  } catch (e) {
    const anyErr = e as any;
    // Best-effort extraction of useful debugging info without leaking secrets.
    throw new HttpError(502, "Gemini request failed.", {
      message: anyErr?.message ?? String(e),
      name: anyErr?.name,
      status: anyErr?.status ?? anyErr?.response?.status,
      code: anyErr?.code,
    });
  }

  const parsed = parseJsonLoose<unknown>(text);
  if (!parsed.ok) {
    throw new HttpError(502, "Gemini returned malformed JSON.", { raw: text, parseError: parsed.error });
  }

  const validated = ReceiptExtractedSchema.safeParse(parsed.value);
  if (!validated.success) {
    throw new HttpError(502, "Gemini JSON did not match expected schema.", {
      raw: parsed.value,
      issues: validated.error.issues,
    });
  }

  return validated.data as ReceiptExtracted;
}

