// Import endpoints from our api
import {
  getTransactions,
  getTransactionById,
  addTransaction,
  updateTransaction,
  deleteTransaction,
} from "./api.js";

// Store the Chart.js instance
let expenseChart = null;

let transactions = [];
let editingTransactionId = null;

// FUNCTIONS
// Display all the transactions
const displayTransactions = (transactions) => {
  const transactionList = document.getElementById("transactionList");

  // Clear existing transactions
  transactionList.innerHTML = "";

  // Show message when no transactions are available
  if (transactions.length === 0) {
    transactionList.innerHTML =
      "<p class='empty-state'>No transactions found.</p>";
    return;
  }

  // Display each transaction
  transactions.forEach((transaction) => {
    transactionList.innerHTML += `
        <div class="transaction-item">

            <div class="transaction-info">
                <h3>${transaction.title}</h3>
                <p>${transaction.category}</p>
                <span>${transaction.date}</span>
            </div>

            <div class="transaction-details">
                <p class="transaction-type ${transaction.type}">
                    ${transaction.type}
                </p>

                <h3 class="transaction-amount ${transaction.type}">
                    ${transaction.type === "expense" ? "-" : "+"}₹${transaction.amount}
                </h3>
            </div>

            <div class="transaction-actions">
                <button class="edit-btn" data-id="${transaction.id}">
                    Edit
                </button>

                <button class="delete-btn" data-id="${transaction.id}">
                    Delete
                </button>
            </div>

        </div>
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

// Prepare expense data for chart

const getExpenseData = () => {
  // Get only expense transactions
  const expenses = transactions.filter((transaction) => {
    return transaction.type === "expense";
  });

  // Calculate total expenses for each category
  const categoryTotals = expenses.reduce((totals, transaction) => {
    // Add the amount to its category
    totals[transaction.category] =
      (totals[transaction.category] || 0) + transaction.amount;

    return totals;
  }, {});

  // Return the calculated category totals
  return categoryTotals;
};

// Create Expense Chart
const createExpenseChart = () => {
  // Get expense totals by category
  const expenseData = getExpenseData();

  // Extract category names
  const categories = Object.keys(expenseData);

  // Extract category amounts
  const amounts = Object.values(expenseData);

  // Create doughnut chart
  expenseChart = new window.Chart(document.getElementById("expenseChart"), {
    type: "doughnut",

    data: {
      labels: categories,

      datasets: [
        {
          label: "Expenses",
          data: amounts,
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        title: {
          display: true,
          text: "Expenses by Category",
          font: {
            size: 18,
          },
        },
        legend: {
          display: true,
          position: "bottom",
        },
      },
    },
  });
};

// Update Expense Chart
const updateExpenseChart = () => {
  // Get updated expense data
  const expenseData = getExpenseData();

  const categories = Object.keys(expenseData);
  const amounts = Object.values(expenseData);

  // Update existing chart
  if (expenseChart) {
    expenseChart.data.labels = categories;
    expenseChart.data.datasets[0].data = amounts;

    expenseChart.update();
  }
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
  updateExpenseChart();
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
  updateExpenseChart();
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
    updateExpenseChart();
  }
};

// close edit modal
const closeEditModal = () => {
  document.getElementById("editModal").style.display = "none";
  document.getElementById("editForm").reset();
  editingTransactionId = null;
};

// Search, Filter and Sort Transactions
const applyFilters = () => {
  // Get search input
  const searchTerm = document.getElementById("search").value.toLowerCase();

  // Get selected transaction type
  const selectedType = document.getElementById("filterType").value;

  // Get selected sorting option
  const sortBy = document.getElementById("sortBy").value;

  // Filter transactions based on search and type
  let filteredTransactions = transactions.filter((transaction) => {
    // Search by transaction title or category
    const matchesSearch =
      transaction.title.toLowerCase().includes(searchTerm) ||
      transaction.category.toLowerCase().includes(searchTerm);

    // Check if type matches selected filter
    const matchesType =
      selectedType === "all" || transaction.type === selectedType;

    // Return transactions matching both conditions
    return matchesSearch && matchesType;
  });

  // Sort filtered transactions based on selected option
  filteredTransactions.sort((a, b) => {
    // Newest transaction first
    if (sortBy === "newest") {
      return new Date(b.date) - new Date(a.date);
    }

    // Oldest transaction first
    if (sortBy === "oldest") {
      return new Date(a.date) - new Date(b.date);
    }

    // Highest amount first
    if (sortBy === "highToLow") {
      return b.amount - a.amount;
    }

    // Lowest amount first
    if (sortBy === "lowToHigh") {
      return a.amount - b.amount;
    }
  });

  // Display final filtered and sorted transactions
  displayTransactions(filteredTransactions);
};

// ---------------------------
// INITIAL APPLICATION LOADING
// ---------------------------

// Load transactions
transactions = await getTransactions();

// Display transactions and dashboard summary
displayTransactions(transactions);
updateSummary(transactions);

// Create expense chart
createExpenseChart();

// ------------------
// EVENT LISTENERS
// ------------------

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

// Apply search whenever the user types
document.getElementById("search").addEventListener("input", applyFilters);

// Apply filter whenever the user changes the dropdown
document.getElementById("filterType").addEventListener("change", applyFilters);

// Apply sorting whenever the user changes the dropdown
document.getElementById("sortBy").addEventListener("change", applyFilters);
