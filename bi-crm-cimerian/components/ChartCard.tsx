import { ReactNode } from 'react'

export function ChartCard({ title, children, height=200 }: { title:string; children:ReactNode; height?:number|string; as?: string }) {
  return (
    <div style={{ background:'#1A1D2E', border:'1px solid #2A2D45', borderRadius:8, padding:16 }}>
      <div style={{ fontSize:11, fontWeight:700, color:'#A0AEC0', textTransform:'uppercase', letterSpacing:1, marginBottom:14,
        display:'flex', alignItems:'center', gap:8 }}>
        {title}
        <span style={{ flex:1, height:1, background:'#2A2D45', display:'block' }} />
      </div>
      <div style={{ height: height === 'auto' ? undefined : height }}>{children}</div>
    </div>
  )
}
