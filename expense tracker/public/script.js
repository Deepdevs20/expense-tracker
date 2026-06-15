// ============================================
// script.js — Frontend logic for Expense Tracker
// ============================================

// ---------- DOM Elements ----------

const form = document.getElementById("expense-form");
const nameInput = document.getElementById("expense-name");
const amountInput = document.getElementById("expense-amount");
const categoryInput = document.getElementById("expense-category");
const tableBody = document.getElementById("expense-body");
const table = document.getElementById("expense-table");
const totalAmountEl = document.getElementById("total-amount");
const emptyState = document.getElementById("empty-state");
const toastContainer = document.getElementById("toast-container");

// ---------- Load expenses when the page loads ----------

document.addEventListener("DOMContentLoaded", fetchExpenses);

// ---------- Handle form submission ----------

form.addEventListener("submit", async (e) => {
  // Prevent the browser from reloading the page
  e.preventDefault();

  // Gather values from the form
  const name = nameInput.value.trim();
  const amount = amountInput.value;
  const category = categoryInput.value;

  // Quick client-side check
  if (!name || !amount || !category) return;

  // Send the new expense to the server
  const res = await fetch("/expenses", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, amount: parseFloat(amount), category }),
  });

  if (res.ok) {
    // Reset the form fields
    form.reset();
    // Reload the expense list
    fetchExpenses();
    showToast("Expense added!", "success");
  } else {
    showToast("Failed to add expense.", "danger");
  }
});

// ---------- Fetch all expenses from the server ----------

async function fetchExpenses() {
  const res = await fetch("/expenses");
  const expenses = await res.json();

  // Clear existing rows
  tableBody.innerHTML = "";

  if (expenses.length === 0) {
    // Show the empty state message, hide the table
    emptyState.style.display = "block";
    table.style.display = "none";
    totalAmountEl.textContent = "₹0.00";
    return;
  }

  // Hide empty state, show the table
  emptyState.style.display = "none";
  table.style.display = "table";

  let total = 0;

  expenses.forEach((exp, index) => {
    total += exp.amount;

    // Create a new table row
    const tr = document.createElement("tr");
    tr.classList.add("row-animate");

    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${escapeHTML(exp.name)}</td>
      <td>₹${exp.amount.toFixed(2)}</td>
      <td><span class="category-badge">${escapeHTML(exp.category)}</span></td>
      <td><button class="btn-delete" onclick="deleteExpense(${exp.id})">Delete</button></td>
    `;

    tableBody.appendChild(tr);
  });

  // Update the total amount
  totalAmountEl.textContent = `₹${total.toFixed(2)}`;
}

// ---------- Delete an expense ----------

async function deleteExpense(id) {
  const res = await fetch(`/expenses/${id}`, { method: "DELETE" });

  if (res.ok) {
    fetchExpenses();
    showToast("Expense deleted.", "danger");
  }
}

// ---------- Toast Notification ----------

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  // Remove the toast after the animation ends (~3 s)
  setTimeout(() => toast.remove(), 3000);
}

// ---------- Utility: escape HTML to prevent XSS ----------

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
