import { useQuery } from 'react-query'
import { workshopsAPI } from '../api'
import { Building2, Users, Wrench } from 'lucide-react'

const Workshops = () => {
  const { data: workshops, isLoading } = useQuery(
    'workshops',
    () => workshopsAPI.getAll().then(res => res.data)
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Workshops</h1>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading workshops...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workshops?.map((workshop) => (
            <div key={workshop.id} className="card hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="bg-primary-100 p-3 rounded-lg">
                    <Building2 className="h-6 w-6 text-primary-600" />
                  </div>
                  <div className="ml-3">
                    <h2 className="text-lg font-semibold text-gray-900">{workshop.name}</h2>
                    <p className="text-sm text-gray-500">{workshop.location}</p>
                  </div>
                </div>
                <span className={`badge ${workshop.is_active ? 'badge-success' : 'badge-gray'}`}>
                  {workshop.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center text-gray-600">
                    <Wrench size={18} className="mr-2" />
                    <span className="text-sm">Capacity</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{workshop.capacity} bays</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center text-gray-600">
                    <Users size={18} className="mr-2" />
                    <span className="text-sm">Staff</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {workshop.staff_count || 0} members
                  </span>
                </div>

                {workshop.active_jobs !== undefined && (
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Utilization</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {workshop.utilization}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          workshop.utilization > 80 ? 'bg-red-500' :
                          workshop.utilization > 60 ? 'bg-yellow-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(workshop.utilization, 100)}%` }}
                      />
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {workshop.active_jobs} active jobs
                    </div>
                  </div>
                )}

                {workshop.specializations && (
                  <div className="pt-3 border-t border-gray-200">
                    <p className="text-xs font-medium text-gray-500 mb-2">Specializations</p>
                    <p className="text-sm text-gray-900">{workshop.specializations}</p>
                  </div>
                )}

                {(workshop.contact_phone || workshop.contact_email) && (
                  <div className="pt-3 border-t border-gray-200">
                    <p className="text-xs font-medium text-gray-500 mb-2">Contact</p>
                    {workshop.contact_phone && (
                      <p className="text-sm text-gray-900">{workshop.contact_phone}</p>
                    )}
                    {workshop.contact_email && (
                      <p className="text-sm text-gray-900">{workshop.contact_email}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {workshops && workshops.length === 0 && (
        <div className="card text-center py-12">
          <p className="text-gray-500">No workshops found</p>
        </div>
      )}
    </div>
  )
}

export default Workshops

