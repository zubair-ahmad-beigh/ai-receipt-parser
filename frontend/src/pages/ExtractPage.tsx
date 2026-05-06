import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { ReceiptEditor } from "../components/ReceiptEditor";
import { Toast } from "../components/Toast";
import { extractReceipt, saveReceipt } from "../lib/api";
import type { Receipt } from "../types";

function validate(r: Receipt): string[] {
  const errs: string[] = [];
  if (!r.merchant.trim()) errs.push("Merchant is required.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date)) errs.push("Date must be YYYY-MM-DD.");
  if (!Number.isFinite(r.total)) errs.push("Total must be a number.");
  r.items.forEach((it, idx) => {
    if (!it.name.trim()) errs.push(`Item ${idx + 1}: name is required.`);
    if (!Number.isFinite(it.amount)) errs.push(`Item ${idx + 1}: amount must be a number.`);
  });
  return errs;
}

export function ExtractPage() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [loadingExtract, setLoadingExtract] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; kind?: "success" | "error" } | null>(null);

  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const validationErrors = useMemo(() => (receipt ? validate(receipt) : []), [receipt]);
  const canSave = !!receipt && validationErrors.length === 0 && !loadingSave && !loadingExtract;

  function onPickFile(next: File | null) {
    setError(null);
    setReceipt(null);
    setFile(next);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(next ? URL.createObjectURL(next) : null);
  }

  async function onExtract() {
    if (!file) return;
    setError(null);
    setLoadingExtract(true);
    try {
      const data = await extractReceipt(file);
      setReceipt(data);
    } catch (e) {
      const err = e as any;
      const baseMsg = err?.response?.data?.error?.message ?? (e as Error).message ?? "Extraction failed.";
      const details = err?.response?.data?.error?.details;
      const extra =
        details && (details.status || details.code || details.name)
          ? ` (${[details.status && `status ${details.status}`, details.code, details.name].filter(Boolean).join(", ")})`
          : "";
      const detailMsg = details?.message ? `\n${details.message}` : "";
      setError(`${baseMsg}${extra}${detailMsg}`.trim());
    } finally {
      setLoadingExtract(false);
    }
  }

  async function onSave() {
    if (!receipt) return;
    setError(null);
    setLoadingSave(true);
    try {
      const { id } = await saveReceipt(receipt);
      setToast({ message: `Saved receipt #${id}.`, kind: "success" });
    } catch (e) {
      const msg = (e as any)?.response?.data?.error?.message ?? (e as Error).message ?? "Save failed.";
      setError(msg);
      setToast({ message: msg, kind: "error" });
    } finally {
      setLoadingSave(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6">
      {toast ? <Toast message={toast.message} kind={toast.kind} onClose={() => setToast(null)} /> : null}

      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Receipt Parser</h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload a receipt → extract → correct → save.{" "}
            <span className="font-medium">Correction is the product.</span>
          </p>
        </div>
        <Link className="text-sm font-medium text-slate-700 hover:text-slate-900" to="/receipts">
          View saved receipts →
        </Link>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">1) Upload</h2>
          <p className="mt-1 text-sm text-slate-600">JPG/PNG supported.</p>

          <div className="mt-3">
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={(e) => onPickFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800"
              disabled={loadingExtract || loadingSave}
            />
          </div>

          {previewUrl ? (
            <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <img src={previewUrl} alt="Receipt preview" className="h-auto w-full" />
            </div>
          ) : (
            <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
              Pick a receipt image to see a preview.
            </div>
          )}

          <div className="mt-4 flex gap-2">
            <button
              disabled={!file || loadingExtract || loadingSave}
              onClick={onExtract}
              className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingExtract ? "Extracting…" : "2) Extract with AI"}
            </button>
            <button
              disabled={!file || loadingExtract || loadingSave}
              onClick={() => onPickFile(file)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Reset
            </button>
          </div>

          {error ? (
            <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
              {error}
            </div>
          ) : null}
        </section>

        <section>
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">3) Correct</h2>
              <p className="mt-1 text-sm text-slate-600">Edit fields inline. Add/remove items. Then save.</p>
            </div>
            <button
              disabled={!canSave}
              onClick={onSave}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingSave ? "Saving…" : "Save receipt"}
            </button>
          </div>

          <div className="mt-3">
            {receipt ? (
              <ReceiptEditor value={receipt} onChange={setReceipt} disabled={loadingExtract || loadingSave} />
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
                Extract a receipt to start correcting it.
              </div>
            )}
          </div>

          {receipt && validationErrors.length > 0 ? (
            <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              <div className="font-semibold">Fix before saving:</div>
              <ul className="mt-1 list-disc pl-5">
                {validationErrors.slice(0, 6).map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

