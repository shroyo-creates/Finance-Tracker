# Finance Tracker - Complete Web Application

A full-featured Finance Tracker application built with Express.js, Node.js, and Vanilla JavaScript. Track your income, expenses, and manage your finances with an intuitive dashboard and interactive charts.

## 🚀 Features

### User Management
- User authentication (login/signup)
- Session-based authentication
- Profile management
- Password change functionality

### Dashboard
- Financial overview cards (Balance, Income, Expenses, Savings)
- Interactive charts (Income vs Expenses, Category breakdown)
- Recent transactions list
- Real-time data updates

### Transactions
- Add new transactions (income/expense)
- View all transactions with advanced filtering
- Edit/delete transactions
- Export to CSV
- Pagination support
- Search and filter by category, type, date range

### Profile & Settings
- Personal information management
- Security settings
- Preferences (theme, currency, date format)
- Category management
- Budget settings
- Data export/import

## 📁 Project Structure

```
finance-tracker/
├── server.js                 # Express server with all API endpoints
├── package.json             # Dependencies
├── public/
│   ├── index.html           # Redirect to login
│   ├── login.html           # Login page
│   ├── signup.html          # Registration page
│   ├── dashboard.html       # Main dashboard
│   ├── transactions.html    # All transactions page
│   ├── add-transaction.html # Add new transaction
│   ├── profile.html         # User profile page
│   ├── settings.html        # Settings page
│   ├── css/
│   │   └── styles.css       # Complete styling
│   └── js/
│       ├── common.js        # Shared utilities
│       ├── auth.js          # Authentication logic
│       ├── dashboard.js     # Dashboard functionality
│       ├── transactions.js  # Transactions page logic
│       ├── add-transaction.js # Add transaction logic
│       ├── profile.js       # Profile page logic
│       └── settings.js      # Settings page logic
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Start the Server

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

### Step 3: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## 👤 Demo Credentials

For testing purposes, use these credentials:
- **Email:** user@example.com
- **Password:** password

## 📊 API Endpoints

### Authentication
- `POST /api/signup` - Register new user
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/check-auth` - Check authentication status

### Dashboard
- `GET /api/dashboard` - Get dashboard data (overview, charts, recent transactions)

### Transactions
- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Add new transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update profile
- `POST /api/change-password` - Change password

## 🎨 Design System

### Color Palette
- Primary: #00d09c (Green)
- Background Dark: #0a0e27
- Background Card: #151932
- Income: #00d09c
- Expense: #ff6b6b
- Warning: #ffd93d

### Typography
- Font Family: Poppins

### Components
- Glass-morphism cards
- Consistent navigation
- Responsive design
- Mobile-first approach

## 💾 Data Storage

The application uses **in-memory storage** (JavaScript arrays) to store:
- User accounts
- Transactions
- Preferences
- Categories

**Note:** Data will be reset when the server restarts. For production, integrate a real database (MongoDB, PostgreSQL, etc.).

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop (1920px+)
- Laptop (1200px+)
- Tablet (768px+)
- Mobile (320px+)

## 🔒 Security Features

- Session-based authentication
- Password validation
- Protected API routes
- CSRF protection (session-based)

## 🚀 Features in Detail

### Dashboard
- View total balance, monthly income, and expenses
- Track progress toward savings goals
- Interactive line chart showing income vs expenses over time
- Doughnut chart for expense categories
- Recent transactions with quick view

### Transactions Management
- Filter by search term, category, type, and date range
- Paginated table view (10 items per page)
- Edit transactions inline
- Bulk actions (select multiple)
- Export to CSV
- Quick stats cards

### Add Transaction
- Toggle between income and expense
- Comprehensive form with all details
- Quick add buttons for common expenses
- Real-time sidebar with monthly overview
- Recent transactions preview

### Profile Management
- View and edit personal information
- Change password securely
- Two-factor authentication toggle
- Email notification preferences
- Data export capability

### Settings
- Tabbed interface with sidebar navigation
- Theme selection (dark/light/auto)
- Currency and date format preferences
- Category management (add/edit/delete)
- Budget settings
- Import/Export data
- Backup options

## 🔧 Customization

### Adding New Categories
1. Go to Settings > Categories
2. Click "Add Category"
3. Enter category name
4. Save

### Changing Theme
1. Go to Settings > General
2. Select theme (Dark/Light/Auto)
3. Click "Save Changes"

### Exporting Data
1. Go to Transactions or Settings
2. Click "Export CSV"
3. Save the downloaded file

## 📝 Sample Data

The application comes with sample data for the demo user:
- 7 sample transactions
- Multiple categories
- Income and expense records
- Realistic amounts and dates

## 🐛 Troubleshooting

### Port Already in Use
If port 3000 is already in use, modify `server.js`:
```javascript
const PORT = process.env.PORT || 3001; // Change to different port
```

### Dependencies Not Installing
```bash
rm -rf node_modules package-lock.json
npm install
```

### Session Issues
Clear browser cookies and restart the server.


## 📄 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Feel free to fork, modify, and use this project for your own needs.

## 📧 Support

For issues or questions, please create an issue in the repository.

---

**Built with ❤️ using Express.js, Node.js, Vanilla JavaScript, HTML, and CSS**

## 🎯 Quick Start Guide

1. **Clone or download the project**
2. **Install dependencies:** `npm install`
3. **Start the server:** `npm start`
4. **Open browser:** `http://localhost:3000`
5. **Login with demo credentials:** user@example.com / password
6. **Start tracking your finances!**

## 📸 Screenshots

### Dashboard
Beautiful overview of your finances with interactive charts and recent transactions.

### Transactions
Comprehensive transaction management with advanced filtering and export capabilities.

### Add Transaction
Quick and easy transaction entry with smart categorization.

### Profile & Settings
Manage your account, preferences, and application settings.

## 🔑 Key Technologies

- **Backend:** Express.js, Node.js
- **Frontend:** Vanilla JavaScript
- **Styling:** Custom CSS with modern design
- **Charts:** Chart.js
- **Icons:** Font Awesome
- **Fonts:** Google Fonts (Poppins)


---

Happy tracking! 💰📊

