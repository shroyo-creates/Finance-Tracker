// Server.js. this file is for the backend processng. used express
const express = require('express');
const session = require('express-session');
const path = require('path');
const app = express();  //Express app create kelay.

// Middleware
app.use(express.json()); //to parse json data for api call
app.use(express.urlencoded({ extended: true })); //to alow params to be sent through url
app.use(express.static('public')); //to serve public static files.
app.use(session({
  secret: 'finance-tracker-secret-key',  
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 365 * 24 * 60 * 60 * 1000  }
})); //session create kelay to keep used logged in.

// In-memory data storage
const usersData = [
  {
    id: 1,
    name: "Demo User",
    email: "user@example.com",
    password: "password",
    preferences: {
      theme: "dark",
      currency: "USD",
      dateFormat: "MM/DD/YYYY"
    },
    overview: {
      totalBalance: 7150.0,
      monthlyIncome: 4000.0,
      monthlyExpenses: 1950.0,
      savingsGoal: 2000.0
    },
    transactions: [
      { id: 1, type: "income", description: "Salary", amount: 4000, category: "Salary", date: "2025-10-01", paymentMethod: "Bank Transfer" },
      { id: 2, type: "expense", description: "Groceries", amount: 250, category: "Food", date: "2025-10-05", paymentMethod: "Credit Card" },
      { id: 3, type: "expense", description: "Electric Bill", amount: 120, category: "Utilities", date: "2025-10-10", paymentMethod: "Debit Card" },
      { id: 4, type: "expense", description: "Netflix", amount: 15, category: "Entertainment", date: "2025-10-12", paymentMethod: "Credit Card" },
      { id: 5, type: "income", description: "Freelance Project", amount: 1200, category: "Freelance", date: "2025-10-15", paymentMethod: "PayPal" },
      { id: 6, type: "expense", description: "Gas", amount: 80, category: "Transportation", date: "2025-10-18", paymentMethod: "Debit Card" },
      { id: 7, type: "expense", description: "Restaurant", amount: 65, category: "Food", date: "2025-10-20", paymentMethod: "Credit Card" }
    ],
    categories: ["Salary", "Freelance", "Food", "Utilities", "Transportation", "Entertainment", "Shopping", "Healthcare", "Other"]
  }
]; // Database schema ( sql maybe if time )

let nextUserId = 2;  //Auto increments te user id .

// Helper function to calculate dashboard data
function calculateDashboard(user) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  let monthlyIncome = 0;
  let monthlyExpenses = 0;
  
  user.transactions.forEach(t => {
    const tDate = new Date(t.date);
    if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
      if (t.type === 'income') monthlyIncome += t.amount;
      if (t.type === 'expense') monthlyExpenses += t.amount;
    }
  });
  
  const totalBalance = user.transactions.reduce((sum, t) => 
    sum + (t.type === 'income' ? t.amount : -t.amount), 0);
  
  user.overview = {
    totalBalance,
    monthlyIncome,
    monthlyExpenses,
    savingsGoal: user.overview.savingsGoal || 2000
  };
  
  return user.overview;
}

// Authentication middleware
function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// Routes
app.post('/api/signup', (req, res) => {
  const { name, email, password } = req.body;
  
  if (usersData.find(u => u.email === email)) {
    return res.status(400).json({ error: 'Email already exists' });
  }
  
  const newUser = {
    id: nextUserId++,
    name,
    email,
    password,
    preferences: { theme: "dark", currency: "USD", dateFormat: "MM/DD/YYYY" },
    overview: { totalBalance: 0, monthlyIncome: 0, monthlyExpenses: 0, savingsGoal: 2000 },
    transactions: [],
    categories: ["Salary", "Freelance", "Food", "Utilities", "Transportation", "Entertainment", "Shopping", "Healthcare", "Other"]
  };
  
  usersData.push(newUser);
  req.session.userId = newUser.id;
  res.json({ success: true, user: { id: newUser.id, name: newUser.name, email: newUser.email } });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = usersData.find(u => u.email === email && u.password === password);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  req.session.userId = user.id;
  res.json({ success: true, user: { id: user.id, name: user.name, email: user.email } });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.get('/api/check-auth', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ authenticated: false });
  }
  const user = usersData.find(u => u.id === req.session.userId);
  res.json({ authenticated: true, user: { id: user.id, name: user.name, email: user.email } });
});

app.get('/api/dashboard', requireAuth, (req, res) => {
  const user = usersData.find(u => u.id === req.session.userId);
  const overview = calculateDashboard(user);
  
  // Calculate chart data
  const categoryExpenses = {};
  user.transactions.filter(t => t.type === 'expense').forEach(t => {
    categoryExpenses[t.category] = (categoryExpenses[t.category] || 0) + t.amount;
  });
  
  // Last 6 months data
  const monthlyData = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthlyData[key] = { income: 0, expenses: 0 };
  }
  
  user.transactions.forEach(t => {
    const d = new Date(t.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    if (monthlyData[key]) {
      if (t.type === 'income') monthlyData[key].income += t.amount;
      if (t.type === 'expense') monthlyData[key].expenses += t.amount;
    }
  });
  
  const recentTransactions = user.transactions.slice(-5).reverse();
  
  res.json({
    overview,
    charts: {
      incomeExpense: monthlyData,
      categories: categoryExpenses
    },
    recentTransactions
  });
});

app.get('/api/transactions', requireAuth, (req, res) => {
  const user = usersData.find(u => u.id === req.session.userId);
  res.json({ transactions: user.transactions.slice().reverse() });
});

app.post('/api/transactions', requireAuth, (req, res) => {
  const user = usersData.find(u => u.id === req.session.userId);
  const { type, description, amount, category, date, paymentMethod, notes } = req.body;
  
  const newTransaction = {
    id: Date.now(),
    type,
    description,
    amount: parseFloat(amount),
    category,
    date,
    paymentMethod,
    notes: notes || ''
  };
  
  user.transactions.push(newTransaction);
  calculateDashboard(user);
  res.json({ success: true, transaction: newTransaction });
});

app.put('/api/transactions/:id', requireAuth, (req, res) => {
  const user = usersData.find(u => u.id === req.session.userId);
  const transactionId = parseInt(req.params.id);
  const index = user.transactions.findIndex(t => t.id === transactionId);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Transaction not found' });
  }
  
  const { type, description, amount, category, date, paymentMethod, notes } = req.body;
  user.transactions[index] = {
    ...user.transactions[index],
    type,
    description,
    amount: parseFloat(amount),
    category,
    date,
    paymentMethod,
    notes: notes || ''
  };
  
  calculateDashboard(user);
  res.json({ success: true, transaction: user.transactions[index] });
});

app.delete('/api/transactions/:id', requireAuth, (req, res) => {
  const user = usersData.find(u => u.id === req.session.userId);
  const transactionId = parseInt(req.params.id);
  const index = user.transactions.findIndex(t => t.id === transactionId);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Transaction not found' });
  }
  
  user.transactions.splice(index, 1);
  calculateDashboard(user);
  res.json({ success: true });
});

app.get('/api/profile', requireAuth, (req, res) => {
  const user = usersData.find(u => u.id === req.session.userId);
  res.json({
    name: user.name,
    email: user.email,
    preferences: user.preferences,
    categories: user.categories
  });
});

app.put('/api/profile', requireAuth, (req, res) => {
  const user = usersData.find(u => u.id === req.session.userId);
  const { name, preferences } = req.body;
  
  if (name) user.name = name;
  if (preferences) user.preferences = { ...user.preferences, ...preferences };
  
  res.json({ success: true });
});

app.post('/api/change-password', requireAuth, (req, res) => {
  const user = usersData.find(u => u.id === req.session.userId);
  const { currentPassword, newPassword } = req.body;
  
  if (user.password !== currentPassword) {
    return res.status(400).json({ error: 'Current password is incorrect' });
  }
  
  user.password = newPassword;
  res.json({ success: true });
});

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'signup.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/transactions', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'transactions.html'));
});

app.get('/add-transaction', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'add-transaction.html'));
});

app.get('/profile', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'profile.html'));
});

app.get('/settings', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'settings.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Finance Tracker running on http://localhost:${PORT}`);
  console.log('Demo credentials: user@example.com / password');
});