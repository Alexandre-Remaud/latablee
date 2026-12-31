// "/api" when BACKEND_URL is https://example.com/api, "" when the API has its own address
export function getApiPath(backendUrl = process.env.BACKEND_URL): string {
  return backendUrl ? new URL(backendUrl).pathname.replace(/\/+$/, "") : ""
}
