import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { assetsAPI } from '../api'
import { ArrowLeft, Save, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const AssetForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasPermission } = useAuth()
  const isEditMode = !!id

  // Fetch metadata for form options
  const { data: metadata, isLoading: metadataLoading } = useQuery(
    ['assetMetadata'],
    () => assetsAPI.getMetadata(),
    { enabled: !isEditMode }
  )

  // Fetch existing asset for edit mode
  const { data: existingAsset, isLoading: assetLoading } = useQuery(
    ['asset', id],
    () => assetsAPI.getOne(id).then(res => res.data),
    { enabled: isEditMode }
  )

  const [formData, setFormData] = useState({
    registration: '',
    asset_type: 'vehicle',
    make: '',
    model: '',
    year: '',
    vin: '',
    status: 'active',
    current_mileage: 0,
    fuel_type: '',
    capacity: '',
    purchase_date: '',
    purchase_cost: '',
    current_value: '',
    cost_center: '',
    department: '',
    current_location: '',
    assigned_to: '',
    home_workshop_id: ''
  })

  // Populate form when editing
  useEffect(() => {
    if (existingAsset) {
      setFormData({
        registration: existingAsset.registration || '',
        asset_type: existingAsset.asset_type || 'vehicle',
        make: existingAsset.make || '',
        model: existingAsset.model || '',
        year: existingAsset.year || '',
        vin: existingAsset.vin || '',
        status: existingAsset.status || 'active',
        current_mileage: existingAsset.current_mileage || 0,
        fuel_type: existingAsset.fuel_type || '',
        capacity: existingAsset.capacity || '',
        purchase_date: existingAsset.purchase_date ? existingAsset.purchase_date.split('T')[0] : '',
        purchase_cost: existingAsset.purchase_cost || '',
        current_value: existingAsset.current_value || '',
        cost_center: existingAsset.cost_center || '',
        department: existingAsset.department || '',
        current_location: existingAsset.current_location || '',
        assigned_to: existingAsset.assigned_to || '',
        home_workshop_id: existingAsset.home_workshop_id || ''
      })
    } else if (metadata?.defaults) {
      setFormData(prev => ({ ...prev, ...metadata.defaults }))
    }
  }, [existingAsset, metadata])

  const createMutation = useMutation(
    (data) => assetsAPI.create(data),
    {
      onSuccess: () => {
        toast.success('Asset created successfully')
        queryClient.invalidateQueries('assets')
        navigate('/assets')
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to create asset')
      }
    }
  )

  const updateMutation = useMutation(
    (data) => assetsAPI.update(id, data),
    {
      onSuccess: () => {
        toast.success('Asset updated successfully')
        queryClient.invalidateQueries(['asset', id])
        queryClient.invalidateQueries('assets')
        navigate(`/assets/${id}`)
      },
      onError: (error) => {
        toast.error(error.response?.data?.error || 'Failed to update asset')
      }
    }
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

  const handleSubmit = (e) => {
    e.preventDefault()

    const submitData = {
      ...formData,
      year: formData.year ? parseInt(formData.year) : null,
      current_mileage: parseInt(formData.current_mileage) || 0,
      purchase_cost: formData.purchase_cost ? parseFloat(formData.purchase_cost) : null,
      current_value: formData.current_value ? parseFloat(formData.current_value) : null,
      purchase_date: formData.purchase_date || null,
      home_workshop_id: formData.home_workshop_id ? parseInt(formData.home_workshop_id) : null
    }

    if (isEditMode) {
      updateMutation.mutate(submitData)
    } else {
      createMutation.mutate(submitData)
    }
  }

  const handleArchive = () => {
    if (window.confirm('Are you sure you want to archive this asset? This will mark it as disposed.')) {
      deleteMutation.mutate()
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  if ((isEditMode && assetLoading) || (!isEditMode && metadataLoading)) {
    return <div className="text-center py-12">Loading...</div>
  }

  const options = metadata?.options || {}
  const workshops = options.workshops || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate(isEditMode ? `/assets/${id}` : '/assets')} 
            className="btn btn-secondary"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditMode ? 'Edit Asset' : 'Create New Asset'}
          </h1>
        </div>
        {isEditMode && hasPermission('admin') && (
          <button
            onClick={handleArchive}
            className="btn btn-danger flex items-center"
            disabled={deleteMutation.isLoading}
          >
            <Trash2 size={20} className="mr-2" />
            Archive Asset
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Registration *</label>
              <input
                type="text"
                name="registration"
                value={formData.registration}
                onChange={handleChange}
                className="input"
                required
                disabled={isEditMode}
              />
            </div>
            <div>
              <label className="label">Asset Type *</label>
              <select
                name="asset_type"
                value={formData.asset_type}
                onChange={handleChange}
                className="input"
                required
              >
                {options.asset_types?.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Make *</label>
              <input
                type="text"
                name="make"
                value={formData.make}
                onChange={handleChange}
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">Model *</label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">Year</label>
              <input
                type="number"
                name="year"
                value={formData.year}
                onChange={handleChange}
                className="input"
                min="1900"
                max={new Date().getFullYear() + 1}
              />
            </div>
            <div>
              <label className="label">VIN</label>
              <input
                type="text"
                name="vin"
                value={formData.vin}
                onChange={handleChange}
                className="input"
              />
            </div>
            <div>
              <label className="label">Fuel Type</label>
              <select
                name="fuel_type"
                value={formData.fuel_type}
                onChange={handleChange}
                className="input"
              >
                <option value="">Select fuel type</option>
                {options.fuel_types?.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Capacity</label>
              <input
                type="text"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                className="input"
                placeholder="e.g., 5 seats, 2.5 tons"
              />
            </div>
          </div>
        </div>

        {/* Status & Operational Details */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Status & Operational Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            <div>
              <label className="label">Current Mileage</label>
              <input
                type="number"
                name="current_mileage"
                value={formData.current_mileage}
                onChange={handleChange}
                className="input"
                min="0"
              />
            </div>
            <div>
              <label className="label">Home Workshop</label>
              <select
                name="home_workshop_id"
                value={formData.home_workshop_id}
                onChange={handleChange}
                className="input"
              >
                <option value="">No workshop assigned</option>
                {workshops.map(workshop => (
                  <option key={workshop.id} value={workshop.id}>
                    {workshop.name} - {workshop.location}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Current Location</label>
              <input
                type="text"
                name="current_location"
                value={formData.current_location}
                onChange={handleChange}
                className="input"
              />
            </div>
          </div>
        </div>

        {/* Assignment & Financial */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assignment & Financial</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Department</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                className="input"
                list="departments"
              />
              {options.departments && options.departments.length > 0 && (
                <datalist id="departments">
                  {options.departments.map((dept, idx) => (
                    <option key={idx} value={dept} />
                  ))}
                </datalist>
              )}
            </div>
            <div>
              <label className="label">Cost Center</label>
              <input
                type="text"
                name="cost_center"
                value={formData.cost_center}
                onChange={handleChange}
                className="input"
                list="costCenters"
              />
              {options.cost_centers && options.cost_centers.length > 0 && (
                <datalist id="costCenters">
                  {options.cost_centers.map((cc, idx) => (
                    <option key={idx} value={cc} />
                  ))}
                </datalist>
              )}
            </div>
            <div>
              <label className="label">Assigned To</label>
              <input
                type="text"
                name="assigned_to"
                value={formData.assigned_to}
                onChange={handleChange}
                className="input"
              />
            </div>
            <div>
              <label className="label">Purchase Date</label>
              <input
                type="date"
                name="purchase_date"
                value={formData.purchase_date}
                onChange={handleChange}
                className="input"
              />
            </div>
            <div>
              <label className="label">Purchase Cost (£)</label>
              <input
                type="number"
                name="purchase_cost"
                value={formData.purchase_cost}
                onChange={handleChange}
                className="input"
                step="0.01"
                min="0"
              />
            </div>
            <div>
              <label className="label">Current Value (£)</label>
              <input
                type="number"
                name="current_value"
                value={formData.current_value}
                onChange={handleChange}
                className="input"
                step="0.01"
                min="0"
              />
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate(isEditMode ? `/assets/${id}` : '/assets')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary flex items-center"
            disabled={createMutation.isLoading || updateMutation.isLoading}
          >
            <Save size={20} className="mr-2" />
            {createMutation.isLoading || updateMutation.isLoading ? 'Saving...' : 'Save Asset'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default AssetForm

