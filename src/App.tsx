import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import './App.css'

type View = 'overview' | 'transactions' | 'invoices' | 'reports'
type TransactionType = 'income' | 'expense'

type Transaction = {
  id: number
  description: string
  category: string
  date: string
  type: TransactionType
  amount: number
}

type IconName =
  | 'overview'
  | 'transactions'
  | 'invoices'
  | 'reports'
  | 'plus'
  | 'search'
  | 'arrow'
  | 'wallet'
  | 'income'
  | 'expense'
  | 'profit'
  | 'download'
  | 'menu'
  | 'close'

const defaultTransactions: Transaction[] = [
  { id: 1, description: 'Website design project', category: 'Client payment', date: '2026-12-24', type: 'income', amount: 3200 },
  { id: 2, description: 'Office rent', category: 'Rent', date: '2026-12-22', type: 'expense', amount: 1450 },
  { id: 3, description: 'Brand strategy retainer', category: 'Client payment', date: '2026-12-20', type: 'income', amount: 2100 },
  { id: 4, description: 'Cloud software', category: 'Software', date: '2026-12-18', type: 'expense', amount: 280 },
  { id: 5, description: 'Product consultation', category: 'Consulting', date: '2026-12-15', type: 'income', amount: 1750 },
  { id: 6, description: 'Marketing campaign', category: 'Marketing', date: '2026-12-12', type: 'expense', amount: 890 },
]

const invoices = [
  { id: 'INV-1048', client: 'Northstar Studio', date: 'Dec 24, 2026', amount: 3200, status: 'Paid' },
  { id: 'INV-1047', client: 'Cedar & Co.', date: 'Dec 21, 2026', amount: 1850, status: 'Pending' },
  { id: 'INV-1046', client: 'Atlas Works', date: 'Dec 18, 2026', amount: 940, status: 'Overdue' },
  { id: 'INV-1045', client: 'Acme Labs', date: 'Dec 12, 2026', amount: 2700, status: 'Paid' },
]

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
    transactions: <><path d="M7 7h12l-3-3" /><path d="M17 17H5l3 3" /><path d="M19 7l-2 2" /><path d="M5 17l2-2" /></>,
    invoices: <><path d="M6 3h9l3 3v15H6z" /><path d="M15 3v4h4" /><path d="M9 12h6M9 16h6" /></>,
    reports: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    wallet: <><path d="M3 7h15a3 3 0 0 1 3 3v7H3z" /><path d="M3 7V5a2 2 0 0 1 2-2h12v4" /><path d="M17 13h4" /></>,
    income: <><path d="M12 19V5M7 10l5-5 5 5" /></>,
    expense: <><path d="M12 5v14M7 14l5 5 5-5" /></>,
    profit: <><path d="M4 17l5-5 4 4 7-8" /><path d="M15 8h5v5" /></>,
    download: <><path d="M12 3v12M7 10l5 5 5-5" /><path d="M5 21h14" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value)
}

function loadTransactions() {
  try {
    const saved = window.localStorage.getItem('ledgerly-transactions')
    if (!saved) return defaultTransactions
    const parsed = JSON.parse(saved) as Transaction[]
    return Array.isArray(parsed) ? parsed : defaultTransactions
  } catch (error) {
    console.error('Could not read saved Ledgerly transactions.', error)
    return defaultTransactions
  }
}

function App() {
  const [view, setView] = useState<View>('overview')
  const [transactions, setTransactions] = useState<Transaction[]>(loadTransactions)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<'all' | TransactionType>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    try {
      window.localStorage.setItem('ledgerly-transactions', JSON.stringify(transactions))
    } catch (error) {
      console.error('Could not save Ledgerly transactions.', error)
    }
  }, [transactions])

  const totals = useMemo(() => {
    const income = transactions.filter((item) => item.type === 'income').reduce((sum, item) => sum + item.amount, 0)
    const expenses = transactions.filter((item) => item.type === 'expense').reduce((sum, item) => sum + item.amount, 0)
    return { income, expenses, profit: income - expenses, balance: income - expenses }
  }, [transactions])

  const filteredTransactions = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return transactions.filter((item) => {
      const matchesFilter = filter === 'all' || item.type === filter
      const matchesQuery = !normalized || item.description.toLowerCase().includes(normalized) || item.category.toLowerCase().includes(normalized)
      return matchesFilter && matchesQuery
    })
  }, [filter, query, transactions])

  const chartData = useMemo(() => {
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return months.map((month, index) => {
      const income = index === 5 ? totals.income : 4200 + index * 720
      const expense = index === 5 ? totals.expenses : 2100 + index * 260
      return { month, income, expense }
    })
  }, [totals])

  const chartMax = Math.max(...chartData.flatMap((item) => [item.income, item.expense]), 1)

  function changeView(nextView: View) {
    setView(nextView)
    setMobileNavOpen(false)
  }

  function addTransaction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const amount = Number(form.get('amount'))
    const description = String(form.get('description')).trim()
    if (!description || !Number.isFinite(amount) || amount <= 0) return

    setTransactions((current) => [{
      id: Date.now(),
      description,
      category: String(form.get('category')),
      date: String(form.get('date')),
      type: form.get('type') === 'income' ? 'income' : 'expense',
      amount,
    }, ...current])
    setModalOpen(false)
  }

  function exportTransactions() {
    const header = 'Date,Description,Category,Type,Amount\n'
    const rows = transactions.map((item) => [item.date, item.description, item.category, item.type, item.amount]
      .map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([header + rows], { type: 'text/csv' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'ledgerly-transactions.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const navItems: { id: View; label: string; icon: IconName }[] = [
    { id: 'overview', label: 'Overview', icon: 'overview' },
    { id: 'transactions', label: 'Transactions', icon: 'transactions' },
    { id: 'invoices', label: 'Invoices', icon: 'invoices' },
    { id: 'reports', label: 'Reports', icon: 'reports' },
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">L</div>
          <span>Ledgerly</span>
          <button className="icon-button close-menu" onClick={() => setMobileNavOpen(false)} aria-label="Close menu"><Icon name="close" /></button>
        </div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => (
            <button key={item.id} className={view === item.id ? 'nav-item active' : 'nav-item'} onClick={() => changeView(item.id)}>
              <Icon name={item.icon} /><span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="mini-avatar">SA</div>
          <div><strong>Sajjad Ahmed</strong><span>Administrator</span></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setMobileNavOpen(true)} aria-label="Open menu"><Icon name="menu" /></button>
          <div className="search-box">
            <Icon name="search" size={18} />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search transactions..." aria-label="Search transactions" />
          </div>
          <button className="primary-button" onClick={() => setModalOpen(true)}><Icon name="plus" size={18} /> New transaction</button>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">FINANCIAL COMMAND CENTER</p>
              <h1>{view === 'overview' ? 'Good morning, Sajjad' : navItems.find((item) => item.id === view)?.label}</h1>
              <p>{view === 'overview' ? 'Here is what is happening with your business today.' : 'Manage and review your financial information.'}</p>
            </div>
            {view !== 'overview' && <button className="secondary-button" onClick={exportTransactions}><Icon name="download" size={18} /> Export CSV</button>}
          </div>

          {view === 'overview' && (
            <>
              <section className="metric-grid">
                <MetricCard label="Cash balance" value={formatMoney(totals.balance)} detail="+12.5% this month" icon="wallet" tone="violet" />
                <MetricCard label="Total income" value={formatMoney(totals.income)} detail="Across all accounts" icon="income" tone="green" />
                <MetricCard label="Total expenses" value={formatMoney(totals.expenses)} detail="18% below forecast" icon="expense" tone="orange" />
                <MetricCard label="Net profit" value={formatMoney(totals.profit)} detail="Healthy margin" icon="profit" tone="blue" />
              </section>

              <section className="dashboard-grid">
                <div className="card chart-card">
                  <div className="card-heading"><div><h2>Cash flow</h2><p>Income and expenses over six months</p></div><span className="status-pill">This year</span></div>
                  <div className="legend"><span><i className="income-dot" />Income</span><span><i className="expense-dot" />Expenses</span></div>
                  <div className="bar-chart">
                    {chartData.map((item) => (
                      <div className="bar-column" key={item.month}>
                        <div className="bars">
                          <i style={{ height: `${(item.income / chartMax) * 100}%` }} className="income-bar" />
                          <i style={{ height: `${(item.expense / chartMax) * 100}%` }} className="expense-bar" />
                        </div>
                        <span>{item.month}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card summary-card">
                  <div className="card-heading"><div><h2>Profit snapshot</h2><p>How your business is performing</p></div></div>
                  <div className="profit-ring">
                    <div><strong>{totals.income ? Math.round((totals.profit / totals.income) * 100) : 0}%</strong><span>profit margin</span></div>
                  </div>
                  <div className="summary-row"><span>Revenue</span><strong>{formatMoney(totals.income)}</strong></div>
                  <div className="summary-row"><span>Operating costs</span><strong>{formatMoney(totals.expenses)}</strong></div>
                  <div className="summary-row total"><span>Net profit</span><strong>{formatMoney(totals.profit)}</strong></div>
                </div>
              </section>

              <TransactionsTable transactions={transactions.slice(0, 5)} onViewAll={() => changeView('transactions')} />
            </>
          )}

          {view === 'transactions' && (
            <div className="card table-card">
              <div className="table-toolbar">
                <div><h2>All transactions</h2><p>{filteredTransactions.length} entries found</p></div>
                <div className="segmented">
                  {(['all', 'income', 'expense'] as const).map((type) => <button key={type} className={filter === type ? 'selected' : ''} onClick={() => setFilter(type)}>{type === 'all' ? 'All' : type === 'income' ? 'Income' : 'Expense'}</button>)}
                </div>
              </div>
              <TransactionsTable transactions={filteredTransactions} compact />
            </div>
          )}

          {view === 'invoices' && (
            <div className="card table-card">
              <div className="table-toolbar"><div><h2>Invoices</h2><p>Track payments and outstanding balances</p></div><button className="primary-button" onClick={() => setModalOpen(true)}><Icon name="plus" size={18} /> Create invoice</button></div>
              <div className="invoice-list">
                {invoices.map((invoice) => (
                  <div className="invoice-row" key={invoice.id}>
                    <div className="invoice-icon"><Icon name="invoices" /></div>
                    <div className="invoice-client"><strong>{invoice.client}</strong><span>{invoice.id} · {invoice.date}</span></div>
                    <span className={`invoice-status ${invoice.status.toLowerCase()}`}>{invoice.status}</span>
                    <strong>{formatMoney(invoice.amount)}</strong>
                    <button className="icon-button" aria-label={`Open ${invoice.id}`}><Icon name="arrow" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === 'reports' && (
            <div className="reports-grid">
              <div className="card report-card"><div className="report-icon violet"><Icon name="profit" /></div><h2>Profit & loss</h2><p>Revenue, costs and net profit in one clear report.</p><button onClick={exportTransactions}>Download report <Icon name="arrow" size={16} /></button></div>
              <div className="card report-card"><div className="report-icon green"><Icon name="income" /></div><h2>Income statement</h2><p>See how income is earned across categories.</p><button onClick={exportTransactions}>Download report <Icon name="arrow" size={16} /></button></div>
              <div className="card report-card"><div className="report-icon orange"><Icon name="expense" /></div><h2>Expense analysis</h2><p>Understand where your business spending goes.</p><button onClick={exportTransactions}>Download report <Icon name="arrow" size={16} /></button></div>
            </div>
          )}
        </div>
      </main>

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setModalOpen(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-heading"><div><h2 id="modal-title">New transaction</h2><p>Add income or expense to your ledger.</p></div><button className="icon-button" onClick={() => setModalOpen(false)} aria-label="Close"><Icon name="close" /></button></div>
            <form onSubmit={addTransaction}>
              <label>Description<input name="description" required placeholder="e.g. Client payment" /></label>
              <div className="form-grid">
                <label>Amount<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" /></label>
                <label>Date<input name="date" type="date" required defaultValue="2026-12-25" /></label>
              </div>
              <div className="form-grid">
                <label>Type<select name="type" defaultValue="income"><option value="income">Income</option><option value="expense">Expense</option></select></label>
                <label>Category<select name="category" defaultValue="Client payment"><option>Client payment</option><option>Consulting</option><option>Rent</option><option>Software</option><option>Marketing</option><option>Other</option></select></label>
              </div>
              <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancel</button><button type="submit" className="primary-button">Add transaction</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function MetricCard({ label, value, detail, icon, tone }: { label: string; value: string; detail: string; icon: IconName; tone: string }) {
  return (
    <div className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon name={icon} /></div>
      <div className="metric-label">{label}</div>
      <strong>{value}</strong>
      <span>{detail}</span>
    </div>
  )
}

function TransactionsTable({ transactions, onViewAll, compact = false }: { transactions: Transaction[]; onViewAll?: () => void; compact?: boolean }) {
  return (
    <div className={compact ? 'transaction-table compact' : 'card transaction-table'}>
      {!compact && <div className="card-heading"><div><h2>Recent transactions</h2><p>Your latest financial activity</p></div><button className="text-button" onClick={onViewAll}>View all <Icon name="arrow" size={16} /></button></div>}
      <div className="table-scroll">
        <table>
          <thead><tr><th>Description</th><th>Category</th><th>Date</th><th>Type</th><th>Amount</th></tr></thead>
          <tbody>
            {transactions.map((item) => (
              <tr key={item.id}>
                <td><div className="transaction-name"><span className={item.type === 'income' ? 'type-icon income' : 'type-icon expense'}><Icon name={item.type === 'income' ? 'income' : 'expense'} size={16} /></span><strong>{item.description}</strong></div></td>
                <td>{item.category}</td>
                <td>{new Date(`${item.date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                <td><span className={`transaction-type ${item.type}`}>{item.type}</span></td>
                <td className={item.type === 'income' ? 'amount income' : 'amount expense'}>{item.type === 'income' ? '+' : '-'}{formatMoney(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {transactions.length === 0 && <div className="empty-state">No transactions match your search.</div>}
      </div>
    </div>
  )
}

export default App
