'use client'

const NAV_ITEMS = [
  { id: 'visao-geral',  label: 'Visão Geral',     icon: '◆' },
  { id: 'pipeline',     label: 'Pipeline',         icon: '▶' },
  { id: 'leads',        label: 'Leads & Funil',    icon: '◉' },
  { id: 'perdidos',     label: 'Leads Perdidos',   icon: '✕' },
  { id: 'atividades',   label: 'Atividades',       icon: '◎' },
  { id: 'ranking',      label: 'Ranking',          icon: '★' },
]

interface SidebarProps {
  active: string
  onChange: (id: string) => void
}

export function Sidebar({ active, onChange }: SidebarProps) {
  return (
    <aside style={{
      width: 220, minHeight: '100vh', background: '#12141F',
      borderRight: '1px solid #2A2D45', display: 'flex', flexDirection: 'column',
      position: 'fixed', top: 0, left: 0, zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 16px', borderBottom: '1px solid #2A2D45' }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: '#E53E3E', letterSpacing: 1, textTransform: 'uppercase' }}>
          BI CRM
        </div>
        <div style={{ fontSize: 10, color: '#718096', marginTop: 2 }}>Cimerian Dashboard</div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '12px 8px' }}>
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', borderRadius: 6, border: 'none', cursor: 'pointer',
              marginBottom: 2, textAlign: 'left', fontSize: 13, fontWeight: 500,
              background: active === item.id ? 'rgba(229,62,62,0.15)' : 'transparent',
              color: active === item.id ? '#E53E3E' : '#A0AEC0',
              transition: 'all 0.15s',
            }}
          >
            <span style={{ fontSize: 12, opacity: 0.8 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid #2A2D45' }}>
        <div style={{ fontSize: 10, color: '#4A5568', textAlign: 'center' }}>
          Powered by Ploomes API
        </div>
      </div>
    </aside>
  )
}
