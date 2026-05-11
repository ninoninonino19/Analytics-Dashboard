// ============================================
// ANALYTICS DASHBOARD - REAL PHILIPPINE PESO
// Accurate purchasing power for PH context
// ============================================

// Data storage
let transactions = [];
let pieChart = null;
let lineChart = null;

// Currency symbol
const CURRENCY = '₱';

// DOM Elements
const themeToggle = document.getElementById('themeToggle');
const descInput = document.getElementById('descInput');
const amountInput = document.getElementById('amountInput');
const categorySelect = document.getElementById('categorySelect');
const dateInput = document.getElementById('dateInput');
const addBtn = document.getElementById('addTransactionBtn');
const transactionsList = document.getElementById('transactionsList');
const filterCategory = document.getElementById('filterCategory');
const filterMonth = document.getElementById('filterMonth');
const clearFiltersBtn = document.getElementById('clearFiltersBtn');

// Summary elements
const totalExpensesEl = document.getElementById('totalExpenses');
const averageExpenseEl = document.getElementById('averageExpense');
const monthlyTotalEl = document.getElementById('monthlyTotal');
const transactionCountEl = document.getElementById('transactionCount');

// ============================================
// REAL PHILIPPINE PRICES (2024-2025)
// ============================================

const REAL_PH_PRICES = {
    // Transportation
    jeepneyFare: 13,
    tricycleFare: 40,
    grabBase: 150,
    
    // Food & Drinks
    ricePerCup: 22,
    tapsilog: 95,
    milkTea: 85,
    coffeeLatte: 140,
    streetFoodPerStick: 15,
    fastFoodMeal: 120,
    groceryWeekly: 2000,
    
    // Bills
    meralcoSmall: 1500,
    internetFiber: 1699,
    mobileData: 299,
    waterBill: 300,
    
    // Entertainment
    cinemaRegular: 320,
    cinemaPremium: 520,
    netflixMonthly: 549,
    
    // Shopping
    shopeeClothes: 450,
    onlineGadget: 1500,
    drugstore: 250
};

// ============================================
// DATA MANAGEMENT (LocalStorage)
// ============================================

function loadData() {
    const saved = localStorage.getItem('analyticsTransactions');
    if (saved && JSON.parse(saved).length > 0) {
        transactions = JSON.parse(saved);
    } else {
        // Realistic PH transactions
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0];
        const threeDaysAgo = new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0];
        const lastWeek = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
        const lastMonth = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
        
        transactions = [
            { id: 1, description: 'Jeepney to work (roundtrip)', amount: 26, category: 'Transport', date: today },
            { id: 2, description: 'Tapsilog + Coke', amount: 110, category: 'Food', date: today },
            { id: 3, description: 'Milk Tea - Happy Lemon', amount: 85, category: 'Food', date: today },
            { id: 4, description: 'Grab Food dinner', amount: 320, category: 'Food', date: yesterday },
            { id: 5, description: 'Tricycle pauwi', amount: 40, category: 'Transport', date: yesterday },
            { id: 6, description: 'Cinema - MMFF movie', amount: 320, category: 'Entertainment', date: twoDaysAgo },
            { id: 7, description: 'Street food (isaw, kwek-kwek)', amount: 45, category: 'Food', date: twoDaysAgo },
            { id: 8, description: 'Shopee - shirt', amount: 399, category: 'Shopping', date: threeDaysAgo },
            { id: 9, description: 'Meralco bill payment', amount: 1580, category: 'Bills', date: lastWeek },
            { id: 10, description: 'Puregold groceries', amount: 2350, category: 'Food', date: lastWeek },
            { id: 11, description: 'Internet bill - Converge', amount: 1699, category: 'Bills', date: lastWeek },
            { id: 12, description: 'Load - Smart', amount: 299, category: 'Bills', date: lastMonth },
            { id: 13, description: 'Starbucks coffee', amount: 165, category: 'Food', date: lastMonth },
            { id: 14, description: 'Dental checkup', amount: 800, category: 'Other', date: lastMonth },
            { id: 15, description: 'Netflix subscription', amount: 549, category: 'Entertainment', date: lastMonth },
        ];
        saveData();
    }
    refreshDashboard();
}

function saveData() {
    localStorage.setItem('analyticsTransactions', JSON.stringify(transactions));
}

function addTransaction() {
    const description = descInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const category = categorySelect.value;
    const date = dateInput.value;
    
    if (!description) {
        alert('Pakilagay ang description ng gastos');
        return;
    }
    
    if (isNaN(amount) || amount <= 0) {
        alert('Pakilagay ang tamang halaga (₱). Halimbawa: 50 para sa ₱50.00');
        return;
    }
    
    if (!date) {
        alert('Pakipili ang petsa');
        return;
    }
    
    const transaction = {
        id: Date.now(),
        description: description,
        amount: amount,
        category: category,
        date: date
    };
    
    transactions.unshift(transaction);
    saveData();
    
    // Clear form
    descInput.value = '';
    amountInput.value = '';
    dateInput.value = new Date().toISOString().split('T')[0];
    
    refreshDashboard();
}

function deleteTransaction(id) {
    if (confirm('Delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveData();
        refreshDashboard();
    }
}

// ============================================
// FORMAT CURRENCY
// ============================================

function formatCurrency(amount) {
    // Format with commas for thousands
    return `${CURRENCY}${amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ============================================
// FILTERING
// ============================================

function getFilteredTransactions() {
    let filtered = [...transactions];
    
    const categoryFilter = filterCategory.value;
    if (categoryFilter !== 'all') {
        filtered = filtered.filter(t => t.category === categoryFilter);
    }
    
    const monthFilter = filterMonth.value;
    if (monthFilter) {
        filtered = filtered.filter(t => t.date && t.date.startsWith(monthFilter));
    }
    
    return filtered;
}

// ============================================
// SUMMARY CALCULATIONS
// ============================================

function updateSummary() {
    const filtered = getFilteredTransactions();
    
    const total = filtered.reduce((sum, t) => sum + t.amount, 0);
    totalExpensesEl.textContent = formatCurrency(total);
    
    const avg = filtered.length > 0 ? total / filtered.length : 0;
    averageExpenseEl.textContent = formatCurrency(avg);
    
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthlyTotal = filtered
        .filter(t => t.date && t.date.startsWith(currentMonth))
        .reduce((sum, t) => sum + t.amount, 0);
    monthlyTotalEl.textContent = formatCurrency(monthlyTotal);
    
    transactionCountEl.textContent = filtered.length;
}

// ============================================
// CHARTS (Chart.js)
// ============================================

function updateCharts() {
    if (typeof Chart === 'undefined') {
        console.error('Chart.js not loaded');
        return;
    }
    
    const filtered = getFilteredTransactions();
    
    // Pie Chart: Spending by Category
    const categoryTotals = {};
    const categoryColors = {
        'Food': '#7ca06c',
        'Transport': '#eab308',
        'Entertainment': '#f97316',
        'Shopping': '#8b5cf6',
        'Bills': '#ef4444',
        'Other': '#6b7280'
    };
    
    filtered.forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });
    
    const pieLabels = Object.keys(categoryTotals);
    const pieData = Object.values(categoryTotals);
    const pieBackgrounds = pieLabels.map(label => categoryColors[label] || '#6b7280');
    
    const pieCtx = document.getElementById('pieChart').getContext('2d');
    if (pieChart) pieChart.destroy();
    pieChart = new Chart(pieCtx, {
        type: 'pie',
        data: {
            labels: pieLabels,
            datasets: [{
                data: pieData,
                backgroundColor: pieBackgrounds,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: getComputedStyle(document.body).getPropertyValue('--text-primary').trim() || '#2c3a2b' }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${formatCurrency(value)} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
    
    // Line Chart: Spending by Date
    const sortedByDate = [...filtered].filter(t => t.date).sort((a, b) => new Date(a.date) - new Date(b.date));
    const dateTotals = {};
    sortedByDate.forEach(t => {
        dateTotals[t.date] = (dateTotals[t.date] || 0) + t.amount;
    });
    
    const lineLabels = Object.keys(dateTotals);
    const lineData = Object.values(dateTotals);
    
    const lineCtx = document.getElementById('lineChart').getContext('2d');
    if (lineChart) lineChart.destroy();
    lineChart = new Chart(lineCtx, {
        type: 'line',
        data: {
            labels: lineLabels,
            datasets: [{
                label: `Araw-araw na Gastos (${CURRENCY})`,
                data: lineData,
                borderColor: '#7ca06c',
                backgroundColor: 'rgba(124, 160, 108, 0.1)',
                fill: true,
                tension: 0.3,
                pointBackgroundColor: '#7ca06c',
                pointBorderColor: '#ffffff',
                pointRadius: 4,
                pointHoverRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    labels: { color: getComputedStyle(document.body).getPropertyValue('--text-secondary').trim() || '#5a6b52' }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${formatCurrency(context.raw)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    ticks: { 
                        color: getComputedStyle(document.body).getPropertyValue('--text-secondary').trim() || '#5a6b52',
                        callback: function(value) {
                            return CURRENCY + value.toLocaleString('en-PH');
                        }
                    },
                    grid: { color: getComputedStyle(document.body).getPropertyValue('--border-light').trim() || '#e2e6da' }
                },
                x: {
                    ticks: { color: getComputedStyle(document.body).getPropertyValue('--text-secondary').trim() || '#5a6b52' },
                    grid: { color: getComputedStyle(document.body).getPropertyValue('--border-light').trim() || '#e2e6da' }
                }
            }
        }
    });
}

// ============================================
// DISPLAY TRANSACTIONS
// ============================================

function displayTransactions() {
    const filtered = getFilteredTransactions();
    
    if (filtered.length === 0) {
        transactionsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-wallet"></i>
                <p>Walang transactions. Magdagdag ng iyong unang gastos!</p>
                <small style="color: var(--text-muted);">Halimbawa: ₱20 para sa jeep, ₱85 para sa milk tea</small>
            </div>
        `;
        return;
    }
    
    transactionsList.innerHTML = filtered.map(t => `
        <div class="transaction-item">
            <div class="transaction-info">
                <span class="transaction-category">${getCategoryIcon(t.category)} ${t.category}</span>
                <span class="transaction-desc">${escapeHtml(t.description)}</span>
                <span class="transaction-date"><i class="fas fa-calendar-alt"></i> ${formatDate(t.date)}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 12px;">
                <span class="transaction-amount">${formatCurrency(t.amount)}</span>
                <button class="delete-btn" onclick="deleteTransaction(${t.id})">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function getCategoryIcon(category) {
    const icons = {
        'Food': '🍔',
        'Transport': '🚗',
        'Entertainment': '🎬',
        'Shopping': '🛍️',
        'Bills': '📄',
        'Other': '📌'
    };
    return icons[category] || '📌';
}

function formatDate(dateString) {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ============================================
// REFRESH DASHBOARD
// ============================================

function refreshDashboard() {
    updateSummary();
    updateCharts();
    displayTransactions();
}

function applyFilters() {
    refreshDashboard();
}

function clearFilters() {
    filterCategory.value = 'all';
    filterMonth.value = '';
    refreshDashboard();
}

// ============================================
// THEME MANAGEMENT
// ============================================

function initTheme() {
    const savedTheme = localStorage.getItem('analyticsTheme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
}

function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('analyticsTheme', newTheme);
    updateThemeIcon(newTheme);
    updateCharts();
}

// ============================================
// SET DEFAULT DATE
// ============================================

function setDefaultDate() {
    if (dateInput && !dateInput.value) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
    }
}

// ============================================
// EVENT LISTENERS
// ============================================

if (addBtn) addBtn.addEventListener('click', addTransaction);
if (filterCategory) filterCategory.addEventListener('change', applyFilters);
if (filterMonth) filterMonth.addEventListener('change', applyFilters);
if (clearFiltersBtn) clearFiltersBtn.addEventListener('click', clearFilters);
if (themeToggle) themeToggle.addEventListener('click', toggleTheme);

// ============================================
// INITIALIZATION
// ============================================

function init() {
    setDefaultDate();
    initTheme();
    loadData();
}

init();