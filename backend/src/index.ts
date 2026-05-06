import { loadEnv } from "./env";
loadEnv();

import { createServer } from "./server";

const port = Number(process.env.PORT ?? 5174);
const app = createServer();

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`[backend] listening on http://localhost:${port}`);
  if (!process.env.GEMINI_API_KEY) {
    console.warn("[backend] GEMINI_API_KEY is not set. /api/receipt/extract will fail until you add it to backend/.env or .env");
  }
});

