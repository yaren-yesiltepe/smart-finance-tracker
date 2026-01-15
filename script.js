const financeForm = document.getElementById("financeForm");
const itemName = document.getElementById("itemName");
const itemAmount = document.getElementById("itemAmount");
const itemType = document.getElementById("itemType");
const itemCategory = document.getElementById("itemCategory");
const resetButton = document.getElementById("resetButton");
const monthPrediction = document.getElementById("monthPrediction");
const transactionList = document.getElementById("transactionList");

let financeData = JSON.parse(localStorage.getItem("financeData")) || [];
let expenseChart;
let ctx;

document.addEventListener("DOMContentLoaded", () => {
    ctx = document.getElementById("expenseChart").getContext("2d");
    refreshUI();
});

financeForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const newItem = {
        id: Date.now(),
        name: itemName.value,
        amount: parseFloat(itemAmount.value),
        type: itemType.value,
        category: itemCategory.value
    };

    if (newItem.amount <= 0 || isNaN(newItem.amount)) return alert("Please enter a valid amount.");

    financeData.push(newItem);
    saveData();
    financeForm.reset();
});

resetButton.addEventListener("click", () => {
    if (confirm("Are you sure you want to delete all data permanently?")) {
        financeData = [];
        saveData();
    }
});

function saveData() {
    localStorage.setItem("financeData", JSON.stringify(financeData));
    refreshUI();
}

function refreshUI() {
    updateChart();
    updatePrediction();
    updateHistory();
}

function updateChart() {
    const expenseData = financeData.filter(item => item.type === "expense");
    const categories = ["food", "rent", "entertainment", "other"];
    const amounts = categories.map(cat => 
        expenseData.filter(i => i.category === cat).reduce((sum, i) => sum + i.amount, 0)
    );

    if (expenseChart) expenseChart.destroy();

    expenseChart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: ["Food", "Rent", "Entertainment", "Other"],
            datasets: [{
                data: amounts,
                backgroundColor: ["#f39c12", "#e74c3c", "#9b59b6", "#3498db"]
            }]
        },
        options: { 
            responsive: true, 
            maintainAspectRatio: false,
            plugins: {
                title: { display: true, text: 'Expense Distribution' }
            }
        }
    });
}

function updatePrediction() {
    const income = financeData.filter(i => i.type === "income").reduce((s, i) => s + i.amount, 0);
    const expense = financeData.filter(i => i.type === "expense").reduce((s, i) => s + i.amount, 0);
    const balance = income - expense;

    const color = balance < 0 ? "#e74c3c" : "#27ae60";
    monthPrediction.style.cssText = `padding:15px; border-radius:10px; background:${color}11; border-left:5px solid ${color}; margin-top:20px; text-align:center;`;
    
    let message = balance < 0 
        ? `Warning! You are in deficit: <strong>$${Math.abs(balance).toFixed(2)}</strong>` 
        : `Your net balance: <strong>$${balance.toFixed(2)}</strong>`;

    monthPrediction.innerHTML = `<h3>Monthly Analysis</h3><p>${message}</p>`;
}

function updateHistory() {
    transactionList.innerHTML = "";
    financeData.forEach(item => {
        const li = document.createElement("li");
        li.className = `transaction-item ${item.type}`;
        li.innerHTML = `
            <span>${item.name} <small>(${item.category})</small></span>
            <span>
                <strong>${item.type === "income" ? "+" : "-"}$${item.amount}</strong>
                <button class="delete-btn" onclick="deleteItem(${item.id})">×</button>
            </span>
        `;
        transactionList.appendChild(li);
    });
}

function deleteItem(id) {
    if(confirm("Delete this transaction?")) {
        financeData = financeData.filter(i => i.id !== id);
        saveData();
    }
}