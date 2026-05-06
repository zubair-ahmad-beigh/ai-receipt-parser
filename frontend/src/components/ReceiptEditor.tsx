import type { Receipt, ReceiptLineItem } from "../types";

function toNumberOrNaN(v: string) {
  const trimmed = v.trim();
  if (!trimmed) return NaN;
  return Number(trimmed);
}

export function ReceiptEditor(props: {
  value: Receipt;
  onChange: (next: Receipt) => void;
  disabled?: boolean;
}) {
  const r = props.value;
  const disabled = props.disabled ?? false;

  function updateItem(idx: number, patch: Partial<ReceiptLineItem>) {
    const nextItems = r.items.map((it, i) => (i === idx ? { ...it, ...patch } : it));
    props.onChange({ ...r, items: nextItems });
  }

  function removeItem(idx: number) {
    const nextItems = r.items.filter((_, i) => i !== idx);
    props.onChange({ ...r, items: nextItems });
  }

  function addItem() {
    props.onChange({ ...r, items: [...r.items, { name: "", amount: 0 }] });
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">Merchant</label>
          <input
            disabled={disabled}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-400"
            value={r.merchant}
            onChange={(e) => props.onChange({ ...r, merchant: e.target.value })}
            placeholder="e.g. Dominos"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Date</label>
          <input
            disabled={disabled}
            type="date"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-400"
            value={r.date}
            onChange={(e) => props.onChange({ ...r, date: e.target.value })}
          />
          <div className="mt-1 text-xs text-slate-500">Expected format: YYYY-MM-DD</div>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Line items</h3>
          <button
            type="button"
            disabled={disabled}
            onClick={addItem}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            + Add item
          </button>
        </div>

        <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="w-40 px-3 py-2 font-medium">Amount</th>
                <th className="w-20 px-3 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {r.items.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-3 py-6 text-center text-slate-500">
                    No items yet. Add items to match the receipt.
                  </td>
                </tr>
              ) : (
                r.items.map((it, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2">
                      <input
                        disabled={disabled}
                        className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm outline-none focus:border-slate-400"
                        value={it.name}
                        onChange={(e) => updateItem(idx, { name: e.target.value })}
                        placeholder="Item name"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        disabled={disabled}
                        inputMode="decimal"
                        className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm outline-none focus:border-slate-400"
                        value={Number.isFinite(it.amount) ? String(it.amount) : ""}
                        onChange={(e) => {
                          const n = toNumberOrNaN(e.target.value);
                          updateItem(idx, { amount: Number.isFinite(n) ? n : it.amount });
                        }}
                        placeholder="0"
                      />
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => removeItem(idx)}
                        className="rounded-md px-2 py-1 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="text-xs text-slate-500">
          Tip: prioritize correctness—this editor is the “source of truth” we save.
        </div>
        <div className="w-full md:w-72">
          <label className="block text-sm font-medium text-slate-700">Total</label>
          <input
            disabled={disabled}
            inputMode="decimal"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-400"
            value={Number.isFinite(r.total) ? String(r.total) : ""}
            onChange={(e) => {
              const n = toNumberOrNaN(e.target.value);
              props.onChange({ ...r, total: Number.isFinite(n) ? n : r.total });
            }}
            placeholder="0"
          />
        </div>
      </div>
    </div>
  );
}

