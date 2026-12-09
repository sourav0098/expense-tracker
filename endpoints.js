const BASE_URL = "http://localhost:3000";

export const API = {
  TRANSACTIONS: `${BASE_URL}/transactions`,
  TRANSACTION_BY_ID: (id) => `${BASE_URL}/transactions/${id}`,
};
