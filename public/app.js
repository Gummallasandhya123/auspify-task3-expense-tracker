const API_URL = "/api/expenses";
let allExpenses = [];

const form = document.getElementById("expenseForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const filterSelect = document.getElementById("filterCategory");
const totalAmountEl = document.getElementById("totalAmount");
const expensesBody = document.getElementById("expensesBody");
const statusMsg = document.getElementById("statusMsg");

dateInput.valueAsDate = new Date();

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

async function loadExpenses() {
  const res = await fetch(API_URL);
  allExpenses = await res.json();
  render();
}

function render() {
  const selected = filterSelect.value;
  const filtered = selected === "All"
    ? allExpenses
    : allExpenses.filter((e) => e.category === selected);

  const total = filtered.reduce((sum, e) => sum + Number(e.amount), 0);
  totalAmountEl.textContent = `₹${total.toFixed(2)}`;

  expensesBody.innerHTML = filtered.map((e) => `
    <tr>
      <td>${escapeHtml(e.title)}</td>
      <td>${escapeHtml(e.category)}</td>
      <td>${escapeHtml(e.date)}</td>
      <td>₹${Number(e.amount).toFixed(2)}</td>
      <td><button class="danger" onclick="deleteExpense(${e.id})">Delete</button></td>
    </tr>
  `).join("");
}

filterSelect.addEventListener("change", render);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    title: titleInput.value.trim(),
    amount: Number(amountInput.value),
    category: categoryInput.value,
    date: dateInput.value,
  };

  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.json();
    statusMsg.textContent = err.error || "Failed to add expense.";
    return;
  }

  titleInput.value = "";
  amountInput.value = "";
  statusMsg.textContent = "Expense added!";
  loadExpenses();
});

window.deleteExpense = async (id) => {
  const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  if (res.ok) {
    statusMsg.textContent = "Expense deleted!";
    loadExpenses();
  }
};

loadExpenses();