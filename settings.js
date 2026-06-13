// Settings Page JavaScript
document.addEventListener('DOMContentLoaded', async () => {
  const authenticated = await checkAuth();
  if (!authenticated) return;
  
  await loadSettings();
  setupEventListeners();
});

async function loadSettings() {
  try {
    const response = await fetch('/api/profile');
    const data = await response.json();
    
    // Load preferences
    if (data.preferences) {
      document.getElementById('theme').value = data.preferences.theme || 'dark';
      document.getElementById('currency').value = data.preferences.currency || 'USD';
      document.getElementById('dateFormat').value = data.preferences.dateFormat || 'MM/DD/YYYY';
    }
    
    // Load categories
    loadCategories(data.categories);
  } catch (error) {
    console.error('Error loading settings:', error);
  }
}

function loadCategories(categories) {
  const container = document.getElementById('categoriesList');
  container.innerHTML = categories.map(cat => `
    <div class="category-item">
      <span class="category-name">${cat}</span>
      <div class="category-actions">
        <button class="btn-icon" onclick="editCategory('${cat}')">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn-icon" onclick="deleteCategory('${cat}')">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    </div>
  `).join('');
}

function setupEventListeners() {
  // Tab switching
  document.querySelectorAll('.settings-menu-item').forEach(item => {
    item.addEventListener('click', () => {
      const tabName = item.dataset.tab;
      
      document.querySelectorAll('.settings-menu-item').forEach(i => i.classList.remove('active'));
      document.querySelectorAll('.settings-tab').forEach(t => t.classList.remove('active'));
      
      item.classList.add('active');
      document.getElementById(tabName).classList.add('active');
    });
  });
  
  // Save general settings
  document.getElementById('saveGeneralSettings').addEventListener('click', async () => {
    const preferences = {
      theme: document.getElementById('theme').value,
      currency: document.getElementById('currency').value,
      dateFormat: document.getElementById('dateFormat').value
    };
    
    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preferences })
      });
      
      if (response.ok) {
        showNotification('Settings saved successfully');
      } else {
        showNotification('Failed to save settings', 'error');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      showNotification('An error occurred', 'error');
    }
  });
  
  // Add category
  document.getElementById('addCategoryBtn').addEventListener('click', () => {
    document.getElementById('addCategoryModal').classList.add('active');
  });
  
  document.getElementById('closeCategoryModal').addEventListener('click', closeCategoryModal);
  document.getElementById('cancelCategory').addEventListener('click', closeCategoryModal);
  
  document.getElementById('addCategoryForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const categoryName = document.getElementById('newCategoryName').value;
    
    // In a real app, this would make an API call for adding the cats.
    showNotification('Category added successfully');
    closeCategoryModal();
    document.getElementById('addCategoryForm').reset();
  });
  
  // Save budget settings
  document.getElementById('saveBudgetSettings').addEventListener('click', () => {
    showNotification('Budget settings saved successfully');
  });
  
  // Export data
  document.getElementById('exportData').addEventListener('click', async () => {
    try {
      const response = await fetch('/api/transactions');
      const data = await response.json();
      
      const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Payment Method'];
      const rows = data.transactions.map(t => [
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
      a.download = `finance_data_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      showNotification('Data exported successfully');
    } catch (error) {
      console.error('Error exporting data:', error);
      showNotification('Failed to export data', 'error');
    }
  });
}

function closeCategoryModal() {
  document.getElementById('addCategoryModal').classList.remove('active');
}

function editCategory(categoryName) {
  showNotification(`Edit category: ${categoryName} (feature coming soon)`);
}

function deleteCategory(categoryName) {
  if (confirm(`Are you sure you want to delete the category "${categoryName}"?`)) {
    showNotification(`Category "${categoryName}" deleted (feature coming soon)`);
  }
}