import { Router } from "express";
import multer from "multer";

import { all, run } from "../db";
import { ReceiptSaveBodySchema } from "../validators/receiptSchemas";
import { HttpError } from "../utils/HttpError";
import { extractReceiptWithGemini } from "../services/gemini";

export const receiptRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024, // 8MB
  },
});

receiptRouter.post("/receipt/extract", upload.single("image"), async (req, res, next) => {
  try {
    const file = req.file;
    if (!file) throw new HttpError(400, "Missing image file field `image`.");

    const mimeType = file.mimetype;
    if (!["image/jpeg", "image/png"].includes(mimeType)) {
      throw new HttpError(400, "Only JPG/PNG supported.");
    }

    const extracted = await extractReceiptWithGemini({
      imageBuffer: file.buffer,
      mimeType,
    });

    // Return structured JSON only (no wrapper objects)
    res.json(extracted);
  } catch (e) {
    next(e);
  }
});

receiptRouter.post("/receipt/save", async (req, res, next) => {
  try {
    const parsed = ReceiptSaveBodySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, "Invalid receipt payload.", { issues: parsed.error.issues });
    }

    const receipt = parsed.data;

    const result = await run(
      `INSERT INTO receipts (merchant, date, items, total)
       VALUES (?, ?, ?, ?)`,
      [receipt.merchant, receipt.date, JSON.stringify(receipt.items), receipt.total],
    );

    res.json({ id: result.lastID });
  } catch (e) {
    next(e);
  }
});

receiptRouter.get("/receipts", async (_req, res, next) => {
  try {
    const rows = await all<{
      id: number;
      merchant: string;
      date: string;
      items: string;
      total: number;
      created_at: string;
    }>(
      `SELECT id, merchant, date, items, total, created_at
       FROM receipts
       ORDER BY datetime(created_at) DESC, id DESC`,
    );

    const receipts = rows.map((r) => ({
      ...r,
      items: (() => {
        try {
          return JSON.parse(r.items);
        } catch {
          return [];
        }
      })(),
    }));

    res.json(receipts);
  } catch (e) {
    next(e);
  }
});

