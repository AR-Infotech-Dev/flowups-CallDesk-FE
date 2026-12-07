import { useNavigate } from 'react-router-dom'
import { useRedirectFilter } from '../hooks/useRedirectFilter'
import MiniChart from './MiniChart'
import { Activity } from 'lucide-react'

const iconToneClasses = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-green-50 text-green-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
  violet: 'bg-violet-50 text-violet-600',
  cyan: 'bg-cyan-50 text-cyan-600'
}

export function StatCard ({ stat }) {
  const navigate = useNavigate()
  const { applyTicketRedirectFilter } = useRedirectFilter()
  const Icon = stat.icon || Activity

  const handleNevigate = () => {
    applyTicketRedirectFilter(stat.label, stat.redirectTo)
    navigate(stat.redirectTo)
  }

  return (
    <div
      key={stat.label}
      className='dashboard-summary-card rounded-sm border border-slate-100 bg-white p-2 shadow-xs'
    >
      {/* Header */}
      <div className='dashboard-summary-header mb-1 flex items-start justify-between'>
        <div className='min-w-0 flex-1'>
          <h3
            className='dashboard-summary-label text-sm font-semibold text-slate-700'
            title={stat.label}
          >
            {' '}
            {stat.label}{' '}
          </h3>
          <div className='dashboard-summary-change mt-1 flex items-center gap-1.5'>
            <span
              className={`text-xs font-medium ${
                stat.change == null || stat.change === 0
                  ? 'text-slate-500'
                  : stat.change < 0
                  ? 'text-red-600'
                  : 'text-emerald-600'
              }`}
            >
              {`${
                stat.change < 0 ? '↓ ' : stat.change > 0 ? '↑ ' : ''
              }${Math.abs(stat.change ?? 0)}%`}
            </span>
            <span className='dashboard-summary-subtitle text-xs text-slate-400'>
              {' '}
              {stat?.subtitle || ''}{' '}
            </span>
          </div>
        </div>

        <div
          className={`dashboard-summary-icon flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
            iconToneClasses[stat.tone] || iconToneClasses.blue
          } ${stat?.iconClass || ''}`}
        >
          <Icon size={18} strokeWidth={1.8} />
        </div>
      </div>

      {/* Value + Chart */}
      <div className='dashboard-summary-body flex items-end justify-between gap-3'>
        <h2
          className='dashboard-summary-value text-xl font-semibold tracking-tight text-slate-800'
          title={String(stat?.value ?? 0)}
        >
          {' '}
          {stat?.value || 0}{' '}
        </h2>
        <div className='dashboard-summary-chart'>
          <MiniChart series={stat?.series} color={stat?.tone} />
        </div>
      </div>
    </div>
    // <article className={`dashboard-stat dashboard-tone-${stat.tone}`} href={stat.redirectTo} onClick={handleNevigate}>
    //   <div className="dashboard-stat-icon">
    //     <Icon size={18} />
    //   </div>
    //   <div className="dashboard-stat-copy">
    //     <span>{stat.label}</span>
    //     <strong>{stat.value}</strong>
    //   </div>
    //   <small>{stat.delta}</small>
    // </article>
  )
}
