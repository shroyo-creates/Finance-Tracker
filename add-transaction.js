// Add Transaction Page JavaScript
let selectedType = 'income';

document.addEventListener('DOMContentLoaded', async () => {
  const authenticated = await checkAuth();
  if (!authenticated) return;
  
  await loadCategories();
  loadSidebarStats();
  setupEventListeners();
  setTodayDate();
});

async function loadCategories() {
  try {
    const response = await fetch('/api/profile');
    const data = await response.json();
    
    const categorySelect = document.getElementById('category');
    categorySelect.innerHTML = '<option value="">Select category</option>';
    data.categories.forEach(cat => {
      categorySelect.innerHTML += `<option value="${cat}">${cat}</option>`;
    });
  } catch (error) {
    console.error('Error loading categories:', error);
  }
}

async function loadSidebarStats() {
  try {
    const response = await fetch('/api/dashboard');
    const data = await response.json();
    
    document.getElementById('sidebarIncome').textContent = formatCurrency(data.overview.monthlyIncome);
    document.getElementById('sidebarExpenses').textContent = formatCurrency(data.overview.monthlyExpenses);
    document.getElementById('sidebarBalance').textContent = formatCurrency(data.overview.totalBalance);
    document.getElementById('sidebarCount').textContent = data.recentTransactions.length;
    
    // Display mini transactions
    const miniContainer = document.getElementById('miniTransactions');
    if (data.recentTransactions.length === 0) {
      miniContainer.innerHTML = '<p class="loading">No transactions yet</p>';
    } else {
      miniContainer.innerHTML = data.recentTransactions.slice(0, 5).map(t => `
        <div class="mini-transaction">
          <div>
            <h5>${t.description}</h5>
            <p>${formatDate(t.date)}</p>
          </div>
          <span class="mini-amount ${t.type}">
            ${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount)}
          </span>
        </div>
      `).join('');
    }
  } catch (error) {
    console.error('Error loading sidebar stats:', error);
  }
}

function setTodayDate() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('date').value = today;
}

function setupEventListeners() {
  // Type card selection
  document.querySelectorAll('.type-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.type-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      selectedType = card.dataset.type;
      document.getElementById('transactionType').value = selectedType;
    });
  });
  
  // Form submission
  document.getElementById('transactionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const transaction = {
      type: selectedType,
      description: document.getElementById('description').value,
      amount: parseFloat(document.getElementById('amount').value),
      category: document.getElementById('category').value,
      date: document.getElementById('date').value,
      paymentMethod: document.getElementById('paymentMethod').value,
      notes: document.getElementById('notes').value
    };
    
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transaction)
      });
      
      if (response.ok) {
        showNotification('Transaction added successfully');
        document.getElementById('transactionForm').reset();
        setTodayDate();
        await loadSidebarStats();
      } else {
        showNotification('Failed to add transaction', 'error');
      }
    } catch (error) {
      console.error('Error adding transaction:', error);
      showNotification('An error occurred', 'error');
    }
  });
  
  // Quick add buttons
  document.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('description').value = btn.dataset.desc;
      document.getElementById('amount').value = btn.dataset.amount;
      document.getElementById('category').value = btn.dataset.category;
      
      // Set type to expense for quick add
      document.querySelectorAll('.type-card').forEach(c => c.classList.remove('active'));
      document.querySelector('.type-card[data-type="expense"]').classList.add('active');
      selectedType = 'expense';
      document.getElementById('transactionType').value = 'expense';
    });
  });
}