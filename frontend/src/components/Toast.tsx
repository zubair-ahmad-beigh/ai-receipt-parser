import { useEffect } from "react";

export function Toast(props: { message: string; kind?: "success" | "error"; onClose: () => void }) {
  const kind = props.kind ?? "success";

  useEffect(() => {
    const t = window.setTimeout(() => props.onClose(), 2500);
    return () => window.clearTimeout(t);
  }, [props]);

  const classes =
    kind === "success"
      ? "bg-emerald-600 text-white"
      : "bg-rose-600 text-white";

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[min(560px,calc(100vw-2rem))] -translate-x-1/2">
      <div className={`rounded-lg px-4 py-3 shadow-lg ${classes}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="text-sm font-medium">{props.message}</div>
          <button className="text-sm/none opacity-90 hover:opacity-100" onClick={props.onClose}>
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}

