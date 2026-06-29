export function getBaseUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, '');
  }

  if (typeof window !== 'undefined') {
    return '';
  }

  return 'http://localhost:3000';
}

export function getPublicApiKey() {
  return process.env.NEXT_PUBLIC_PUBLIC_API_KEY || '';
}

export function getAdminApiKey() {
  return process.env.NEXT_PUBLIC_ADMIN_API_KEY || '';
}
