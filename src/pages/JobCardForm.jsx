import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { jobCardsAPI } from '../api'
import { ArrowLeft, Save } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const JobCardForm = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasPermission } = useAuth()

  // Fetch metadata for form options
  const { data: metadata, isLoading: metadataLoading } = useQuery(
    ['jobCardMetadata'],
    () => jobCardsAPI.getMetadata().then(res => res),
    { enabled: true }
  )

  const [formData, setFormData] = useState({
    asset_id: '',
    workshop_id: '',
    maintenance_schedule_id: '',
    job_type: 'unplanned',
    title: '',
    description: '',
    reported_issue: '',
    status: 'pending',
    priority: 'medium',
    scheduled_start: '',
    scheduled_end: '',
    estimated_cost: ''
  })

  // Populate form with defaults
  useEffect(() => {
    if (metadata?.defaults) {
      setFormData(prev => ({ ...prev, ...metadata.defaults }))
    }
  }, [metadata])

  const createMutation = useMutation(
    (data) => jobCardsAPI.create(data),
    {
      onSuccess: (response) => {
        toast.success('Job card created successfully')
        queryClient.invalidateQueries('jobCards')
        const jobId = response.data?.id
        if (jobId) {
          navigate(`/job-cards/${jobId}`)
        } else {
          navigate('/job-cards')
        }
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to create job card')
      }
    }
  )

  const handleSubmit = (e) => {
    e.preventDefault()

    const submitData = {
      ...formData,
      asset_id: parseInt(formData.asset_id),
      workshop_id: parseInt(formData.workshop_id),
      maintenance_schedule_id: formData.maintenance_schedule_id ? parseInt(formData.maintenance_schedule_id) : null,
      estimated_cost: formData.estimated_cost ? parseFloat(formData.estimated_cost) : null,
      scheduled_start: formData.scheduled_start || null,
      scheduled_end: formData.scheduled_end || null
    }

    createMutation.mutate(submitData)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  // When asset is selected, auto-fill some fields if linked to maintenance schedule
  const handleAssetChange = (e) => {
    const assetId = parseInt(e.target.value)
    setFormData(prev => ({ ...prev, asset_id: assetId }))

    // Try to find a matching maintenance schedule
    const maintenanceSchedule = metadata?.options?.maintenance_schedules?.find(
      ms => ms.asset_id === assetId
    )
    if (maintenanceSchedule) {
      setFormData(prev => ({
        ...prev,
        maintenance_schedule_id: maintenanceSchedule.id.toString(),
        job_type: 'planned'
      }))
    }
  }

  if (metadataLoading) {
    return <div className="text-center py-12">Loading form...</div>
  }

  const options = metadata?.options || {}
  const workshops = options.workshops || []
  const assets = options.assets || []
  const maintenanceSchedules = options.maintenance_schedules || []

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <button 
          onClick={() => navigate('/job-cards')} 
          className="btn btn-secondary"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Create New Job Card</h1>
        {metadata?.next_job_number && (
          <span className="badge badge-info">Next: {metadata.next_job_number}</span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Job Information */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Job Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Asset *</label>
              <select
                name="asset_id"
                value={formData.asset_id}
                onChange={handleAssetChange}
                className="input"
                required
              >
                <option value="">Select asset</option>
                {assets.map(asset => (
                  <option key={asset.id} value={asset.id}>
                    {asset.registration} - {asset.make} {asset.model}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Workshop *</label>
              <select
                name="workshop_id"
                value={formData.workshop_id}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="">Select workshop</option>
                {workshops.map(workshop => (
                  <option key={workshop.id} value={workshop.id}>
                    {workshop.name} - {workshop.location}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Job Type *</label>
              <select
                name="job_type"
                value={formData.job_type}
                onChange={handleChange}
                className="input"
                required
              >
                {options.job_types?.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="input"
              >
                {options.priorities?.map(priority => (
                  <option key={priority.value} value={priority.value}>{priority.label}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="label">Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="input"
                required
                placeholder="e.g., Routine Service - 10,000 miles"
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="input"
                rows="3"
                placeholder="Detailed description of the work required..."
              />
            </div>
            <div className="md:col-span-2">
              <label className="label">Reported Issue</label>
              <textarea
                name="reported_issue"
                value={formData.reported_issue}
                onChange={handleChange}
                className="input"
                rows="2"
                placeholder="Issues reported by driver/operator..."
              />
            </div>
            <div>
              <label className="label">Link to Maintenance Schedule (Optional)</label>
              <select
                name="maintenance_schedule_id"
                value={formData.maintenance_schedule_id}
                onChange={handleChange}
                className="input"
              >
                <option value="">No schedule linked</option>
                {maintenanceSchedules
                  .filter(ms => !formData.asset_id || ms.asset_id === parseInt(formData.asset_id))
                  .map(schedule => (
                    <option key={schedule.id} value={schedule.id}>
                      {schedule.maintenance_type} - Due: {schedule.next_due_date ? new Date(schedule.next_due_date).toLocaleDateString() : 'N/A'}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="input"
              >
                {options.statuses?.map(status => (
                  <option key={status.value} value={status.value}>{status.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Scheduling & Costs */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Scheduling & Costs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Scheduled Start</label>
              <input
                type="datetime-local"
                name="scheduled_start"
                value={formData.scheduled_start}
                onChange={handleChange}
                className="input"
              />
            </div>
            <div>
              <label className="label">Scheduled End</label>
              <input
                type="datetime-local"
                name="scheduled_end"
                value={formData.scheduled_end}
                onChange={handleChange}
                className="input"
              />
            </div>
            <div>
              <label className="label">Estimated Cost (£)</label>
              <input
                type="number"
                name="estimated_cost"
                value={formData.estimated_cost}
                onChange={handleChange}
                className="input"
                step="0.01"
                min="0"
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/job-cards')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary flex items-center"
            disabled={createMutation.isLoading}
          >
            <Save size={20} className="mr-2" />
            {createMutation.isLoading ? 'Creating...' : 'Create Job Card'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default JobCardForm

