import { useQuery } from 'react-query'
import { dashboardAPI, maintenanceAPI } from '../api'
import { Truck, Wrench, AlertTriangle, Package, TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
  <div className="card">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        <Icon className="h-8 w-8 text-white" />
      </div>
    </div>
  </div>
)

const Dashboard = () => {
  const { data: stats, isLoading } = useQuery('dashboardStats', () => 
    dashboardAPI.getStats().then(res => res.data)
  )

  const { data: dueSoon } = useQuery('maintenanceDueSoon', () =>
    maintenanceAPI.getDueSoon(30).then(res => res.data)
  )

  const { data: recentActivity } = useQuery('recentActivity', () =>
    dashboardAPI.getRecentActivity().then(res => res.data)
  )

  if (isLoading) {
    return <div className="text-center py-12">Loading dashboard...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">{new Date().toLocaleDateString('en-US', { 
          weekday: 'long', 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Assets"
          value={stats?.assets?.total || 0}
          icon={Truck}
          color="bg-blue-500"
          subtitle={`${stats?.assets?.active || 0} active`}
        />
        <StatCard
          title="Active Jobs"
          value={(stats?.job_cards?.in_progress || 0) + (stats?.job_cards?.pending || 0)}
          icon={Wrench}
          color="bg-green-500"
          subtitle={`${stats?.job_cards?.pending || 0} pending`}
        />
        <StatCard
          title="Overdue Maintenance"
          value={stats?.maintenance?.overdue || 0}
          icon={AlertTriangle}
          color="bg-red-500"
          subtitle={`${stats?.maintenance?.due_soon || 0} due soon`}
        />
        <StatCard
          title="Low Stock Parts"
          value={stats?.parts?.low_stock || 0}
          icon={Package}
          color="bg-yellow-500"
          subtitle={`of ${stats?.parts?.total || 0} parts`}
        />
      </div>

      {/* Charts and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Workshop Utilization */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Workshop Utilization</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats?.workshops || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="active_jobs" fill="#3b82f6" name="Active Jobs" />
              <Bar dataKey="capacity" fill="#e5e7eb" name="Capacity" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Cost Assets */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Top Cost Assets (Last 90 Days)
          </h2>
          <div className="space-y-3">
            {stats?.top_cost_assets?.length > 0 ? (
              stats.top_cost_assets.map((asset, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{asset.registration}</p>
                    <p className="text-sm text-gray-600">{asset.make} {asset.model}</p>
                  </div>
                  <p className="text-lg font-semibold text-red-600">
                    £{asset.total_cost?.toLocaleString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No data available</p>
            )}
          </div>
        </div>
      </div>

      {/* Maintenance Due Soon */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Maintenance Due (Next 30 Days)
        </h2>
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
                  Due Date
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
              {dueSoon?.slice(0, 10).map((schedule) => (
                <tr key={schedule.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {schedule.asset_registration}
                    </div>
                    <div className="text-sm text-gray-500">
                      {schedule.asset_make} {schedule.asset_model}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {schedule.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {schedule.next_due_date ? new Date(schedule.next_due_date).toLocaleDateString() : 'N/A'}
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
                    <span className={`badge ${
                      schedule.is_overdue ? 'badge-danger' :
                      schedule.days_until_due <= 7 ? 'badge-warning' :
                      'badge-success'
                    }`}>
                      {schedule.is_overdue ? 'Overdue' : 
                       schedule.days_until_due <= 7 ? 'Due Soon' : 'Scheduled'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!dueSoon || dueSoon.length === 0) && (
            <p className="text-center py-8 text-gray-500">No maintenance due in the next 30 days</p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Job Cards</h2>
        <div className="space-y-3">
          {recentActivity?.recent_jobs?.map((job) => (
            <div key={job.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-gray-900">{job.job_number}</p>
                <p className="text-sm text-gray-600">{job.title}</p>
                <p className="text-xs text-gray-500">{job.asset_registration}</p>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`badge ${
                  job.status === 'completed' ? 'badge-success' :
                  job.status === 'in_progress' ? 'badge-info' :
                  job.status === 'pending' ? 'badge-warning' :
                  'badge-gray'
                }`}>
                  {job.status.replace('_', ' ')}
                </span>
                <span className={`badge ${
                  job.priority === 'critical' ? 'badge-danger' :
                  job.priority === 'high' ? 'badge-warning' :
                  'badge-info'
                }`}>
                  {job.priority}
                </span>
              </div>
            </div>
          ))}
          {(!recentActivity?.recent_jobs || recentActivity.recent_jobs.length === 0) && (
            <p className="text-center py-4 text-gray-500">No recent activity</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard

