export type ReceiptLineItem = {
  name: string;
  amount: number;
};

export type Receipt = {
  merchant: string;
  date: string; // YYYY-MM-DD
  items: ReceiptLineItem[];
  total: number;
};

export type SavedReceiptRow = Receipt & {
  id: number;
  created_at: string;
};

