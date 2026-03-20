'use client'

import { useState } from 'react'
import useSWR from 'swr'
import {
  fetchDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  type Department,
} from '@/lib/api'

export default function DepartmentsPage() {
  const { data: departments, mutate } = useSWR('departments', () =>
    fetchDepartments().then((res) => res.data)
  )

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null)
  const [formData, setFormData] = useState({ department_name: '' })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const departmentsList = Array.isArray(departments) ? departments : []

  const openCreateModal = () => {
    setEditingDepartment(null)
    setFormData({ department_name: '' })
    setError(null)
    setIsModalOpen(true)
  }

  const openEditModal = (department: Department) => {
    setEditingDepartment(department)
    setFormData({ department_name: department.department_name })
    setError(null)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingDepartment(null)
    setFormData({ department_name: '' })
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      if (editingDepartment && editingDepartment.department_id) {
        await updateDepartment(editingDepartment.department_id, formData)
      } else {
        await createDepartment(formData)
      }
      await mutate()
      closeModal()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this department?')) return

    setIsLoading(true)
    try {
      await deleteDepartment(id)
      await mutate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete department')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-8 bg-slate-900 min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-green-400 mb-2">Departments</h1>
          <p className="text-gray-400">Manage your organization's departments</p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          Add Department
        </button>
      </div>

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="bg-slate-800 rounded-lg overflow-hidden shadow border border-green-500 border-opacity-20">
        <table className="w-full">
          <thead>
            <tr className="border-b border-green-500 border-opacity-20 bg-slate-700">
              <th className="px-6 py-4 text-left text-sm font-semibold text-green-400">
                Department Name
              </th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-green-400">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {departmentsList.length > 0 ? (
              departmentsList.map((dept: Department) => (
                <tr key={dept.department_id} className="border-b border-slate-700 hover:bg-slate-700 transition">
                  <td className="px-6 py-4 text-sm text-gray-100">{dept.department_name}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openEditModal(dept)}
                      className="text-green-400 hover:text-green-300 mr-4 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => dept.department_id && handleDelete(dept.department_id)}
                      className="text-red-400 hover:text-red-300 transition"
                      disabled={isLoading}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} className="px-6 py-4 text-center text-gray-400">
                  No departments found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-lg p-6 w-full max-w-md border border-green-500 border-opacity-30">
            <h2 className="text-xl font-bold mb-4 text-green-400">
              {editingDepartment ? 'Edit Department' : 'Add Department'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Department Name
                </label>
                <input
                  type="text"
                  value={formData.department_name}
                  onChange={(e) => setFormData({ ...formData, department_name: e.target.value })}
                  className="w-full border border-slate-600 bg-slate-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              {error && (
                <p className="text-red-400 text-sm mb-4">{error}</p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-gray-400 hover:text-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 transition"
                >
                  {isLoading ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
