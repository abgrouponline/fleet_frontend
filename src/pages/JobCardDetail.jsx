import { useQuery } from 'react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { jobCardsAPI } from '../api'
import { ArrowLeft } from 'lucide-react'

const JobCardDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: job, isLoading } = useQuery(
    ['jobCard', id],
    () => jobCardsAPI.getOne(id).then(res => res.data)
  )

  if (isLoading) {
    return <div className="text-center py-12">Loading job card...</div>
  }

  if (!job) {
    return <div className="text-center py-12">Job card not found</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button onClick={() => navigate('/job-cards')} className="btn btn-secondary">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-3xl font-bold text-gray-900">{job.job_number}</h1>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Job Details */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Job Information</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-gray-500">Title</dt>
              <dd className="mt-1 text-sm text-gray-900">{job.title}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Asset</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {job.asset?.registration} - {job.asset?.make} {job.asset?.model}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Workshop</dt>
              <dd className="mt-1 text-sm text-gray-900">{job.workshop?.name}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Type</dt>
              <dd className="mt-1 text-sm text-gray-900 capitalize">{job.job_type}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Description</dt>
              <dd className="mt-1 text-sm text-gray-900">{job.description || '-'}</dd>
            </div>
            {job.reported_issue && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Reported Issue</dt>
                <dd className="mt-1 text-sm text-gray-900">{job.reported_issue}</dd>
              </div>
            )}
          </dl>
        </div>

        {/* Scheduling & Costs */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Scheduling & Costs</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-gray-500">Created</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {new Date(job.created_at).toLocaleString()}
              </dd>
            </div>
            {job.actual_start && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Started</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {new Date(job.actual_start).toLocaleString()}
                </dd>
              </div>
            )}
            {job.completed_at && (
              <div>
                <dt className="text-sm font-medium text-gray-500">Completed</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {new Date(job.completed_at).toLocaleString()}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-sm font-medium text-gray-500">Labor Cost</dt>
              <dd className="mt-1 text-sm text-gray-900">
                £{(job.labor_cost || 0).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Parts Cost</dt>
              <dd className="mt-1 text-sm text-gray-900">
                £{(job.parts_cost || 0).toLocaleString()}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Total Cost</dt>
              <dd className="mt-1 text-lg font-semibold text-gray-900">
                £{(job.actual_cost || 0).toLocaleString()}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Work Performed */}
      {(job.diagnosis || job.work_performed) && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Work Details</h2>
          {job.diagnosis && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Diagnosis</h3>
              <p className="text-sm text-gray-900">{job.diagnosis}</p>
            </div>
          )}
          {job.work_performed && (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">Work Performed</h3>
              <p className="text-sm text-gray-900">{job.work_performed}</p>
            </div>
          )}
        </div>
      )}

      {/* Labor Entries */}
      {job.labor_entries && job.labor_entries.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Labor</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Technician
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Hours
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Cost
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {job.labor_entries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {entry.technician_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(entry.work_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {entry.hours_worked} hrs
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      £{(entry.total_cost || 0).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Parts Used */}
      {job.parts_used && job.parts_used.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Parts Used</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Part Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Quantity
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Unit Cost
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {job.parts_used.map((part) => (
                  <tr key={part.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {part.part_number}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {part.part_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {part.quantity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      £{(part.unit_cost || 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      £{(part.total_cost || 0).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default JobCardDetail

