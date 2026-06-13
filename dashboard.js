// Dashboard JavaScript
let incomeExpenseChart = null;
let categoryChart = null;

document.addEventListener('DOMContentLoaded', async () => {
  // Check authentication first
  const authenticated = await checkAuth();
  if (!authenticated) return;
  
  // Load dashboard data
  await loadDashboardData();
});

async function loadDashboardData() {
  try {
    const response = await fetch('/api/dashboard');
    const data = await response.json();
    
    // Update overview cards
    updateOverviewCards(data.overview);
    
    // Update charts
    updateCharts(data.charts);
    
    // Update recent transactions
    updateRecentTransactions(data.recentTransactions);
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}

function updateOverviewCards(overview) {
  document.getElementById('totalBalance').textContent = formatCurrency(overview.totalBalance);
  document.getElementById('monthlyIncome').textContent = formatCurrency(overview.monthlyIncome);
  document.getElementById('monthlyExpenses').textContent = formatCurrency(overview.monthlyExpenses);
  document.getElementById('savingsGoal').textContent = formatCurrency(overview.savingsGoal);
  
  // Update savings progress
  const savingsProgress = (overview.monthlyIncome - overview.monthlyExpenses) / overview.savingsGoal * 100;
  document.getElementById('savingsProgress').style.width = Math.min(savingsProgress, 100) + '%';
}

function updateCharts(charts) {
  // Income vs Expenses Chart
  const incomeExpenseCtx = document.getElementById('incomeExpenseChart').getContext('2d');
  
  const months = Object.keys(charts.incomeExpense);
  const incomeData = months.map(month => charts.incomeExpense[month].income);
  const expenseData = months.map(month => charts.incomeExpense[month].expenses);
  
  const monthLabels = months.map(m => {
    const [year, month] = m.split('-');
    return new Date(year, month - 1).toLocaleDateString('en-US', { month: 'short' });
  });
  
  if (incomeExpenseChart) {
    incomeExpenseChart.destroy();
  }
  
  incomeExpenseChart = new Chart(incomeExpenseCtx, {
    type: 'line',
    data: {
      labels: monthLabels,
      datasets: [{
        label: 'Income',
        data: incomeData,
        borderColor: '#00d09c',
        backgroundColor: 'rgba(0, 208, 156, 0.1)',
        tension: 0.4,
        fill: true
      }, {
        label: 'Expenses',
        data: expenseData,
        borderColor: '#ff6b6b',
        backgroundColor: 'rgba(255, 107, 107, 0.1)',
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: '#8b92b0' }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { color: '#8b92b0' },
          grid: { color: '#2a2f4a' }
        },
        x: {
          ticks: { color: '#8b92b0' },
          grid: { color: '#2a2f4a' }
        }
      }
    }
  });
  
  // Category Chart
  const categoryCtx = document.getElementById('categoryChart').getContext('2d');
  
  const categories = Object.keys(charts.categories);
  const categoryData = Object.values(charts.categories);
  
  if (categoryChart) {
    categoryChart.destroy();
  }
  
  categoryChart = new Chart(categoryCtx, {
    type: 'doughnut',
    data: {
      labels: categories,
      datasets: [{
        data: categoryData,
        backgroundColor: [
          '#00d09c',
          '#ff6b6b',
          '#ffd93d',
          '#6bcf7f',
          '#4d96ff',
          '#ff85a2',
          '#a685ff',
          '#ff9d76'
        ]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: '#8b92b0', padding: 15 }
        }
      }
    }
  });
}

function updateRecentTransactions(transactions) {
  const container = document.getElementById('recentTransactions');
  
  if (transactions.length === 0) {
    container.innerHTML = '<p class="loading">No transactions yet</p>';
    return;
  }
  
  container.innerHTML = transactions.map(t => `
    <div class="transaction-item">
      <div class="transaction-info">
        <div class="transaction-icon ${t.type}">
          <i class="fas fa-${t.type === 'income' ? 'arrow-down' : 'arrow-up'}"></i>
        </div>
        <div class="transaction-details">
          <h4>${t.description}</h4>
          <p>${t.category} • ${formatDate(t.date)}</p>
        </div>
      </div>
      <div class="transaction-amount ${t.type}">
        ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
      </div>
    </div>
  `).join('');
}



//check auth function

async function checkAuth() {
  try {
    const response = await fetch('/api/check-auth');
    const data = await response.json();
    
    if (data.authenticated) {
      return true; // User is logged in
    } else {
      // Redirect to login page if not authenticated
      window.location.href = '/';
      return false;
    }
  } catch (error) {
    console.error('Auth check failed:', error);
    window.location.href = '/';
    return false;
  }
}

//  currency formatter for load dashboard data
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

//  date formatter  
function formatDate(dateString) {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}