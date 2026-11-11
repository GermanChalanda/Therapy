/**
 * Cliente HTTP mínimo para la API de Django.
 *
 * - Sesión por cookie (httpOnly) en el mismo origen: en desarrollo, Vite
 *   reenvía /api al backend (ver vite.config.ts).
 * - Las peticiones que modifican datos llevan el header X-CSRFToken.
 */

export class ApiError extends Error {
  readonly status: number
  readonly data: unknown

  constructor(status: number, data: unknown) {
    super(ApiError.messageFrom(status, data))
    this.status = status
    this.data = data
  }

  /** Errores de validación por campo, como los devuelve DRF. */
  get fieldErrors(): Record<string, string[]> {
    if (this.data && typeof this.data === 'object' && !Array.isArray(this.data)) {
      return this.data as Record<string, string[]>
    }
    return {}
  }

  private static messageFrom(status: number, data: unknown): string {
    if (data && typeof data === 'object' && 'detail' in data) {
      return String((data as { detail: unknown }).detail)
    }
    if (status === 0) return 'Sin conexión con el servidor.'
    return `Error ${status}`
  }
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]) : null
}

let csrfReady: Promise<void> | null = null

/** Pide la cookie csrftoken una vez por carga de la app. */
export function ensureCsrf(): Promise<void> {
  if (getCookie('csrftoken')) return Promise.resolve()
  csrfReady ??= fetch('/api/auth/csrf/', { credentials: 'same-origin' }).then(() => undefined)
  return csrfReady
}

type Query = Record<string, string | number | boolean | undefined | null>

export interface RequestOptions {
  query?: Query
  body?: unknown
  signal?: AbortSignal
}

export async function request<T>(
  method: string,
  path: string,
  { query, body, signal }: RequestOptions = {},
): Promise<T> {
  const url = new URL(`/api${path}`, window.location.origin)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value))
    }
  }

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (!SAFE_METHODS.has(method)) {
    await ensureCsrf()
    headers['X-CSRFToken'] = getCookie('csrftoken') ?? ''
  }

  let res: Response
  try {
    res = await fetch(url, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err
    throw new ApiError(0, null)
  }

  if (res.status === 204) return undefined as T
  const data = res.headers.get('content-type')?.includes('application/json')
    ? await res.json()
    : null
  if (!res.ok) throw new ApiError(res.status, data)
  return data as T
}

export const api = {
  get: <T>(path: string, opts?: RequestOptions) => request<T>('GET', path, opts),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, { body }),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, { body }),
  delete: <T = void>(path: string) => request<T>('DELETE', path),
}
