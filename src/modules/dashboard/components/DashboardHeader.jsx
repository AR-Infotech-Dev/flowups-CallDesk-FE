import { RefreshCw, X } from 'lucide-react'
import Input from '../../../components/form-inputs/Input'

export function DashboardHeader ({
  dashboard,
  dashboardFilter,
  loadingDashboard,
  dashboardError,
  onFilterChange,
  onClearFilter,
  onRefresh
}) {
  return (
    <section className='dashboard-hero justify-end! bg-transparent! border-none! p-0!'>
      <div className='dashboard-hero-actions '>
        {dashboardError ? (
          <span className='dashboard-state-chip error'>{dashboardError}</span>
        ) : null}

        <div className='dashboard-filter-row'>
          <label className='dashboard-filter-field'>
            <Input
              placeholder={'From'}
              className='bg-white border border-slate-200'
              field={{ type: 'text' }}
              onFocus={event => (event.target.type = 'date')}
              onBlur={event => (event.target.type = 'text')}
              onChange={event =>
                onFilterChange('from_date', event.target.value)
              }
              value={dashboardFilter.from_date || ''}
            />
          </label>
          <label className='dashboard-filter-field'>
            {/* <span>To date</span> */}
            <Input
              placeholder={'To'}
              className='bg-white border border-slate-200'
              field={{ type: 'text' }}
              onFocus={event => (event.target.type = 'date')}
              onBlur={event => (event.target.type = 'text')}
              onChange={event => onFilterChange('to_date', event.target.value)}
              value={dashboardFilter.to_date || ''}
            />
          </label>
          <button
            onClick={onClearFilter}
            className='dashboard-filter-icon-button'
            aria-label='Clear dashboard filters'
            title='Clear Filter'
          >
            <X size={16} />
          </button>
          <button
            onClick={onRefresh}
            className='dashboard-filter-icon-button'
            aria-label='Refresh dashboard'
            title='Refresh Dashboard'
          >
            <RefreshCw
              className={loadingDashboard ? 'animate-spin' : ''}
              size={16}
            />
          </button>
        </div>
      </div>
    </section>
  )
}
