import axios from 'axios'

// Django backend API URL - ensure this matches your Django server
const API_URL = 'http://127.0.0.1:8000/api'

console.log('[v0] API URL configured as:', API_URL)

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  // Ensure trailing slashes are preserved for Django
  withCredentials: false,
})

// Debug interceptor to log all requests
api.interceptors.request.use(
  (config) => {
    console.log('[v0] Making request to:', config.baseURL + config.url)
    console.log('[v0] Request method:', config.method)
    console.log('[v0] Request data:', config.data)
    return config
  },
  (error) => {
    console.error('[v0] Request error:', error)
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => {
    console.log('[v0] Response received:', response.status)
    return response
  },
  (error) => {
    console.error('[v0] Response error:', error.message)
    if (error.response) {
      console.error('[v0] Error response data:', error.response.data)
    }
    return Promise.reject(error)
  }
)

// Types
export interface Employee {
  employee_id?: number
  name: string
  hire_date: string
  department?: number | null
}

export interface Project {
  project_id?: number
  project_name: string
  start_date: string
  end_date: string
  department?: number | null
  employees?: number[]
}

export interface Department {
  department_id?: number
  department_name: string
}

// Employee CRUD operations
export const fetchEmployees = () => api.get<Employee[]>('/employees/')
export const fetchEmployee = (id: number) => api.get<Employee>(`/employees/${id}/`)
export const createEmployee = (data: Omit<Employee, 'employee_id'>) => api.post<Employee>('/employees/', data)
export const updateEmployee = (id: number, data: Partial<Employee>) => api.put<Employee>(`/employees/${id}/`, data)
export const deleteEmployee = (id: number) => api.delete(`/employees/${id}/`)

// Project CRUD operations
export const fetchProjects = () => api.get<Project[]>('/projects/')
export const fetchProject = (id: number) => api.get<Project>(`/projects/${id}/`)
export const createProject = (data: Omit<Project, 'project_id'>) => api.post<Project>('/projects/', data)
export const updateProject = (id: number, data: Partial<Project>) => api.put<Project>(`/projects/${id}/`, data)
export const deleteProject = (id: number) => api.delete(`/projects/${id}/`)

// Department CRUD operations
export const fetchDepartments = () => api.get<Department[]>('/departments/')
export const fetchDepartment = (id: number) => api.get<Department>(`/departments/${id}/`)
export const createDepartment = (data: Omit<Department, 'department_id'>) => api.post<Department>('/departments/', data)
export const updateDepartment = (id: number, data: Partial<Department>) => api.put<Department>(`/departments/${id}/`, data)
export const deleteDepartment = (id: number) => api.delete(`/departments/${id}/`)

export default api
