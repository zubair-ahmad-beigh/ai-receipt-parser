import axios from "axios";

import type { Receipt, SavedReceiptRow } from "../types";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5174/api",
});

export async function extractReceipt(image: File): Promise<Receipt> {
  const form = new FormData();
  form.append("image", image);

  const res = await api.post<Receipt>("/receipt/extract", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
}

export async function saveReceipt(receipt: Receipt): Promise<{ id: number }> {
  const res = await api.post<{ id: number }>("/receipt/save", receipt);
  return res.data;
}

export async function listReceipts(): Promise<SavedReceiptRow[]> {
  const res = await api.get<SavedReceiptRow[]>("/receipts");
  return res.data;
}

