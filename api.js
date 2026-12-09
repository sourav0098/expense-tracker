import { API } from "./endpoints.js";

export const getTransactions = async () => {
  try {
    const response = await fetch(API.TRANSACTIONS);

    if (!response.ok) {
      throw new Error("Failed to fetch transactions");
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.log("API Error:", error);
    throw error;
  }
};

export const getTransactionById = async (id) => {
  try {
    const response = await fetch(API.TRANSACTION_BY_ID(id));

    if (!response.ok) {
      throw new Error("Failed to fetch transaction");
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.log("API Error:", error);
    throw error;
  }
};

export const addTransaction = async (transaction) => {
  try {
    const response = await fetch(API.TRANSACTIONS, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(transaction),
    });

    if (!response.ok) {
      throw new Error("Failed to add transaction");
    }

    return await response.json();
  } catch (error) {
    console.log("API Error:", error);
    throw error;
  }
};

export const updateTransaction = async (id, transaction) => {
  try {
    const response = await fetch(API.TRANSACTION_BY_ID(id), {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(transaction),
    });
    if (!response.ok) {
      throw new Error("Failed to update transaction");
    }
    return await response.json();
  } catch (error) {
    console.log("API Error:", error);
    throw error;
  }
};

export const deleteTransaction = async (id) => {
  try {
    const response = await fetch(API.TRANSACTION_BY_ID(id), {
      method: "DELETE",
    });

    if (!response.ok) {
      throw new Error("Failed to delete transaction");
    }

    return true;
  } catch (error) {
    console.log("API Error:", error);
    throw error;
  }
};
