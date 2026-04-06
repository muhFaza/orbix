'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import api from '@/lib/api'
import type { AxiosRequestConfig } from 'axios'

interface UseApiState<T> {
  data: T | null
  error: string | null
  isLoading: boolean
}

interface UseApiReturn<T> extends UseApiState<T> {
  refetch: () => Promise<void>
}

export function useApi<T>(
  url: string,
  config?: AxiosRequestConfig
): UseApiReturn<T> {
  const configRef = useRef(config)
  configRef.current = config

  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    error: null,
    isLoading: !!url,
  })

  const fetchData = useCallback(async () => {
    if (!url) {
      setState({ data: null, error: null, isLoading: false })
      return
    }
    setState({ data: null, isLoading: true, error: null })
    try {
      const { data } = await api.get<T>(url, configRef.current)
      setState({ data, error: null, isLoading: false })
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'An unexpected error occurred'
      setState({ data: null, error: message, isLoading: false })
    }
  }, [url])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return { ...state, refetch: fetchData }
}

export function useMutation<TData, TBody = unknown>(
  method: 'post' | 'put' | 'patch' | 'delete' = 'post'
) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const mutate = useCallback(
    async (url: string, body?: TBody): Promise<TData> => {
      setIsLoading(true)
      setError(null)
      try {
        const { data } = await api[method]<TData>(url, body)
        return data
      } catch (err: unknown) {
        let message = 'An unexpected error occurred'
        if (err && typeof err === 'object' && 'response' in err) {
          const resp = (err as { response?: { data?: Record<string, unknown> } }).response
          const data = resp?.data
          if (data) {
            if (typeof data.detail === 'string') {
              message = data.detail
            } else {
              const fieldErrors = Object.entries(data)
                .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
                .join('; ')
              if (fieldErrors) message = fieldErrors
            }
          }
        } else if (err instanceof Error) {
          message = err.message
        }
        setError(message)
        throw err
      } finally {
        setIsLoading(false)
      }
    },
    [method]
  )

  return { mutate, isLoading, error }
}
