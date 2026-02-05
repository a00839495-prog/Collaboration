import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts'
import { Plus, Trash2, TrendingUp, TrendingDown, Wallet, DollarSign } from 'lucide-react'

const CATEGORIES = {
  income: ['Salario', 'Freelance', 'Inversiones', 'Otros'],
  expense: ['Comida', 'Transporte', 'Vivienda', 'Entretenimiento', 'Salud', 'Educación', 'Compras', 'Otros']
}

const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe', '#43e97b', '#fa709a']

function App() {
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('transactions')
    return saved ? JSON.parse(saved) : []
  })
  
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    type: 'expense',
    category: '',
    date: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions))
  }, [transactions])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.description || !formData.amount || !formData.category) return

    const newTransaction = {
      id: Date.now(),
      ...formData,
      amount: parseFloat(formData.amount)
    }

    setTransactions([...transactions, newTransaction])
    setFormData({
      description: '',
      amount: '',
      type: 'expense',
      category: '',
      date: new Date().toISOString().split('T')[0]
    })
  }

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id))
  }

  const summary = transactions.reduce((acc, t) => {
    if (t.type === 'income') {
      acc.income += t.amount
    } else {
      acc.expense += t.amount
    }
    acc.balance = acc.income - acc.expense
    return acc
  }, { income: 0, expense: 0, balance: 0 })

  const getExpenseByCategory = () => {
    const expenses = transactions.filter(t => t.type === 'expense')
    const categoryTotals = {}
    
    expenses.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount
    })

    return Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value
    }))
  }

  const getMonthlyData = () => {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    const currentYear = new Date().getFullYear()
    
    const monthlyData = months.map((month, index) => {
      const monthTransactions = transactions.filter(t => {
        const date = new Date(t.date)
        return date.getFullYear() === currentYear && date.getMonth() === index
      })

      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0)
      
      const expense = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0)

      return { month, income, expense, balance: income - expense }
    })

    return monthlyData
  }

  const getIncomeByCategory = () => {
    const incomes = transactions.filter(t => t.type === 'income')
    const categoryTotals = {}
    
    incomes.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount
    })

    return Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value
    }))
  }

  return (
    <div>
      <div className="card">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Wallet size={36} />
          Gestor de Presupuesto
        </h1>
      </div>

      <div className="summary">
        <div className="summary-card">
          <h3><TrendingUp size={20} style={{ display: 'inline', marginRight: '8px' }} />Ingresos</h3>
          <p className="income">${summary.income.toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <h3><TrendingDown size={20} style={{ display: 'inline', marginRight: '8px' }} />Gastos</h3>
          <p className="expense">${summary.expense.toFixed(2)}</p>
        </div>
        <div className="summary-card">
          <h3><DollarSign size={20} style={{ display: 'inline', marginRight: '8px' }} />Balance</h3>
          <p className="balance">${summary.balance.toFixed(2)}</p>
        </div>
      </div>

      <div className="charts-container">
        <div className="card">
          <h2>Gastos por Categoría</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={getExpenseByCategory()}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {getExpenseByCategory().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Ingresos por Categoría</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={getIncomeByCategory()}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {getIncomeByCategory().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h2>Flujo Mensual</h2>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={getMonthlyData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
              <Legend />
              <Bar dataKey="income" fill="#10b981" name="Ingresos" />
              <Bar dataKey="expense" fill="#ef4444" name="Gastos" />
              <Bar dataKey="balance" fill="#3b82f6" name="Balance" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h2>Tendencia de Balance</h2>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={getMonthlyData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
              <Legend />
              <Line type="monotone" dataKey="balance" stroke="#667eea" strokeWidth={3} name="Balance" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Plus size={24} />
          Agregar Transacción
        </h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Descripción"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <input
            type="number"
            placeholder="Monto"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            step="0.01"
          />
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value, category: '' })}
          >
            <option value="income">Ingreso</option>
            <option value="expense">Gasto</option>
          </select>
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          >
            <option value="">Seleccionar categoría</option>
            {CATEGORIES[formData.type].map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          />
          <button type="submit">Agregar Transacción</button>
        </form>
      </div>

      <div className="card">
        <h2>Transacciones</h2>
        <div className="transactions">
          {transactions.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#6b7280', padding: '20px' }}>
              No hay transacciones aún. ¡Agrega la primera!
            </p>
          ) : (
            transactions
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .map(t => (
                <div key={t.id} className="transaction-item">
                  <div className="transaction-info">
                    <div className="transaction-description">{t.description}</div>
                    <div className="transaction-category">{t.category} • {new Date(t.date).toLocaleDateString('es-ES')}</div>
                  </div>
                  <div className={`transaction-amount ${t.type === 'income' ? 'transaction-income' : 'transaction-expense'}`}>
                    {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                  </div>
                  <button className="delete-btn" onClick={() => deleteTransaction(t.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
          )}
        </div>
      </div>
    </div>
  )
}

export default App
