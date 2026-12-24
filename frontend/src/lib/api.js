import axios from 'axios'

export const backendUrl = (import.meta.env.VITE_BACKEND_URL ?? '').replace(/\/$/, '')

export const api = axios.create({ baseURL: backendUrl, withCredentials: true })

export const errorMessage = (error, fallback) => error.response?.data?.message || fallback
