import { Navigate, Route, Routes } from "react-router-dom";

import { ExtractPage } from "./pages/ExtractPage";
import { ReceiptsPage } from "./pages/ReceiptsPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ExtractPage />} />
      <Route path="/receipts" element={<ReceiptsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
