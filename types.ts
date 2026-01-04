
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE'
}

export type Category = string;

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  type: TransactionType;
  date: string;
  note: string;
}

export interface Budget {
  category: Category;
  limit: number;
}

export interface AppState {
  transactions: Transaction[];
  budgets: Budget[];
  categories: Category[];
  isAIProcessing: boolean;
  aiInsight: string | null;
}
