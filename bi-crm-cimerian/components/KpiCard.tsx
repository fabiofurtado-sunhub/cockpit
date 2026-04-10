interface KpiCardProps {
  label: string
  value: string | number
  sub?: string
  color?: 'red' | 'blue' | 'green' | 'yellow' | 'purple'
  trend?: { value: string; up: boolean }
  loading?: boolean
}

const colorMap = { red:'#E53E3E', blue:'#4A90D9', green:'#48BB78', yellow:'#ECC94B', purple:'#7B68EE' }

export function KpiCard({ label, value, sub, color='red', trend, loading }: KpiCardProps) {
  const c = colorMap[color]
  return (
    <div style={{ background:'#1A1D2E', border:'1px solid #2A2D45', borderRadius:8, padding:16, position:'relative', overflow:'hidden' }}>
      <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background:c }} />
      <div style={{ fontSize:10, color:'#718096', textTransform:'uppercase', letterSpacing:'0.8px', fontWeight:600, marginBottom:8 }}>{label}</div>
      {loading
        ? <div style={{ height:28, background:'#2A2D45', borderRadius:4 }} />
        : <div style={{ fontSize:22, fontWeight:700, color:'#fff', lineHeight:1.1 }}>{value}</div>
      }
      {sub && <div style={{ fontSize:11, color:'#718096', marginTop:4 }}>{sub}</div>}
      {trend && !loading && (
        <div style={{ display:'inline-flex', alignItems:'center', gap:3, fontSize:11, padding:'2px 6px', borderRadius:10, marginTop:6, fontWeight:600,
          background: trend.up ? 'rgba(72,187,120,0.15)' : 'rgba(229,62,62,0.15)',
          color: trend.up ? '#48BB78' : '#FC8181' }}>
          {trend.up ? '↑' : '↓'} {trend.value}
        </div>
      )}
    </div>
  )
}
