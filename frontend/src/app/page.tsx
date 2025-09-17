'use client'

import { useEffect, useMemo, useState } from 'react'

type ApiItem = { id: number; name: string }
type ApiResponse = { message: string; items: ApiItem[] }

export default function Dashboard() {
  const [data, setData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  const styles = useMemo(() => getStyles(theme), [theme])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await fetch('http://127.0.0.1:8000/api/sample/', { cache: 'no-store' })
      if (!res.ok) throw new Error(`Error ${res.status}`)
      const json = (await res.json()) as ApiResponse
      setData(json)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const filtered = useMemo(() => {
    if (!data) return [] as ApiItem[]
    const q = query.trim().toLowerCase()
    if (!q) return data.items
    return data.items.filter(i => `${i.id} ${i.name}`.toLowerCase().includes(q))
  }, [data, query])

  return (
    <div style={styles.page}>
      <aside style={styles.sidebar}>
        <div style={styles.brand}>My Dashboard</div>
        <nav style={styles.nav}>
          <a style={styles.navItem} href="#overview">Overview</a>
          <a style={styles.navItem} href="#items">Items</a>
          <a style={styles.navItem} href="http://127.0.0.1:8000/admin/" target="_blank">Django Admin</a>
          <a style={styles.navItem} href="http://127.0.0.1:8000/api/health/" target="_blank">API Health</a>
        </nav>
      </aside>

      <main style={styles.main}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.h1}>Django + Next.js</h1>
            <p style={styles.muted}>Stack conectado. Datos en vivo desde tu API.</p>
          </div>
          <div style={styles.headerActions}>
            <input
              style={styles.search}
              placeholder="Buscar items..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              style={styles.secondaryBtn}
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              title="Alternar tema"
            >
              {theme === 'dark' ? '☀️ Claro' : '🌙 Oscuro'}
            </button>
            <button style={styles.primaryBtn} onClick={fetchData}>↻ Refrescar</button>
          </div>
        </header>

        <section id="overview" style={styles.cardsGrid}>
          <Card title="Estado API" value={error ? 'Error' : loading ? 'Cargando...' : 'OK ✅'} color="#2e7d32"/>
          <Card title="Items" value={data?.items.length ?? 0} color="#1565c0"/>
          <Card title="Tipo" value="Demo Sample" color="#6a1b9a"/>
          <Card title="Mensaje" value={data?.message ?? '—'} color="#ef6c00"/>
        </section>

        <section id="items" style={styles.panel}>
          <div style={styles.panelHeader}>
            <h2 style={styles.h2}>Items</h2>
            <small style={styles.muted}>Fuente: /api/sample/</small>
          </div>
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>ID</th>
                  <th style={styles.th}>Nombre</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr><td colSpan={2} style={styles.tdCenter}>Cargando...</td></tr>
                )}
                {error && !loading && (
                  <tr><td colSpan={2} style={styles.tdError}>Error: {error}</td></tr>
                )}
                {!loading && !error && filtered.map(item => (
                  <tr key={item.id}>
                    <td style={styles.td}>{item.id}</td>
                    <td style={styles.td}>{item.name}</td>
                  </tr>
                ))}
                {!loading && !error && filtered.length === 0 && (
                  <tr><td colSpan={2} style={styles.tdCenter}>Sin resultados</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section style={styles.twoCol}>
          <div style={styles.panel}>
            <div style={styles.panelHeader}><h3 style={styles.h3}>Acciones rápidas</h3></div>
            <div style={styles.actionsRow}>
              <button style={styles.secondaryBtn} onClick={fetchData}>Actualizar</button>
              <a style={styles.linkBtn} href="http://127.0.0.1:8000/api/sample/" target="_blank">Ver JSON</a>
              <a style={styles.linkBtn} href="http://127.0.0.1:8000/admin/" target="_blank">Ir al Admin</a>
            </div>
          </div>
          <div style={styles.panel}>
            <div style={styles.panelHeader}><h3 style={styles.h3}>Acerca del proyecto</h3></div>
            <p style={styles.muted}>Frontend con Next.js + TypeScript y backend con Django REST Framework.</p>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', lineHeight: 1.8 }}>
              <li>SSR/CSR con Next.js</li>
              <li>API JSON en <code>/api/</code></li>
              <li>CORS habilitado para localhost:3000</li>
            </ul>
          </div>
        </section>

        <footer style={styles.footer}>
          <span>Hecho con ❤ por Diego · {new Date().getFullYear()}</span>
        </footer>
      </main>
    </div>
  )
}

function Card({ title, value, color }: { title: string; value: string | number; color: string }) {
  return (
    <div style={{
      background: 'white',
      border: '1px solid #eaeaea',
      borderRadius: 12,
      padding: 16,
      boxShadow: '0 1px 2px rgba(0,0,0,0.06)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: '#666', fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>{title}</span>
        <span style={{ width: 10, height: 10, borderRadius: 999, background: color }} />
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, marginTop: 8 }}>{value}</div>
    </div>
  )
}

function getStyles(theme: 'light' | 'dark') {
  const isDark = theme === 'dark'
  const bg = isDark ? '#0f172a' : '#f8fafc' // slate-900 / slate-50
  const surface = isDark ? '#111827' : '#ffffff' // gray-900 / white
  const border = isDark ? '#1f2937' : '#e5e7eb' // gray-800 / gray-200
  const text = isDark ? '#e5e7eb' : '#111827' // gray-200 / gray-900
  const muted = isDark ? '#9ca3af' : '#6b7280' // gray-400 / gray-500

  return {
    page: {
      display: 'grid',
      gridTemplateColumns: '260px 1fr',
      minHeight: '100vh',
      background: bg,
      color: text,
      fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial'
    },
    sidebar: {
      borderRight: `1px solid ${border}`,
      padding: 20,
      position: 'sticky' as const,
      top: 0,
      height: '100vh'
    },
    brand: { fontWeight: 800, letterSpacing: 0.5, fontSize: 18, marginBottom: 16 },
    nav: { display: 'grid', gap: 8 },
    navItem: {
      color: text,
      textDecoration: 'none',
      padding: '10px 12px',
      borderRadius: 8,
      border: `1px solid ${border}`,
      background: surface,
    },
    main: { padding: 24, display: 'grid', gap: 24 },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    headerActions: { display: 'flex', gap: 12, alignItems: 'center' },
    h1: { margin: 0, fontSize: 26 },
    h2: { margin: 0, fontSize: 20 },
    h3: { margin: 0, fontSize: 16 },
    muted: { color: muted },
    search: {
      padding: '10px 12px',
      borderRadius: 8,
      border: `1px solid ${border}`,
      background: surface,
      color: text,
      minWidth: 240
    },
    primaryBtn: {
      padding: '10px 14px',
      background: '#2563eb',
      border: 'none',
      color: 'white',
      borderRadius: 8,
      cursor: 'pointer'
    },
    secondaryBtn: {
      padding: '10px 14px',
      background: '#374151',
      border: `1px solid ${border}`,
      color: text,
      borderRadius: 8,
      cursor: 'pointer'
    },
    linkBtn: {
      padding: '10px 14px',
      background: 'transparent',
      border: `1px solid ${border}`,
      color: text,
      borderRadius: 8,
      textDecoration: 'none'
    },
    cardsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
      gap: 16
    },
    panel: {
      background: surface,
      border: `1px solid ${border}`,
      borderRadius: 12,
      padding: 16
    },
    panelHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: 12
    },
    tableWrap: { overflow: 'auto' },
    table: { width: '100%', borderCollapse: 'collapse' as const },
    th: { textAlign: 'left' as const, padding: '10px 8px', borderBottom: `1px solid ${border}`, color: muted },
    td: { padding: '10px 8px', borderBottom: `1px solid ${border}` },
    tdCenter: { padding: '14px 8px', textAlign: 'center' as const, color: muted },
    tdError: { padding: '14px 8px', textAlign: 'center' as const, color: '#fca5a5' },
    twoCol: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 16
    },
    actionsRow: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap' as const
    },
    footer: {
      marginTop: 8,
      paddingTop: 12,
      borderTop: `1px solid ${border}`,
      color: muted,
      fontSize: 12
    }
  } as const
}