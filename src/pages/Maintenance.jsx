import { useState } from 'react'
import { useQuery } from 'react-query'
import { maintenanceAPI } from '../api'
import { AlertTriangle } from 'lucide-react'

const Maintenance = () => {
  const [view, setView] = useState('all') // 'all' or 'due-soon'

  const { data: schedules, isLoading } = useQuery(
    ['maintenance', view],
    () => {
      if (view === 'due-soon') {
        return maintenanceAPI.getDueSoon(30).then(res => res.data)
      }
      return maintenanceAPI.getAll({ is_active: true }).then(res => res.data.schedules)
    }
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Maintenance Schedules</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => setView('all')}
            className={`btn ${view === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          >
            All Schedules
          </button>
          <button
            onClick={() => setView('due-soon')}
            className={`btn ${view === 'due-soon' ? 'btn-primary' : 'btn-secondary'}`}
          >
            Due Soon
          </button>
        </div>
      </div>

      <div className="card">
        {isLoading ? (
          <div className="text-center py-12">Loading schedules...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Asset
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Maintenance Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Frequency
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Next Due
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {schedules?.map((schedule) => (
                  <tr key={schedule.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {schedule.asset_registration}
                      </div>
                      <div className="text-sm text-gray-500">
                        {schedule.asset_make} {schedule.asset_model}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{schedule.name}</div>
                      {schedule.description && (
                        <div className="text-sm text-gray-500">{schedule.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {schedule.frequency_days && `${schedule.frequency_days} days`}
                      {schedule.frequency_days && schedule.frequency_mileage && ' / '}
                      {schedule.frequency_mileage && `${schedule.frequency_mileage.toLocaleString()} mi`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {schedule.next_due_date ? 
                          new Date(schedule.next_due_date).toLocaleDateString() : '-'}
                      </div>
                      {schedule.days_until_due !== undefined && (
                        <div className={`text-xs ${
                          schedule.is_overdue ? 'text-red-600' : 'text-gray-500'
                        }`}>
                          {schedule.is_overdue ? 
                            `${Math.abs(schedule.days_until_due)} days overdue` :
                            `${schedule.days_until_due} days`
                          }
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${
                        schedule.priority === 'critical' ? 'badge-danger' :
                        schedule.priority === 'high' ? 'badge-warning' :
                        'badge-info'
                      }`}>
                        {schedule.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {schedule.is_overdue ? (
                        <div className="flex items-center text-red-600">
                          <AlertTriangle size={16} className="mr-1" />
                          <span className="text-sm font-medium">Overdue</span>
                        </div>
                      ) : schedule.days_until_due <= 7 ? (
                        <span className="badge badge-warning">Due Soon</span>
                      ) : (
                        <span className="badge badge-success">Scheduled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(!schedules || schedules.length === 0) && (
              <p className="text-center py-8 text-gray-500">
                {view === 'due-soon' ? 
                  'No maintenance due in the next 30 days' :
                  'No maintenance schedules found'
                }
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Maintenance

