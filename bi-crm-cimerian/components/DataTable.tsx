import { ReactNode } from 'react'

interface Col { key:string; label:string; render?:(v: unknown, row: Record<string, unknown>)=>ReactNode }
interface Props { columns:Col[]; rows:Record<string, unknown>[]; footerRow?:Record<string,unknown>; maxHeight?:number }

export function DataTable({ columns, rows, footerRow, maxHeight }:Props) {
  return (
    <div style={{ overflowX:'auto', overflowY: maxHeight ? 'auto' : undefined, maxHeight }}>
      <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
        <thead style={{ position:'sticky', top:0 }}>
          <tr>{columns.map(c=>(
            <th key={c.key} style={{ textAlign:'left', padding:'8px 10px', color:'#718096', fontWeight:600, fontSize:11,
              textTransform:'uppercase', letterSpacing:'0.5px', borderBottom:'1px solid #2A2D45', background:'#1A1D2E' }}>
              {c.label}
            </th>
          ))}</tr>
        </thead>
        <tbody>{rows.map((row,i)=>(
          <tr key={i}>{columns.map(c=>(
            <td key={c.key} style={{ padding:'8px 10px', color:'#fff', borderBottom:'1px solid rgba(42,45,69,0.4)' }}>
              {c.render ? c.render(row[c.key], row) : String(row[c.key] ?? '')}
            </td>
          ))}</tr>
        ))}</tbody>
        {footerRow && (
          <tfoot><tr style={{ borderTop:'1px solid #2A2D45', background:'rgba(229,62,62,0.05)' }}>
            {columns.map(c=>(
              <td key={c.key} style={{ padding:'8px 10px', fontWeight:700, color:'#E53E3E' }}>
                {footerRow[c.key] != null ? String(footerRow[c.key]) : ''}
              </td>
            ))}
          </tr></tfoot>
        )}
      </table>
    </div>
  )
}
