import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import './App.css'

type View = 'overview' | 'purchase-orders' | 'invoices' | 'bills' | 'contacts' | 'products' | 'reports' | 'settings'
type ModalKind = 'purchase-order' | 'invoice' | 'bill' | 'contact' | 'product' | null
type DocumentStatus = 'Draft' | 'Awaiting approval' | 'Ordered' | 'Received' | 'Sent' | 'Paid' | 'Overdue'

type Company = {
  name: string
  email: string
  currency: string
  tax: string
  country: string
}

type DocumentRecord = {
  id: number
  number: string
  partner: string
  date: string
  dueDate: string
  amount: number
  status: DocumentStatus
}

type Contact = {
  id: number
  name: string
  email: string
  type: 'Customer' | 'Vendor'
  balance: number
}

type Product = {
  id: number
  name: string
  sku: string
  price: number
  type: 'Service' | 'Goods'
}

type SavedState = {
  company: Company | null
  purchaseOrders: DocumentRecord[]
  invoices: DocumentRecord[]
  bills: DocumentRecord[]
  contacts: Contact[]
  products: Product[]
}

type IconName =
  | 'overview'
  | 'purchase'
  | 'invoice'
  | 'bill'
  | 'contacts'
  | 'products'
  | 'reports'
  | 'settings'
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
  | 'building'
  | 'check'

const initialState: SavedState = {
  company: null,
  purchaseOrders: [
    { id: 1, number: 'PO-2026-0048', partner: 'Vertex Supplies', date: '2026-12-22', dueDate: '2027-01-10', amount: 4850, status: 'Ordered' },
    { id: 2, number: 'PO-2026-0047', partner: 'Northline Equipment', date: '2026-12-18', dueDate: '2027-01-05', amount: 2280, status: 'Received' },
    { id: 3, number: 'PO-2026-0046', partner: 'CloudHost Pro', date: '2026-12-12', dueDate: '2026-12-30', amount: 940, status: 'Awaiting approval' },
  ],
  invoices: [
    { id: 1, number: 'INV-2026-1048', partner: 'Northstar Studio', date: '2026-12-24', dueDate: '2027-01-08', amount: 3200, status: 'Paid' },
    { id: 2, number: 'INV-2026-1047', partner: 'Cedar & Co.', date: '2026-12-21', dueDate: '2027-01-05', amount: 1850, status: 'Sent' },
    { id: 3, number: 'INV-2026-1046', partner: 'Atlas Works', date: '2026-12-18', dueDate: '2026-12-28', amount: 940, status: 'Overdue' },
  ],
  bills: [
    { id: 1, number: 'BILL-2026-208', partner: 'Metro Properties', date: '2026-12-22', dueDate: '2027-01-10', amount: 1450, status: 'Paid' },
    { id: 2, number: 'BILL-2026-207', partner: 'FastWave Telecom', date: '2026-12-19', dueDate: '2027-01-03', amount: 420, status: 'Sent' },
    { id: 3, number: 'BILL-2026-206', partner: 'PixelCloud Software', date: '2026-12-15', dueDate: '2026-12-29', amount: 280, status: 'Overdue' },
  ],
  contacts: [
    { id: 1, name: 'Northstar Studio', email: 'accounts@northstar.example', type: 'Customer', balance: 0 },
    { id: 2, name: 'Cedar & Co.', email: 'billing@cedar.example', type: 'Customer', balance: 1850 },
    { id: 3, name: 'Vertex Supplies', email: 'sales@vertex.example', type: 'Vendor', balance: 4850 },
    { id: 4, name: 'Metro Properties', email: 'office@metro.example', type: 'Vendor', balance: 0 },
  ],
  products: [
    { id: 1, name: 'Business Consulting', sku: 'CONSULT-01', price: 150, type: 'Service' },
    { id: 2, name: 'Brand Strategy Package', sku: 'BRAND-01', price: 2400, type: 'Service' },
    { id: 3, name: 'Office Equipment', sku: 'OFFICE-01', price: 680, type: 'Goods' },
  ],
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
    purchase: <><path d="M3 4h2l2 10h10l2-7H6" /><circle cx="9" cy="19" r="1" /><circle cx="17" cy="19" r="1" /></>,
    invoice: <><path d="M6 3h9l3 3v15H6z" /><path d="M15 3v4h4M9 12h6M9 16h3" /></>,
    bill: <><path d="M5 3h14v18H5zM8 7h8M8 11h8M8 15h5" /></>,
    contacts: <><circle cx="9" cy="8" r="4" /><path d="M2 21v-2a7 7 0 0 1 14 0v2M17 11a4 4 0 0 1 0 7M20 21v-2a6 6 0 0 0-2-4" /></>,
    products: <><path d="M4 7l8-4 8 4-8 4zM4 7v10l8 4 8-4V7M12 11v10" /></>,
    reports: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1a8 8 0 0 0-1.7-1L14.5 3h-5L9 6.1a8 8 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.5a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.4-1a8 8 0 0 0 1.7 1l.5 3.1h5l.4-3.1a8 8 0 0 0 1.7-1l2.4 1 2-3.4-2-1.5a7 7 0 0 0 .1-1z" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    wallet: <><path d="M3 7h15a3 3 0 0 1 3 3v7H3z" /><path d="M3 7V5a2 2 0 0 1 2-2h12v4M17 13h4" /></>,
    income: <><path d="M12 19V5M7 10l5-5 5 5" /></>,
    expense: <><path d="M12 5v14M7 14l5 5 5-5" /></>,
    profit: <><path d="M4 17l5-5 4 4 7-8M15 8h5v5" /></>,
    download: <><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    building: <><path d="M4 21V8l8-5 8 5v13M9 21v-5h6v5M8 10h1M15 10h1M8 13h1M15 13h1" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
  }

  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function formatMoney(value: number, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value)
}

function formatDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function loadState(): SavedState {
  try {
    const saved = window.localStorage.getItem('ledgerly-workspace')
    if (!saved) return initialState
    const parsed = JSON.parse(saved) as Partial<SavedState>
    return { ...initialState, ...parsed }
  } catch (error) {
    console.error('Could not read Ledgerly workspace.', error)
    return initialState
  }
}

function App() {
  const [state, setState] = useState<SavedState>(loadState)
  const [view, setView] = useState<View>('overview')
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState<ModalKind>(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [companySetupOpen, setCompanySetupOpen] = useState(false)

  useEffect(() => {
    try {
      window.localStorage.setItem('ledgerly-workspace', JSON.stringify(state))
    } catch (error) {
      console.error('Could not save Ledgerly workspace.', error)
    }
  }, [state])

  const currency = state.company?.currency ?? 'USD'
  const invoiceTotal = useMemo(() => state.invoices.reduce((sum, item) => sum + item.amount, 0), [state.invoices])
  const billTotal = useMemo(() => state.bills.reduce((sum, item) => sum + item.amount, 0), [state.bills])
  const purchaseTotal = useMemo(() => state.purchaseOrders.reduce((sum, item) => sum + item.amount, 0), [state.purchaseOrders])
  const receivable = useMemo(() => state.invoices.filter((item) => item.status !== 'Paid').reduce((sum, item) => sum + item.amount, 0), [state.invoices])
  const payable = useMemo(() => state.bills.filter((item) => item.status !== 'Paid').reduce((sum, item) => sum + item.amount, 0), [state.bills])

  function changeView(nextView: View) {
    setView(nextView)
    setMobileNavOpen(false)
  }

  function createCompany(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const company: Company = {
      name: String(form.get('companyName')).trim(),
      email: String(form.get('email')).trim(),
      currency: String(form.get('currency')),
      tax: String(form.get('tax')).trim(),
      country: String(form.get('country')).trim(),
    }
    if (!company.name || !company.email) return
    setState((current) => ({ ...current, company }))
    setCompanySetupOpen(false)
  }

  function createRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const partner = String(form.get('partner')).trim()
    const amount = Number(form.get('amount'))
    if (!partner || !Number.isFinite(amount) || amount <= 0) return

    if (modal === 'contact') {
      setState((current) => ({ ...current, contacts: [{ id: Date.now(), name: partner, email: String(form.get('email')).trim(), type: form.get('contactType') === 'Vendor' ? 'Vendor' : 'Customer', balance: 0 }, ...current.contacts] }))
    } else if (modal === 'product') {
      setState((current) => ({ ...current, products: [{ id: Date.now(), name: partner, sku: String(form.get('sku')).trim(), price: amount, type: form.get('productType') === 'Goods' ? 'Goods' : 'Service' }, ...current.products] }))
    } else {
      const record: DocumentRecord = {
        id: Date.now(),
        number: String(form.get('number')).trim(),
        partner,
        date: String(form.get('date')),
        dueDate: String(form.get('dueDate')),
        amount,
        status: modal === 'purchase-order' ? 'Draft' : 'Sent',
      }
      const key = modal === 'purchase-order' ? 'purchaseOrders' : modal === 'invoice' ? 'invoices' : 'bills'
      setState((current) => ({ ...current, [key]: [record, ...current[key]] }))
    }
    setModal(null)
  }

  function exportCsv() {
    const rows = [
      ['Type', 'Number', 'Partner', 'Date', 'Due date', 'Status', 'Amount'],
      ...state.purchaseOrders.map((item) => ['Purchase order', item.number, item.partner, item.date, item.dueDate, item.status, item.amount]),
      ...state.invoices.map((item) => ['Invoice', item.number, item.partner, item.date, item.dueDate, item.status, item.amount]),
      ...state.bills.map((item) => ['Bill', item.number, item.partner, item.date, item.dueDate, item.status, item.amount]),
    ]
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'ledgerly-accounting-export.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  if (!state.company) {
    return <CompanyOnboarding onCreate={createCompany} />
  }

  const navItems: { id: View; label: string; icon: IconName }[] = [
    { id: 'overview', label: 'Overview', icon: 'overview' },
    { id: 'purchase-orders', label: 'Purchase orders', icon: 'purchase' },
    { id: 'invoices', label: 'Customer invoices', icon: 'invoice' },
    { id: 'bills', label: 'Vendor bills', icon: 'bill' },
    { id: 'contacts', label: 'Contacts', icon: 'contacts' },
    { id: 'products', label: 'Products & services', icon: 'products' },
    { id: 'reports', label: 'Reports', icon: 'reports' },
    { id: 'settings', label: 'Company settings', icon: 'settings' },
  ]

  const filteredDocuments = (records: DocumentRecord[]) => records.filter((item) =>
    `${item.number} ${item.partner} ${item.status}`.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark">L</div><span>Ledgerly</span><button className="icon-button close-menu" onClick={() => setMobileNavOpen(false)} aria-label="Close menu"><Icon name="close" /></button></div>
        <div className="company-chip"><div className="company-avatar">{state.company.name.slice(0, 2).toUpperCase()}</div><div><strong>{state.company.name}</strong><span>{state.company.country || 'Company account'}</span></div></div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => <button key={item.id} className={view === item.id ? 'nav-item active' : 'nav-item'} onClick={() => changeView(item.id)}><Icon name={item.icon} /><span>{item.label}</span></button>)}
        </nav>
        <div className="sidebar-footer"><div className="mini-avatar">SA</div><div><strong>Sajjad Ahmed</strong><span>Administrator</span></div></div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button menu-button" onClick={() => setMobileNavOpen(true)} aria-label="Open menu"><Icon name="menu" /></button>
          <div className="search-box"><Icon name="search" size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search records..." aria-label="Search records" /></div>
          <button className="primary-button" onClick={() => setModal('invoice')}><Icon name="plus" size={18} /> New invoice</button>
        </header>

        <div className="content">
          <div className="page-heading">
            <div><p className="eyebrow">{state.company.name.toUpperCase()}</p><h1>{view === 'overview' ? `Good morning, Sajjad` : navItems.find((item) => item.id === view)?.label}</h1><p>{view === 'overview' ? 'Here is your company financial position today.' : 'Create, review and manage your accounting records.'}</p></div>
            {view !== 'overview' && view !== 'settings' && <button className="secondary-button" onClick={exportCsv}><Icon name="download" size={18} /> Export</button>}
          </div>

          {view === 'overview' && (
            <>
              <section className="metric-grid">
                <MetricCard label="Accounts receivable" value={formatMoney(receivable, currency)} detail={`${state.invoices.filter((item) => item.status !== 'Paid').length} open invoices`} icon="income" tone="green" />
                <MetricCard label="Accounts payable" value={formatMoney(payable, currency)} detail={`${state.bills.filter((item) => item.status !== 'Paid').length} open bills`} icon="expense" tone="orange" />
                <MetricCard label="Purchase commitments" value={formatMoney(purchaseTotal, currency)} detail={`${state.purchaseOrders.length} purchase orders`} icon="purchase" tone="violet" />
                <MetricCard label="Net position" value={formatMoney(invoiceTotal - billTotal, currency)} detail="Invoices less vendor bills" icon="profit" tone="blue" />
              </section>

              <section className="dashboard-grid">
                <div className="card">
                  <div className="card-heading"><div><h2>Cash flow</h2><p>Customer invoices compared with vendor bills</p></div><span className="status-pill">Current totals</span></div>
                  <div className="cash-flow">
                    <div className="flow-line"><span>Customer invoices</span><strong>{formatMoney(invoiceTotal, currency)}</strong><i style={{ width: `${Math.min(100, invoiceTotal / Math.max(invoiceTotal, billTotal, 1) * 100)}%` }} /></div>
                    <div className="flow-line expense"><span>Vendor bills</span><strong>{formatMoney(billTotal, currency)}</strong><i style={{ width: `${Math.min(100, billTotal / Math.max(invoiceTotal, billTotal, 1) * 100)}%` }} /></div>
                    <div className="flow-line purchase"><span>Purchase orders</span><strong>{formatMoney(purchaseTotal, currency)}</strong><i style={{ width: `${Math.min(100, purchaseTotal / Math.max(invoiceTotal, billTotal, purchaseTotal, 1) * 100)}%` }} /></div>
                  </div>
                </div>
                <div className="card action-card">
                  <div className="card-heading"><div><h2>Quick create</h2><p>Start an accounting record</p></div></div>
                  <button onClick={() => setModal('purchase-order')}><span className="quick-icon violet"><Icon name="purchase" /></span><span><strong>Purchase order</strong><small>Order from a vendor</small></span><Icon name="arrow" size={17} /></button>
                  <button onClick={() => setModal('invoice')}><span className="quick-icon green"><Icon name="invoice" /></span><span><strong>Customer invoice</strong><small>Bill a customer</small></span><Icon name="arrow" size={17} /></button>
                  <button onClick={() => setModal('bill')}><span className="quick-icon orange"><Icon name="bill" /></span><span><strong>Vendor bill</strong><small>Record supplier cost</small></span><Icon name="arrow" size={17} /></button>
                </div>
              </section>

              <section className="dashboard-grid lower">
                <DocumentTable title="Recent customer invoices" records={state.invoices.slice(0, 4)} currency={currency} onViewAll={() => changeView('invoices')} />
                <DocumentTable title="Recent vendor bills" records={state.bills.slice(0, 4)} currency={currency} onViewAll={() => changeView('bills')} />
              </section>
            </>
          )}

          {view === 'purchase-orders' && <DocumentPage title="Purchase orders" subtitle="Manage orders placed with suppliers" records={filteredDocuments(state.purchaseOrders)} currency={currency} onCreate={() => setModal('purchase-order')} />}
          {view === 'invoices' && <DocumentPage title="Customer invoices" subtitle="Create and track invoices sent to customers" records={filteredDocuments(state.invoices)} currency={currency} onCreate={() => setModal('invoice')} />}
          {view === 'bills' && <DocumentPage title="Vendor bills" subtitle="Record supplier bills and payment deadlines" records={filteredDocuments(state.bills)} currency={currency} onCreate={() => setModal('bill')} />}

          {view === 'contacts' && (
            <div className="card table-card">
              <div className="table-toolbar"><div><h2>Contacts</h2><p>{state.contacts.length} customers and vendors</p></div><button className="primary-button" onClick={() => setModal('contact')}><Icon name="plus" size={18} /> Add contact</button></div>
              <div className="contact-grid">{state.contacts.filter((item) => `${item.name} ${item.email}`.toLowerCase().includes(query.toLowerCase())).map((contact) => <div className="contact-card" key={contact.id}><div className="contact-avatar">{contact.name.slice(0, 2).toUpperCase()}</div><div><strong>{contact.name}</strong><span>{contact.email}</span></div><span className={`type-badge ${contact.type.toLowerCase()}`}>{contact.type}</span><b>{formatMoney(contact.balance, currency)}</b></div>)}</div>
            </div>
          )}

          {view === 'products' && (
            <div className="card table-card">
              <div className="table-toolbar"><div><h2>Products & services</h2><p>{state.products.length} catalog entries</p></div><button className="primary-button" onClick={() => setModal('product')}><Icon name="plus" size={18} /> Add item</button></div>
              <div className="product-grid">{state.products.filter((item) => `${item.name} ${item.sku}`.toLowerCase().includes(query.toLowerCase())).map((product) => <div className="product-card" key={product.id}><div className="product-icon"><Icon name="products" /></div><div><strong>{product.name}</strong><span>{product.sku} · {product.type}</span></div><b>{formatMoney(product.price, currency)}</b></div>)}</div>
            </div>
          )}

          {view === 'reports' && (
            <div className="reports-grid">
              <ReportCard title="Profit & loss" description="Compare customer income against business expenses." icon="profit" tone="violet" onExport={exportCsv} />
              <ReportCard title="Accounts receivable" description="Review unpaid customer invoices and due dates." icon="income" tone="green" onExport={exportCsv} />
              <ReportCard title="Accounts payable" description="Review vendor bills and upcoming payments." icon="expense" tone="orange" onExport={exportCsv} />
              <ReportCard title="Purchase summary" description="Track purchase orders and supplier commitments." icon="purchase" tone="blue" onExport={exportCsv} />
            </div>
          )}

          {view === 'settings' && (
            <div className="settings-grid">
              <div className="card company-settings"><div className="settings-icon"><Icon name="building" size={28} /></div><h2>{state.company.name}</h2><p>{state.company.email}</p><div className="settings-row"><span>Currency</span><strong>{state.company.currency}</strong></div><div className="settings-row"><span>Tax ID</span><strong>{state.company.tax || 'Not provided'}</strong></div><div className="settings-row"><span>Country</span><strong>{state.company.country || 'Not provided'}</strong></div><button className="secondary-button" onClick={() => setCompanySetupOpen(true)}>Edit company profile</button></div>
              <div className="card setup-card"><h2>Workspace setup</h2><p>Complete these steps to keep your accounting workspace ready.</p><SetupStep done label="Create company account" /><SetupStep done={state.contacts.length > 0} label="Add a customer or vendor" /><SetupStep done={state.products.length > 0} label="Add products or services" /><SetupStep done={state.invoices.length > 0 || state.bills.length > 0} label="Create your first invoice or bill" /></div>
            </div>
          )}
        </div>
      </main>

      {modal && <CreateModal kind={modal} company={state.company} currency={currency} onClose={() => setModal(null)} onSubmit={createRecord} />}
      {companySetupOpen && <CompanyModal company={state.company} onClose={() => setCompanySetupOpen(false)} onSubmit={createCompany} />}
    </div>
  )
}

function CompanyOnboarding({ onCreate }: { onCreate: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="onboarding"><div className="onboarding-panel"><div className="brand onboarding-brand"><div className="brand-mark">L</div><span>Ledgerly</span></div><p className="eyebrow">COMPANY ACCOUNT</p><h1>Set up your accounting workspace</h1><p>Create a company account to start managing purchase orders, invoices, bills, contacts and reports.</p><CompanyForm onSubmit={onCreate} buttonText="Create company account" /></div><div className="onboarding-visual"><div className="visual-card"><span className="visual-label">YOUR COMPANY</span><div className="visual-logo"><Icon name="building" size={30} /></div><h2>One workspace.<br />Every account.</h2><div className="visual-feature"><Icon name="check" /><span>Purchase orders and supplier bills</span></div><div className="visual-feature"><Icon name="check" /><span>Customer invoices and receivables</span></div><div className="visual-feature"><Icon name="check" /><span>Reports and CSV exports</span></div></div></div></div>
}

function CompanyForm({ company, onSubmit, buttonText }: { company?: Company | null; onSubmit: (event: FormEvent<HTMLFormElement>) => void; buttonText: string }) {
  return <form className="company-form" onSubmit={onSubmit}><label>Company name<input name="companyName" required defaultValue={company?.name} placeholder="e.g. Acme Accounting Ltd." /></label><label>Business email<input name="email" type="email" required defaultValue={company?.email} placeholder="accounts@company.com" /></label><div className="form-grid"><label>Currency<select name="currency" defaultValue={company?.currency ?? 'USD'}><option value="USD">USD - US Dollar</option><option value="EUR">EUR - Euro</option><option value="GBP">GBP - British Pound</option><option value="PKR">PKR - Pakistani Rupee</option><option value="AED">AED - UAE Dirham</option></select></label><label>Country<input name="country" defaultValue={company?.country} placeholder="Country" /></label></div><label>Tax / VAT ID<input name="tax" defaultValue={company?.tax} placeholder="Optional" /></label><button className="primary-button" type="submit">{buttonText}<Icon name="arrow" size={17} /></button></form>
}

function CompanyModal({ company, onClose, onSubmit }: { company: Company; onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}><div className="modal-heading"><div><h2>Edit company profile</h2><p>Update your company account details.</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button></div><CompanyForm company={company} onSubmit={onSubmit} buttonText="Save company profile" /></div></div>
}

function CreateModal({ kind, company, currency, onClose, onSubmit }: { kind: Exclude<ModalKind, null>; company: Company; currency: string; onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  const isDocument = kind === 'purchase-order' || kind === 'invoice' || kind === 'bill'
  const title = kind === 'purchase-order' ? 'New purchase order' : kind === 'invoice' ? 'New customer invoice' : kind === 'bill' ? 'New vendor bill' : kind === 'contact' ? 'New contact' : 'New product or service'
  const prefix = kind === 'purchase-order' ? 'PO-2026-' : kind === 'invoice' ? 'INV-2026-' : 'BILL-2026-'
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal wide" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}><div className="modal-heading"><div><h2>{title}</h2><p>{company.name} · {currency}</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><Icon name="close" /></button></div><form onSubmit={onSubmit}>
    {isDocument && <><div className="form-grid"><label>{kind === 'purchase-order' ? 'Vendor' : kind === 'invoice' ? 'Customer' : 'Vendor'}<input name="partner" required placeholder="Contact or company name" /></label><label>Document number<input name="number" required defaultValue={`${prefix}NEW`} /></label></div><div className="form-grid"><label>Document date<input name="date" type="date" required defaultValue="2026-12-25" /></label><label>Due date<input name="dueDate" type="date" required defaultValue="2027-01-10" /></label></div><label>Amount<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" /></label></>}
    {kind === 'contact' && <><label>Contact name<input name="partner" required placeholder="Customer or vendor name" /></label><div className="form-grid"><label>Email<input name="email" type="email" required placeholder="billing@company.com" /></label><label>Contact type<select name="contactType"><option>Customer</option><option>Vendor</option></select></label></div></>}
    {kind === 'product' && <><label>Item name<input name="partner" required placeholder="Product or service name" /></label><div className="form-grid"><label>SKU<input name="sku" required placeholder="ITEM-001" /></label><label>Item type<select name="productType"><option>Service</option><option>Goods</option></select></label></div><label>Sales price<input name="amount" type="number" min="0" step="0.01" required placeholder="0.00" /></label></>}
    <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Create {kind === 'purchase-order' ? 'purchase order' : kind === 'invoice' ? 'invoice' : kind === 'bill' ? 'bill' : kind}</button></div>
  </form></div></div>
}

function MetricCard({ label, value, detail, icon, tone }: { label: string; value: string; detail: string; icon: IconName; tone: string }) {
  return <div className="metric-card"><div className={`metric-icon ${tone}`}><Icon name={icon} /></div><div className="metric-label">{label}</div><strong>{value}</strong><span>{detail}</span></div>
}

function DocumentTable({ title, records, currency, onViewAll }: { title: string; records: DocumentRecord[]; currency: string; onViewAll: () => void }) {
  return <div className="card table-card"><div className="card-heading"><div><h2>{title}</h2><p>Latest accounting activity</p></div><button className="text-button" onClick={onViewAll}>View all <Icon name="arrow" size={16} /></button></div><DocumentRows records={records} currency={currency} /></div>
}

function DocumentPage({ title, subtitle, records, currency, onCreate }: { title: string; subtitle: string; records: DocumentRecord[]; currency: string; onCreate: () => void }) {
  return <div className="card table-card"><div className="table-toolbar"><div><h2>{title}</h2><p>{subtitle} · {records.length} records</p></div><button className="primary-button" onClick={onCreate}><Icon name="plus" size={18} /> Create {title.toLowerCase().replace('customer ', '').replace('vendor ', '')}</button></div><DocumentRows records={records} currency={currency} /></div>
}

function DocumentRows({ records, currency }: { records: DocumentRecord[]; currency: string }) {
  return <div className="table-scroll"><table><thead><tr><th>Document</th><th>Partner</th><th>Date</th><th>Due date</th><th>Status</th><th>Amount</th></tr></thead><tbody>{records.map((item) => <tr key={item.id}><td><strong className="document-number">{item.number}</strong></td><td>{item.partner}</td><td>{formatDate(item.date)}</td><td>{formatDate(item.dueDate)}</td><td><span className={`status-badge ${item.status.toLowerCase().replaceAll(' ', '-')}`}>{item.status}</span></td><td className="amount">{formatMoney(item.amount, currency)}</td></tr>)}</tbody></table>{records.length === 0 && <div className="empty-state">No records match your search.</div>}</div>
}

function ReportCard({ title, description, icon, tone, onExport }: { title: string; description: string; icon: IconName; tone: string; onExport: () => void }) {
  return <div className="card report-card"><div className={`report-icon ${tone}`}><Icon name={icon} /></div><h2>{title}</h2><p>{description}</p><button onClick={onExport}>Download CSV <Icon name="arrow" size={16} /></button></div>
}

function SetupStep({ done, label }: { done: boolean; label: string }) {
  return <div className={done ? 'setup-step done' : 'setup-step'}><span>{done && <Icon name="check" size={15} />}</span><p>{label}</p></div>
}

export default App
