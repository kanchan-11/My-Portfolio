const configuredBasePath = import.meta.env.BASE_URL || '/'

export const SITE_BASE_PATH = configuredBasePath.replace(/\/$/, '')

export function withSiteBasePath(path: string): string {
  if (!path || /^(https?:|mailto:|tel:|#|data:|javascript:)/i.test(path)) return path
  if (!SITE_BASE_PATH || path === SITE_BASE_PATH || path.startsWith(`${SITE_BASE_PATH}/`)) return path
  return `${SITE_BASE_PATH}${path.startsWith('/') ? path : `/${path}`}`
}

export function stripSiteBasePath(pathname: string): string {
  if (SITE_BASE_PATH && (pathname === SITE_BASE_PATH || pathname.startsWith(`${SITE_BASE_PATH}/`))) {
    return pathname.slice(SITE_BASE_PATH.length) || '/'
  }
  return pathname || '/'
}
