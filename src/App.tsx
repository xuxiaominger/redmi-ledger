import { useEffect, useMemo, useState } from 'react'
import './App.css'

type LedgerType = 'expense' | 'income'

type LedgerRecord = {
  id: string
  date: string
  type: LedgerType
  category: string
  amount: number
  note: string
  account: string
}

type BudgetMap = Record<string, number>

const STORAGE_KEY = 'redmi-ledger-records'
const BUDGET_KEY = 'redmi-ledger-budgets'

const expenseCategories = ['餐饮', '交通', '日用', '娱乐', '住房', '医疗', '学习', '通讯', '服饰', '其他']
const incomeCategories = ['工资', '奖金', '副业', '转账', '退款', '其他']
const accounts = ['现金', '微信', '支付宝', '银行卡', '信用卡']

const today = new Date().toISOString().slice(0, 10)

const defaultRecords: LedgerRecord[] = [
  {
    id: 'seed-1',
    date: today,
    type: 'expense',
    category: '餐饮',
    amount: 18,
    note: '早餐',
    account: '微信',
  },
  {
    id: 'seed-2',
    date: today,
    type: 'expense',
    category: '交通',
    amount: 6,
    note: '地铁',
    account: '支付宝',
  },
  {
    id: 'seed-3',
    date: today,
    type: 'income',
    category: '工资',
    amount: 200,
    note: '兼职结算',
    account: '银行卡',
  },
]

const defaultBudgets: BudgetMap = {
  餐饮: 1200,
  交通: 300,
  娱乐: 400,
  日用: 500,
}

function getMonth(date: string) {
  return date.slice(0, 7)
}

function currency(value: number) {
  return `¥${value.toFixed(2)}`
}

function App() {
  const [records, setRecords] = useState<LedgerRecord[]>(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultRecords
    try {
      return JSON.parse(raw) as LedgerRecord[]
    } catch {
      return defaultRecords
    }
  })

  const [budgets, setBudgets] = useState<BudgetMap>(() => {
    const raw = localStorage.getItem(BUDGET_KEY)
    if (!raw) return defaultBudgets
    try {
      return JSON.parse(raw) as BudgetMap
    } catch {
      return defaultBudgets
    }
  })

  const [type, setType] = useState<LedgerType>('expense')
  const [date, setDate] = useState(today)
  const [category, setCategory] = useState(expenseCategories[0])
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [account, setAccount] = useState(accounts[1])
  const [monthFilter, setMonthFilter] = useState(getMonth(today))
  const [search, setSearch] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records))
  }, [records])

  useEffect(() => {
    localStorage.setItem(BUDGET_KEY, JSON.stringify(budgets))
  }, [budgets])

  useEffect(() => {
    setCategory(type === 'expense' ? expenseCategories[0] : incomeCategories[0])
  }, [type])

  const categories = type === 'expense' ? expenseCategories : incomeCategories

  const filteredRecords = useMemo(() => {
    return records
      .filter((item) => getMonth(item.date) === monthFilter)
      .filter((item) => {
        if (!search.trim()) return true
        const key = search.trim().toLowerCase()
        return [item.category, item.note, item.account, item.type, item.date]
          .join(' ')
          .toLowerCase()
          .includes(key)
      })
      .sort((a, b) => `${b.date}-${b.id}`.localeCompare(`${a.date}-${a.id}`))
  }, [records, monthFilter, search])

  const summary = useMemo(() => {
    const currentMonth = records.filter((item) => getMonth(item.date) === monthFilter)
    const expense = currentMonth
      .filter((item) => item.type === 'expense')
      .reduce((sum, item) => sum + item.amount, 0)
    const income = currentMonth
      .filter((item) => item.type === 'income')
      .reduce((sum, item) => sum + item.amount, 0)
    return {
      expense,
      income,
      balance: income - expense,
      count: currentMonth.length,
    }
  }, [records, monthFilter])

  const expenseByCategory = useMemo(() => {
    const map = new Map<string, number>()
    records
      .filter((item) => getMonth(item.date) === monthFilter && item.type === 'expense')
      .forEach((item) => {
        map.set(item.category, (map.get(item.category) ?? 0) + item.amount)
      })
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1])
  }, [records, monthFilter])

  function addRecord(e: React.FormEvent) {
    e.preventDefault()
    const numericAmount = Number(amount)
    if (!numericAmount || numericAmount <= 0) return

    const record: LedgerRecord = {
      id: crypto.randomUUID(),
      date,
      type,
      category,
      amount: numericAmount,
      note: note.trim(),
      account,
    }

    setRecords((prev) => [record, ...prev])
    setAmount('')
    setNote('')
    setMonthFilter(getMonth(date))
  }

  function deleteRecord(id: string) {
    setRecords((prev) => prev.filter((item) => item.id !== id))
  }

  function exportCsv() {
    const header = ['date', 'type', 'category', 'amount', 'account', 'note']
    const rows = records.map((item) => [
      item.date,
      item.type,
      item.category,
      item.amount.toFixed(2),
      item.account,
      (item.note || '').replaceAll('"', '""'),
    ])
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell)}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `ledger-${monthFilter}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  function updateBudget(name: string, value: string) {
    const number = Number(value)
    setBudgets((prev) => ({
      ...prev,
      [name]: Number.isFinite(number) ? number : 0,
    }))
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Redmi Turbo 3 友好版</p>
          <h1>轻记账</h1>
          <p className="subtitle">单手可用、离线可记、导出方便。适合安卓浏览器直接加入主屏。</p>
        </div>
        <button className="ghost-btn" onClick={exportCsv}>导出 CSV</button>
      </header>

      <section className="summary-grid">
        <article className="card income">
          <span>本月收入</span>
          <strong>{currency(summary.income)}</strong>
        </article>
        <article className="card expense">
          <span>本月支出</span>
          <strong>{currency(summary.expense)}</strong>
        </article>
        <article className="card balance">
          <span>本月结余</span>
          <strong>{currency(summary.balance)}</strong>
        </article>
        <article className="card count">
          <span>记录条数</span>
          <strong>{summary.count}</strong>
        </article>
      </section>

      <main className="content-grid">
        <section className="panel">
          <div className="panel-head">
            <h2>快速记一笔</h2>
            <p>默认把最常用字段都放大，适合手机操作。</p>
          </div>
          <form className="entry-form" onSubmit={addRecord}>
            <div className="segmented">
              <button type="button" className={type === 'expense' ? 'active expense-tab' : ''} onClick={() => setType('expense')}>
                支出
              </button>
              <button type="button" className={type === 'income' ? 'active income-tab' : ''} onClick={() => setType('income')}>
                收入
              </button>
            </div>

            <label>
              <span>金额</span>
              <input
                inputMode="decimal"
                placeholder="例如 23.5"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>

            <div className="two-col">
              <label>
                <span>日期</span>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </label>
              <label>
                <span>账户</span>
                <select value={account} onChange={(e) => setAccount(e.target.value)}>
                  {accounts.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              <span>分类</span>
              <div className="chip-wrap">
                {categories.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={category === item ? 'chip active' : 'chip'}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </label>

            <label>
              <span>备注</span>
              <input
                placeholder="例如 午餐、打车、电影票"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>

            <button className="primary-btn" type="submit">
              保存这笔记录
            </button>
          </form>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>月度分类</h2>
            <p>重点看预算和高频支出。</p>
          </div>

          <div className="budget-list">
            {expenseCategories.slice(0, 6).map((item) => {
              const spent = expenseByCategory.find(([name]) => name === item)?.[1] ?? 0
              const budget = budgets[item] ?? 0
              const percent = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0

              return (
                <div key={item} className="budget-item">
                  <div className="budget-row">
                    <strong>{item}</strong>
                    <span>{currency(spent)} / {currency(budget)}</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${percent}%` }} />
                  </div>
                  <input
                    inputMode="decimal"
                    value={String(budget)}
                    onChange={(e) => updateBudget(item, e.target.value)}
                    placeholder="预算"
                  />
                </div>
              )
            })}
          </div>
        </section>
      </main>

      <section className="panel records-panel">
        <div className="panel-head row-between">
          <div>
            <h2>流水明细</h2>
            <p>按月份查看，支持搜索。</p>
          </div>
          <div className="toolbar">
            <input type="month" value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} />
            <input
              className="search"
              placeholder="搜索分类 / 备注 / 账户"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="record-list">
          {filteredRecords.length === 0 ? (
            <div className="empty-state">这个月还没有记录。</div>
          ) : (
            filteredRecords.map((item) => (
              <article key={item.id} className="record-item">
                <div className="record-main">
                  <div className="record-topline">
                    <strong>{item.category}</strong>
                    <span className={item.type === 'expense' ? 'amount expense-text' : 'amount income-text'}>
                      {item.type === 'expense' ? '-' : '+'}{currency(item.amount).replace('¥', '')}
                    </span>
                  </div>
                  <div className="record-meta">
                    <span>{item.date}</span>
                    <span>{item.account}</span>
                    {item.note && <span>{item.note}</span>}
                  </div>
                </div>
                <button className="delete-btn" onClick={() => deleteRecord(item.id)}>删除</button>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  )
}

export default App
