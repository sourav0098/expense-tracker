// Import endpoints from our api
import {
  getTransactions,
  getTransactionById,
  addTransaction,
  updateTransaction,
  deleteTransaction,
} from "./api.js";

let editingTransactionId = null;

// FUNCTIONS
// Display all the transactions
const displayTransactions = (transactions) => {
  const transactionList = document.getElementById("transactionList");

  // Clear existing transactions
  transactionList.innerHTML = "";

  // Display each transaction
  transactions.forEach((transaction) => {
    transactionList.innerHTML += `
            <div>
                <h3>${transaction.title}</h3>
                <p>Amount: ₹${transaction.amount}</p>
                <p>Type: ${transaction.type}</p>
                <p>Category: ${transaction.category}</p>
                <p>Date: ${transaction.date}</p>
            </div>
            <button class="edit-btn" data-id="${transaction.id}">
             Edit
            </button>
            <button class="delete-btn" data-id="${transaction.id}">
                Delete
            </button>
            <hr>
        `;
  });
};

// Update dashboard summary(total income, expense and balance)
const updateSummary = (transactions) => {
  // Calculate total income
  const totalIncome = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((total, transaction) => total + transaction.amount, 0);

  // Calculate total expenses
  const totalExpenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((total, transaction) => total + transaction.amount, 0);

  // Calculate remaining balance
  const totalBalance = totalIncome - totalExpenses;

  // Update dashboard values
  document.getElementById("totalIncome").textContent = `₹${totalIncome}`;
  document.getElementById("totalExpenses").textContent = `₹${totalExpenses}`;
  document.getElementById("totalBalance").textContent = `₹${totalBalance}`;
};

// Add a new transaction
const handleAddTransaction = async (event) => {
  // Prevent default form submission
  event.preventDefault();

  // Collect form data
  const transaction = {
    title: document.getElementById("title").value,
    amount: Number(document.getElementById("amount").value),
    type: document.getElementById("type").value,
    category: document.getElementById("category").value,
    date: document.getElementById("date").value,
  };

  // Send transaction to the backend
  await addTransaction(transaction);

  // Clear form fields
  document.getElementById("transactionForm").reset();

  // Fetch updated transactions
  const updatedTransactions = await getTransactions();

  // Refresh transaction list and dashboard
  displayTransactions(updatedTransactions);
  updateSummary(updatedTransactions);
};

// Handle edit modal and pre populate the transaction details
const handleEditTransaction = async (event) => {
  // Check if clicked element is edit btn
  if (event.target.classList.contains("edit-btn")) {
    // get id from btn
    const id = event.target.dataset.id;
    const transaction = await getTransactionById(id);
    console.log(transaction.title);

    // Populate modal fields
    document.getElementById("editTitle").value = transaction.title;
    document.getElementById("editAmount").value = transaction.amount;
    document.getElementById("editType").value = transaction.type;
    document.getElementById("editCategory").value = transaction.category;
    document.getElementById("editDate").value = transaction.date;

    // Store transaction ID for updating later
    editingTransactionId = id;

    // Open modal
    document.getElementById("editModal").style.display = "flex";
  }
};

// update a transaction after submiting edit modal form
const handleUpdateTransaction = async (event) => {
  event.preventDefault();

  const updatedTransaction = {
    id: editingTransactionId,
    title: document.getElementById("editTitle").value,
    amount: Number(document.getElementById("editAmount").value),
    type: document.getElementById("editType").value,
    category: document.getElementById("editCategory").value,
    date: document.getElementById("editDate").value,
  };

  await updateTransaction(editingTransactionId, updatedTransaction);

  document.getElementById("editModal").style.display = "none";
  document.getElementById("editForm").reset();

  editingTransactionId = null;

  const updatedTransactions = await getTransactions();

  displayTransactions(updatedTransactions);
  updateSummary(updatedTransactions);
};

// Delete a transaction
const handleDeleteTransaction = async (event) => {
  // Check if clicked element is delete button
  if (event.target.classList.contains("delete-btn")) {
    // get id from btn
    const id = event.target.dataset.id;

    // delete transaction from database
    await deleteTransaction(id);

    // fetch updated transactions
    const updatedTransactions = await getTransactions();

    // refresh the ui
    displayTransactions(updatedTransactions);
    updateSummary(updatedTransactions);
  }
};

// close edit modal
const closeEditModal = () => {
  document.getElementById("editModal").style.display = "none";
  document.getElementById("editForm").reset();
  editingTransactionId = null;
};

// INITIAL APPLICATION LOADING
// Fetch and display all existing transactions
const transactions = await getTransactions();
displayTransactions(transactions);
updateSummary(transactions);

// Event listener to handle submit event for addition of new transaction
document
  .getElementById("transactionForm")
  .addEventListener("submit", handleAddTransaction);

// Click event listener on delete btn
document
  .getElementById("transactionList")
  .addEventListener("click", handleDeleteTransaction);

// click event listener on edit btn
document
  .getElementById("transactionList")
  .addEventListener("click", handleEditTransaction);

// event listener to handle update of transaction in edit modal
document
  .getElementById("editForm")
  .addEventListener("submit", handleUpdateTransaction);

// event listener on cancel btn in edit modal
document.getElementById("closeModal").addEventListener("click", closeEditModal);
