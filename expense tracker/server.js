// ============================================
// server.js — Express backend for Expense Tracker
// ============================================

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Path to the JSON file that stores our expenses
const DATA_FILE = path.join(__dirname, "expenses.json");

// ---------- Middleware ----------

// Parse incoming JSON request bodies
app.use(express.json());

// Serve static files (HTML, CSS, JS) from the "public" folder
app.use(express.static(path.join(__dirname, "public")));

// ---------- Helper functions ----------

/**
 * Read expenses from the JSON file.
 * If the file doesn't exist yet, create it with an empty array.
 */
function readExpenses() {
  // Create the file with an empty array if it doesn't exist
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, "[]", "utf-8");
  }

  const data = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(data);
}

/**
 * Write the expenses array back to the JSON file.
 */
function writeExpenses(expenses) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2), "utf-8");
}

// ---------- API Routes ----------

// GET /expenses — return all expenses
app.get("/expenses", (req, res) => {
  const expenses = readExpenses();
  res.json(expenses);
});

// POST /expenses — add a new expense
app.post("/expenses", (req, res) => {
  const { name, amount, category } = req.body;

  // Basic validation
  if (!name || amount == null || !category) {
    return res.status(400).json({ error: "name, amount, and category are required." });
  }

  const expenses = readExpenses();

  // Create a new expense object with a unique id
  const newExpense = {
    id: Date.now(), // simple unique id based on timestamp
    name,
    amount: parseFloat(amount),
    category,
  };

  expenses.push(newExpense);
  writeExpenses(expenses);

  res.status(201).json(newExpense);
});

// DELETE /expenses/:id — delete an expense by its id
app.delete("/expenses/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  let expenses = readExpenses();

  // Find the expense
  const index = expenses.findIndex((exp) => exp.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Expense not found." });
  }

  // Remove the expense from the array
  expenses.splice(index, 1);
  writeExpenses(expenses);

  res.json({ message: "Expense deleted." });
});

// ---------- Catch-all: serve the frontend for any other route ----------

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ---------- Start the server ----------

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
