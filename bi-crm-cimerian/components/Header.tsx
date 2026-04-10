'use client'
import { useState, useEffect } from 'react'

interface HeaderProps {
  title: string
  subtitle?: string
}

export function Header({ title, subtitle }: HeaderProps) {
  const [time, setTime] = useState('')

  useEffect(() => {
    const update = () => {
      setTime(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header style={{
      height: 60, background: '#12141F', borderBottom: '1px solid #2A2D45',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 24px', position: 'sticky', top: 0, zIndex: 50,
    }}>
      <div>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#fff' }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: '#718096' }}>{subtitle}</div>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ fontSize: 12, color: '#4A5568', fontFamily: 'monospace' }}>{time}</div>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#48BB78',
          boxShadow: '0 0 6px #48BB78' }} title="API conectada" />
      </div>
    </header>
  )
}
