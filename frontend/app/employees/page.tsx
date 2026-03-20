'use client'

import { useState } from 'react'
import useSWR from 'swr'
import {
  fetchEmployees,
  fetchDepartments,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  type Employee,
  type Department,
} from '@/lib/api'

export default function EmployeesPage() {
  const { data: employees, mutate } = useSWR('employees', () =>
    fetchEmployees().then((res) => res.data)
  )
  const { data: departments } = useSWR('departments', () =>
    fetchDepartments().then((res) => res.data)
  )

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null)
  const [formData, setFormData] = useState({ name: '', hire_date: '', department: '' })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const employeesList = Array.isArray(employees) ? employees : []
  const departmentsList = Array.isArray(departments) ? departments : []

  const openCreateModal = () => {
    setEditingEmployee(null)
    setFormData({ name: '', hire_date: '', department: '' })
    setError(null)
    setIsModalOpen(true)
  }

  const openEditModal = (employee: Employee) => {
    setEditingEmployee(employee)
    setFormData({ 
      name: employee.name, 
      hire_date: employee.hire_date,
      department: employee.department ? String(employee.department) : ''
    })
    setError(null)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingEmployee(null)
    setFormData({ name: '', hire_date: '', department: '' })
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const submitData = {
        name: formData.name,
        hire_date: formData.hire_date,
        department: formData.department ? parseInt(formData.department) : null,
      }
      
      console.log('[v0] Submitting employee data:', submitData)
      if (editingEmployee && editingEmployee.employee_id) {
        console.log('[v0] Updating employee ID:', editingEmployee.employee_id)
        await updateEmployee(editingEmployee.employee_id, submitData)
      } else {
        console.log('[v0] Creating new employee')
        const response = await createEmployee(submitData)
        console.log('[v0] Create response:', response)
      }
      await mutate()
      closeModal()
    } catch (err: unknown) {
      console.error('[v0] Error details:', err)
      // Extract more detailed error info from axios error
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosErr = err as { response?: { status: number; data: unknown }; message: string }
        console.error('[v0] Response status:', axiosErr.response?.status)
        console.error('[v0] Response data:', axiosErr.response?.data)
        setError(`Error ${axiosErr.response?.status}: ${JSON.stringify(axiosErr.response?.data) || axiosErr.message}`)
      } else if (err && typeof err === 'object' && 'request' in err) {
        // Request was made but no response received (CORS or network issue)
        console.error('[v0] No response received - likely CORS issue')
        setError('Network Error: Cannot reach Django server. Check CORS settings and ensure Django is running on http://127.0.0.1:8000')
      } else {
        setError(err instanceof Error ? err.message : 'An error occurred')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this employee?')) return

    setIsLoading(true)
    try {
      await deleteEmployee(id)
      await mutate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete employee')
    } finally {
      setIsLoading(false)
    }
  }

  const getDepartmentName = (deptId: number | null | undefined) => {
    if (!deptId) return '-'
    const dept = departmentsList.find((d: Department) => d.department_id === deptId)
    return dept ? dept.department_name : '-'
  }

  return (
    <div className="p-8 min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-green-900">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-green-400 via-blue-400 to-purple-400 bg-clip-text text-transparent drop-shadow-lg animate-gradient-x">Employees</h1>
          <p className="text-gray-300 italic tracking-wide">Manage your organization's employees</p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-2 rounded-xl shadow-lg hover:scale-105 hover:from-green-400 hover:to-blue-400 transition-all duration-200 font-semibold"
        >
          Add Employee
        </button>
      </div>

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="bg-slate-800/80 backdrop-blur-md rounded-2xl overflow-hidden shadow-2xl border border-green-500 border-opacity-30">
        <table className="w-full">
          <thead>
            <tr className="border-b border-green-500 border-opacity-20 bg-slate-700">
              <th className="px-6 py-4 text-left text-sm font-semibold text-green-400">
                Name
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-green-400">
                Department
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-green-400">
                Hire Date
              </th>
              <th className="px-6 py-4 text-right text-sm font-semibold text-green-400">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {employeesList.length > 0 ? (
              employeesList.map((emp: Employee) => (
                <tr key={emp.employee_id} className="border-b border-slate-700 hover:bg-gradient-to-r hover:from-green-900/60 hover:to-blue-900/60 transition-all duration-300 group cursor-pointer">
                  <td className="px-6 py-4 text-sm text-gray-100">{emp.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{getDepartmentName(emp.department)}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{emp.hire_date}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => openEditModal(emp)}
                      className="text-green-400 hover:text-green-300 mr-4 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => emp.employee_id && handleDelete(emp.employee_id)}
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
                <td colSpan={4} className="px-6 py-4 text-center text-gray-400">
                  No employees found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white/10 backdrop-blur-2xl rounded-2xl p-8 w-full max-w-md border border-green-400 border-opacity-40 shadow-2xl animate-fade-in">
            <h2 className="text-xl font-bold mb-4 text-green-400">
              {editingEmployee ? 'Edit Employee' : 'Add Employee'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Only allow letters, spaces, hyphens, and apostrophes
                    if (/^[a-zA-Z\s\-']*$/.test(value)) {
                      setFormData({ ...formData, name: value });
                    }
                  }}
                  className="w-full border border-slate-600 bg-slate-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Hire Date
                </label>
                <input
                  type="date"
                  value={formData.hire_date}
                  onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })}
                  className="w-full border border-slate-600 bg-slate-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Department
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full border border-slate-600 bg-slate-700 text-white rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Select a department</option>
                  {departmentsList.map((dept: Department) => (
                    <option key={dept.department_id} value={String(dept.department_id)}>
                      {dept.department_name}
                    </option>
                  ))}
                </select>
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
