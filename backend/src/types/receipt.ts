export type ReceiptLineItem = {
  name: string;
  amount: number;
};

export type ReceiptExtracted = {
  merchant: string;
  date: string; // YYYY-MM-DD
  items: ReceiptLineItem[];
  total: number;
};

