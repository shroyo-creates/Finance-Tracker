// Transactions Page JavaScript
let allTransactions = [];
let filteredTransactions = [];
let currentPage = 1;
const itemsPerPage = 10;

document.addEventListener('DOMContentLoaded', async () => {
  const authenticated = await checkAuth();
  if (!authenticated) return;
  
  await loadTransactions();
  setupEventListeners();
});

async function loadTransactions() {
  try {
    const response = await fetch('/api/transactions');
    const data = await response.json();
    allTransactions = data.transactions;
    filteredTransactions = [...allTransactions];
    
    updateStats();
    displayTransactions();
    populateCategoryFilter();
  } catch (error) {
    console.error('Error loading transactions:', error);
  }
}

function updateStats() {
  const totalIncome = allTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalExpenses = allTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  
  document.getElementById('totalIncome').textContent = formatCurrency(totalIncome);
  document.getElementById('totalExpenses').textContent = formatCurrency(totalExpenses);
  document.getElementById('totalCount').textContent = allTransactions.length;
}

function populateCategoryFilter() {
  const categories = [...new Set(allTransactions.map(t => t.category))];
  const select = document.getElementById('categoryFilter');
  select.innerHTML = '<option value="">All Categories</option>';
  categories.forEach(cat => {
    select.innerHTML += `<option value="${cat}">${cat}</option>`;
  });
}

function displayTransactions() {
  const tbody = document.getElementById('transactionsTableBody');
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const pageTransactions = filteredTransactions.slice(start, end);
  
  if (pageTransactions.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="loading">No transactions found</td></tr>';
    return;
  }
  
  tbody.innerHTML = pageTransactions.map(t => `
    <tr>
      <td><input type="checkbox" data-id="${t.id}"></td>
      <td>${formatDate(t.date)}</td>
      <td>${t.description}</td>
      <td>${t.category}</td>
      <td>${t.paymentMethod}</td>
      <td><span class="type-badge ${t.type}">${t.type}</span></td>
      <td>${formatCurrency(t.amount)}</td>
      <td>
        <button class="btn-icon" onclick="editTransaction(${t.id})">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn-icon" onclick="deleteTransaction(${t.id})">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
  
  updatePagination();
}

function updatePagination() {
  const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
  document.getElementById('pageInfo').textContent = `Page ${currentPage} of ${totalPages || 1}`;
  document.getElementById('prevPage').disabled = currentPage === 1;
  document.getElementById('nextPage').disabled = currentPage >= totalPages;
}

function setupEventListeners() {
  // Search
  document.getElementById('searchInput').addEventListener('input', (e) => {
    filterTransactions();
  });
  
  // Filters
  document.getElementById('categoryFilter').addEventListener('change', filterTransactions);
  document.getElementById('typeFilter').addEventListener('change', filterTransactions);
  document.getElementById('startDate').addEventListener('change', filterTransactions);
  document.getElementById('endDate').addEventListener('change', filterTransactions);
  
  // Clear filters
  document.getElementById('clearFilters').addEventListener('click', () => {
    document.getElementById('searchInput').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('typeFilter').value = '';
    document.getElementById('startDate').value = '';
    document.getElementById('endDate').value = '';
    filterTransactions();
  });
  
  // Pagination
  document.getElementById('prevPage').addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      displayTransactions();
    }
  });
  
  document.getElementById('nextPage').addEventListener('click', () => {
    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);
    if (currentPage < totalPages) {
      currentPage++;
      displayTransactions();
    }
  });
  
  // Select all
  document.getElementById('selectAll').addEventListener('change', (e) => {
    const checkboxes = document.querySelectorAll('tbody input[type="checkbox"]');
    checkboxes.forEach(cb => cb.checked = e.target.checked);
  });
  
  // Export CSV
  document.getElementById('exportCSV').addEventListener('click', exportToCSV);
  
  // Edit modal
  document.getElementById('closeModal').addEventListener('click', closeEditModal);
  document.getElementById('cancelEdit').addEventListener('click', closeEditModal);
  document.getElementById('editForm').addEventListener('submit', saveEdit);
  
  // Type toggle in edit modal
  document.querySelectorAll('.type-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}

function filterTransactions() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const category = document.getElementById('categoryFilter').value;
  const type = document.getElementById('typeFilter').value;
  const startDate = document.getElementById('startDate').value;
  const endDate = document.getElementById('endDate').value;
  
  filteredTransactions = allTransactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchTerm) ||
                          t.category.toLowerCase().includes(searchTerm);
    const matchesCategory = !category || t.category === category;
    const matchesType = !type || t.type === type;
    const matchesStartDate = !startDate || t.date >= startDate;
    const matchesEndDate = !endDate || t.date <= endDate;
    
    return matchesSearch && matchesCategory && matchesType && matchesStartDate && matchesEndDate;
  });
  
  currentPage = 1;
  displayTransactions();
}

function editTransaction(id) {
  const transaction = allTransactions.find(t => t.id === id);
  if (!transaction) return;
  
  document.getElementById('editId').value = transaction.id;
  document.getElementById('editDescription').value = transaction.description;
  document.getElementById('editAmount').value = transaction.amount;
  document.getElementById('editDate').value = transaction.date;
  document.getElementById('editPaymentMethod').value = transaction.paymentMethod;
  
  // Populate category dropdown
  const categories = [...new Set(allTransactions.map(t => t.category))];
  const categorySelect = document.getElementById('editCategory');
  categorySelect.innerHTML = categories.map(cat => 
    `<option value="${cat}" ${cat === transaction.category ? 'selected' : ''}>${cat}</option>`
  ).join('');
  
  // Set type
  document.querySelectorAll('.type-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === transaction.type);
  });
  
  document.getElementById('editModal').classList.add('active');
}

function closeEditModal() {
  document.getElementById('editModal').classList.remove('active');
}

async function saveEdit(e) {
  e.preventDefault();
  
  const id = parseInt(document.getElementById('editId').value);
  const activeTypeBtn = document.querySelector('.type-btn.active');
  const type = activeTypeBtn ? activeTypeBtn.dataset.type : 'expense';
  
  const updatedTransaction = {
    type,
    description: document.getElementById('editDescription').value,
    amount: parseFloat(document.getElementById('editAmount').value),
    category: document.getElementById('editCategory').value,
    date: document.getElementById('editDate').value,
    paymentMethod: document.getElementById('editPaymentMethod').value
  };
  
  try {
    const response = await fetch(`/api/transactions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedTransaction)
    });
    
    if (response.ok) {
      showNotification('Transaction updated successfully');
      closeEditModal();
      await loadTransactions();
    } else {
      showNotification('Failed to update transaction', 'error');
    }
  } catch (error) {
    console.error('Error updating transaction:', error);
    showNotification('An error occurred', 'error');
  }
}

async function deleteTransaction(id) {
  if (!confirm('Are you sure you want to delete this transaction?')) return;
  
  try {
    const response = await fetch(`/api/transactions/${id}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      showNotification('Transaction deleted successfully');
      await loadTransactions();
    } else {
      showNotification('Failed to delete transaction', 'error');
    }
  } catch (error) {
    console.error('Error deleting transaction:', error);
    showNotification('An error occurred', 'error');
  }
}

function exportToCSV() {
  const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Payment Method'];
  const rows = filteredTransactions.map(t => [
    t.date,
    t.description,
    t.category,
    t.type,
    t.amount,
    t.paymentMethod
  ]);
  
  let csv = headers.join(',') + '\n';
  rows.forEach(row => {
    csv += row.map(cell => `"${cell}"`).join(',') + '\n';
  });
  
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  window.URL.revokeObjectURL(url);
  
  showNotification('CSV exported successfully');
}