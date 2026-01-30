/**
 * Expenso - Professional Expense Tracker
 * Logic for State, Routing, and Data Visualization
 */

// State Management
const State = {
    currentUser: JSON.parse(localStorage.getItem('expenso_user')) || null,
    expenses: JSON.parse(localStorage.getItem('expenso_data')) || [],
    currentView: 'overview'
};

// DOM Elements
const app = document.getElementById('app');

// Initialization
function init() {
    if (State.currentUser) {
        renderDashboard();
    } else {
        renderLogin();
    }
}

// Utility: Save Data
function saveData() {
    localStorage.setItem('expenso_data', JSON.stringify(State.expenses));
    localStorage.setItem('expenso_user', JSON.stringify(State.currentUser));
}

// --- Views ---

function renderLogin() {
    const template = document.getElementById('login-template');
    app.innerHTML = '';
    app.appendChild(template.content.cloneNode(true));

    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        // Mock Login
        State.currentUser = {
            name: "John Doe",
            email: e.target.querySelector('input[type="email"]').value
        };
        saveData();
        renderDashboard();
    });
}

function renderDashboard() {
    const template = document.getElementById('dashboard-template');
    app.innerHTML = '';
    app.appendChild(template.content.cloneNode(true));

    // Sidebar Navigation
    document.querySelectorAll('.nav-item').forEach(nav => {
        nav.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            e.currentTarget.classList.add('active');
            State.currentView = e.currentTarget.dataset.tab;
            loadViewContent();
        });
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        State.currentUser = null;
        saveData();
        renderLogin();
    });

    // Add Expense Modal
    const modal = document.getElementById('modal-overlay');
    const openBtn = document.getElementById('add-expense-btn');
    const closeBtn = document.querySelector('.close-modal');
    
    openBtn.addEventListener('click', () => modal.classList.remove('hidden'));
    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });

    // Handle Form Submit
    document.getElementById('transaction-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const newExpense = {
            id: Date.now(),
            title: formData.get('title'),
            amount: parseFloat(formData.get('amount')),
            category: formData.get('category'),
            date: formData.get('date'),
            project: formData.get('project')
        };
        
        State.expenses.unshift(newExpense);
        saveData();
        modal.classList.add('hidden');
        e.target.reset();
        loadViewContent(); // Refresh visible data
    });

    loadViewContent();
}

// --- Dashboard Content Views ---

function loadViewContent() {
    const contentArea = document.getElementById('content-area');
    const title = document.getElementById('page-title');
    
    // Clear previous view
    contentArea.innerHTML = '';

    if (State.currentView === 'overview') {
        title.textContent = 'Dashboard Overview';
        contentArea.innerHTML = getOverviewHTML();
        renderOverviewCharts();
    } else if (State.currentView === 'transactions') {
        title.textContent = 'Transaction History';
        contentArea.innerHTML = getTransactionsHTML();
    } else if (State.currentView === 'analysis') {
        title.textContent = 'Financial Analysis';
        contentArea.innerHTML = '<div style="height:400px"><canvas id="analysisChart"></canvas></div>';
        renderAnalysisChart();
    } else if (State.currentView === 'projects') {
        title.textContent = 'Project Gantt Timeline';
        contentArea.innerHTML = getGanttHTML();
    }
}

// --- HTML Generators ---

function getOverviewHTML() {
    const total = State.expenses.reduce((acc, curr) => acc + curr.amount, 0);
    const recent = State.expenses.slice(0, 5);
    
    return `
        <div class="grid-container">
            <div class="stat-card">
                <div class="stat-icon bg-purple"><i class="fa-solid fa-wallet"></i></div>
                <div class="stat-info">
                    <h3>Total Expenses</h3>
                    <div class="value">$${total.toFixed(2)}</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon bg-green"><i class="fa-solid fa-arrow-trend-down"></i></div>
                <div class="stat-info">
                    <h3>Transactions</h3>
                    <div class="value">${State.expenses.length}</div>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon bg-red"><i class="fa-solid fa-fire"></i></div>
                <div class="stat-info">
                    <h3>Budget Status</h3>
                    <div class="value">Active</div>
                </div>
            </div>
        </div>

        <div class="content-card">
            <h3 style="margin-bottom:1rem">Expense Distribution</h3>
            <div style="height:300px; display:flex; justify-content:center;">
                <canvas id="overviewPie"></canvas>
            </div>
        </div>

        <div class="content-card">
            <h3 style="margin-bottom:1rem">Recent Transactions</h3>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Category</th>
                            <th>Date</th>
                            <th>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${recent.map(ex => `
                            <tr>
                                <td>${ex.title}</td>
                                <td><span style="padding:4px 8px; background:#f1f2f6; border-radius:4px; font-size:0.8rem">${ex.category}</span></td>
                                <td>${ex.date}</td>
                                <td class="amount negative">-$${ex.amount.toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                ${recent.length === 0 ? '<p style="padding:1rem; text-align:center; color:#999">No expenses yet.</p>' : ''}
            </div>
        </div>
    `;
}

function getTransactionsHTML() {
    return `
        <div class="content-card">
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Category</th>
                            <th>Project</th>
                            <th>Date</th>
                            <th>Amount</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${State.expenses.map(ex => `
                            <tr>
                                <td>${ex.title}</td>
                                <td>${ex.category}</td>
                                <td>${ex.project || '-'}</td>
                                <td>${ex.date}</td>
                                <td class="amount negative">-$${ex.amount.toFixed(2)}</td>
                                <td><button onclick="deleteExpense(${ex.id})" style="color:red"><i class="fa-solid fa-trash"></i></button></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                ${State.expenses.length === 0 ? '<p style="padding:1rem; text-align:center; color:#999">No expenses found.</p>' : ''}
            </div>
        </div>
    `;
}

function getGanttHTML() {
    // Group by Project
    const projects = {};
    State.expenses.forEach(ex => {
        if(ex.project) {
            if(!projects[ex.project]) projects[ex.project] = [];
            projects[ex.project].push(ex);
        }
    });

    if (Object.keys(projects).length === 0) return '<div class="content-card"><p style="text-align:center; padding:2rem;">No project-linked expenses found. Add an expense with a Project tag.</p></div>';

    return `
        <div class="content-card">
            <div class="gantt-chart">
                ${Object.keys(projects).map(pName => {
                    const items = projects[pName];
                    const count = items.length;
                    const total = items.reduce((a,c) => a+c.amount,0);
                    // Simple visualization logic: Random width for demo or calculated based on count/amount
                    const widthStart = Math.floor(Math.random() * 20); // Demo offset
                    const widthLen = Math.min(80, 20 + count * 10);
                    
                    return `
                    <div class="gantt-row">
                        <div class="gantt-label">
                            <div style="font-weight:600">${pName}</div>
                            <div style="font-size:0.75rem; color:#666">$${total.toFixed(0)}</div>
                        </div>
                        <div class="gantt-track">
                            <div class="gantt-bar" style="left:${widthStart}%; width:${widthLen}%">
                                ${count} Transactions
                            </div>
                        </div>
                    </div>
                    `;
                }).join('')}
            </div>
            <p style="margin-top:1rem; font-size:0.8rem; color:#888; text-align:center"> * Timeline visualization is based on project activity volume.</p>
        </div>
    `;
}

// --- Logic ---

window.deleteExpense = (id) => {
    if(confirm('Delete this record?')) {
        State.expenses = State.expenses.filter(e => e.id !== id);
        saveData();
        loadViewContent();
    }
};

// --- Charts ---

function renderOverviewCharts() {
    const ctx = document.getElementById('overviewPie');
    if(!ctx) return;
    
    // Group categories
    const categories = {};
    State.expenses.forEach(ex => {
        categories[ex.category] = (categories[ex.category] || 0) + ex.amount;
    });

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(categories),
            datasets: [{
                data: Object.values(categories),
                backgroundColor: [
                    '#6c5ce7', '#00b894', '#0984e3', '#e17055', '#fdcb6e', '#d63031'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'right' }
            }
        }
    });
}

function renderAnalysisChart() {
    const ctx = document.getElementById('analysisChart');
    if(!ctx) return;

    // Daily Analysis (Last 7 days logic could be here, simplified to raw list for demo)
    const labels = State.expenses.map(e => e.date).reverse();
    const data = State.expenses.map(e => e.amount).reverse();

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Expense Trend',
                data: data,
                borderColor: '#6c5ce7',
                tension: 0.4,
                fill: true,
                backgroundColor: 'rgba(108, 92, 231, 0.1)'
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

// Run
document.addEventListener('DOMContentLoaded', init);
