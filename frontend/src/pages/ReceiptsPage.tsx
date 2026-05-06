import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { listReceipts } from "../lib/api";
import type { SavedReceiptRow } from "../types";

export function ReceiptsPage() {
  const [rows, setRows] = useState<SavedReceiptRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await listReceipts();
        if (!cancelled) setRows(data);
      } catch (e) {
        const msg = (e as any)?.response?.data?.error?.message ?? (e as Error).message ?? "Failed to load receipts.";
        if (!cancelled) setError(msg);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6">
      <header className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Saved receipts</h1>
          <p className="mt-1 text-sm text-slate-600">A simple history view from SQLite.</p>
        </div>
        <Link className="text-sm font-medium text-slate-700 hover:text-slate-900" to="/">
          ← Back to extract
        </Link>
      </header>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm">
        {error ? (
          <div className="p-4 text-sm text-rose-700">{error}</div>
        ) : rows === null ? (
          <div className="p-4 text-sm text-slate-600">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">No receipts saved yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-4 py-3 font-medium">Merchant</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{r.merchant}</td>
                    <td className="px-4 py-3 text-slate-700">{r.date}</td>
                    <td className="px-4 py-3 text-slate-700">{r.total}</td>
                    <td className="px-4 py-3 text-slate-500">{r.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

