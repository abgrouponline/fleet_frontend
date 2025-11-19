import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { assetsAPI } from '../api'
import { ArrowLeft, Calendar, Wrench, Edit, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const AssetDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasPermission } = useAuth()

  const { data: asset, isLoading } = useQuery(
    ['asset', id],
    () => assetsAPI.getOne(id).then(res => res.data)
  )

  const deleteMutation = useMutation(
    () => assetsAPI.delete(id),
    {
      onSuccess: () => {
        toast.success('Asset archived successfully')
        queryClient.invalidateQueries('assets')
        navigate('/assets')
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to archive asset')
      }
    }
  )

  const handleArchive = () => {
    if (window.confirm('Are you sure you want to archive this asset? This will mark it as disposed.')) {
      deleteMutation.mutate()
    }
  }

  if (isLoading) {
    return <div className="text-center py-12">Loading asset...</div>
  }

  if (!asset) {
    return <div className="text-center py-12">Asset not found</div>
  }

  const canEdit = hasPermission('fleet_manager')
  const canArchive = hasPermission('admin')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate('/assets')} className="btn btn-secondary">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-3xl font-bold text-gray-900">{asset.registration}</h1>
          <span className={`badge ${
            asset.status === 'active' ? 'badge-success' :
            asset.status === 'in_service' ? 'badge-warning' :
            asset.status === 'retired' ? 'badge-gray' :
            'badge-danger'
          }`}>
            {asset.status.replace('_', ' ')}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          {canEdit && (
            <button
              onClick={() => navigate(`/assets/${id}/edit`)}
              className="btn btn-primary flex items-center"
            >
              <Edit size={20} className="mr-2" />
              Edit Asset
            </button>
          )}
          {canArchive && asset.status !== 'disposed' && (
            <button
              onClick={handleArchive}
              className="btn btn-danger flex items-center"
              disabled={deleteMutation.isLoading}
            >
              <Trash2 size={20} className="mr-2" />
              {deleteMutation.isLoading ? 'Archiving...' : 'Archive Asset'}
            </button>
          )}
        </div>
      </div>

      {/* Asset Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Vehicle Information</h2>
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Make</dt>
              <dd className="mt-1 text-sm text-gray-900">{asset.make}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Model</dt>
              <dd className="mt-1 text-sm text-gray-900">{asset.model}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Year</dt>
              <dd className="mt-1 text-sm text-gray-900">{asset.year || '-'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">VIN</dt>
              <dd className="mt-1 text-sm text-gray-900">{asset.vin || '-'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Type</dt>
              <dd className="mt-1 text-sm text-gray-900 capitalize">{asset.asset_type}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Fuel Type</dt>
              <dd className="mt-1 text-sm text-gray-900">{asset.fuel_type || '-'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Current Mileage</dt>
              <dd className="mt-1 text-sm text-gray-900">{asset.current_mileage?.toLocaleString()} mi</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Capacity</dt>
              <dd className="mt-1 text-sm text-gray-900">{asset.capacity || '-'}</dd>
            </div>
          </dl>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assignment & Location</h2>
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-sm font-medium text-gray-500">Department</dt>
              <dd className="mt-1 text-sm text-gray-900">{asset.department || '-'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Cost Center</dt>
              <dd className="mt-1 text-sm text-gray-900">{asset.cost_center || '-'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Assigned To</dt>
              <dd className="mt-1 text-sm text-gray-900">{asset.assigned_to || '-'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Current Location</dt>
              <dd className="mt-1 text-sm text-gray-900">{asset.current_location || '-'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Purchase Date</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {asset.purchase_date ? new Date(asset.purchase_date).toLocaleDateString() : '-'}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Purchase Cost</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {asset.purchase_cost ? `£${parseFloat(asset.purchase_cost).toLocaleString()}` : '-'}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Maintenance Schedules */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Calendar className="mr-2" size={20} />
          Maintenance Schedules
        </h2>
        {asset.maintenance_schedules && asset.maintenance_schedules.length > 0 ? (
          <div className="space-y-3">
            {asset.maintenance_schedules.map((schedule) => (
              <div key={schedule.id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{schedule.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{schedule.description}</p>
                    <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                      {schedule.frequency_days && (
                        <span>Every {schedule.frequency_days} days</span>
                      )}
                      {schedule.frequency_mileage && (
                        <span>Every {schedule.frequency_mileage.toLocaleString()} mi</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      Next Due: {schedule.next_due_date ? 
                        new Date(schedule.next_due_date).toLocaleDateString() : '-'}
                    </p>
                    <span className={`badge mt-2 ${
                      schedule.priority === 'critical' ? 'badge-danger' :
                      schedule.priority === 'high' ? 'badge-warning' :
                      'badge-info'
                    }`}>
                      {schedule.priority}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No maintenance schedules configured</p>
        )}
      </div>

      {/* Recent Job Cards */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Wrench className="mr-2" size={20} />
          Recent Job Cards
        </h2>
        {asset.recent_job_cards && asset.recent_job_cards.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Job Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {asset.recent_job_cards.map((job) => (
                  <tr
                    key={job.id}
                    onClick={() => navigate(`/job-cards/${job.id}`)}
                    className="hover:bg-gray-50 cursor-pointer"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {job.job_number}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {job.title}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${
                        job.status === 'completed' ? 'badge-success' :
                        job.status === 'in_progress' ? 'badge-info' :
                        job.status === 'pending' ? 'badge-warning' :
                        'badge-gray'
                      }`}>
                        {job.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(job.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No job cards found</p>
        )}
      </div>
    </div>
  )
}

export default AssetDetail

