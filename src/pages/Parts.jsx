import { useState } from 'react'
import { useQuery } from 'react-query'
import { partsAPI } from '../api'
import { Search, AlertTriangle } from 'lucide-react'

const Parts = () => {
  const [search, setSearch] = useState('')
  const [showLowStock, setShowLowStock] = useState(false)
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery(
    ['parts', page, search, showLowStock],
    () => {
      if (showLowStock) {
        return partsAPI.getLowStock().then(res => ({ parts: res.data, total: res.data.length }))
      }
      return partsAPI.getAll({ page, search }).then(res => res.data)
    },
    { keepPreviousData: true }
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Parts Inventory</h1>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Part number or name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pl-10"
              />
            </div>
          </div>
          <div>
            <label className="label">Filter</label>
            <button
              onClick={() => setShowLowStock(!showLowStock)}
              className={`btn w-full ${showLowStock ? 'btn-primary' : 'btn-secondary'}`}
            >
              {showLowStock ? 'Showing Low Stock Only' : 'Show Low Stock Only'}
            </button>
          </div>
        </div>
      </div>

      {/* Parts Table */}
      <div className="card">
        {isLoading ? (
          <div className="text-center py-12">Loading parts...</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Part Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Supplier
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stock
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Unit Cost
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data?.parts?.map((part) => (
                    <tr key={part.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{part.part_number}</div>
                        {part.supplier_part_number && (
                          <div className="text-xs text-gray-500">
                            Supplier: {part.supplier_part_number}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">{part.name}</div>
                        {part.description && (
                          <div className="text-xs text-gray-500">{part.description}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {part.category || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {part.supplier_name || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{part.quantity_in_stock}</div>
                        <div className="text-xs text-gray-500">
                          Reorder at: {part.reorder_level}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {part.unit_cost ? `£${parseFloat(part.unit_cost).toFixed(2)}` : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {part.needs_reorder ? (
                          <div className="flex items-center text-red-600">
                            <AlertTriangle size={16} className="mr-1" />
                            <span className="text-sm font-medium">Low Stock</span>
                          </div>
                        ) : (
                          <span className="badge badge-success">In Stock</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {(!data?.parts || data.parts.length === 0) && (
              <p className="text-center py-8 text-gray-500">No parts found</p>
            )}

            {/* Pagination */}
            {data && data.pages > 1 && !showLowStock && (
              <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
                <div className="text-sm text-gray-700">
                  Page {data.current_page} of {data.pages} ({data.total} total)
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="btn btn-secondary"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(data.pages, p + 1))}
                    disabled={page === data.pages}
                    className="btn btn-secondary"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Parts

