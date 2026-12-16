import { reports } from './examples.mjs'
import { pathToFileURL } from 'node:url'

const endpoint = 'https://api.stopfakeclicks.com/api/mcp'

// One read through stopfakeclicks' existing JSON-RPC endpoint. No redirects,
// automatic retries, external dependencies or credentials in request URLs.
export async function readReport(name, siteId, token) {
  const request = reports(name === 'get_agency_summary' ? 'unused' : siteId)
    .find(r => r.params.name === name)
  if (!request) throw new Error('Choose a supported report')
  if (name === 'get_agency_summary' && siteId !== undefined)
    throw new Error('The agency summary covers the account. Omit the site ID to continue.')
  if (!/^sfc_mcp_[a-zA-Z0-9_-]+$/.test(token ?? ''))
    throw new Error('Set SFC_MCP_TOKEN to a personal report token')
  const response = await fetch(endpoint, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json', Accept: 'application/json',
               Authorization: 'Bearer ' + token },
    body: JSON.stringify(request)
  })
  if (!response.ok) throw new Error('Report unavailable (HTTP ' + response.status + ')')
  const result = await response.json()
  const item = result?.result?.content?.[0]
  if (result?.jsonrpc !== '2.0' || result.id !== request.id || result.error ||
      result.result?.isError || item?.type !== 'text' || typeof item.text !== 'string')
    throw new Error('Unexpected report response')
  return JSON.parse(item.text)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [, , name, siteId, ...extra] = process.argv
    if (extra.length) throw new Error()
    const result = await readReport(name, siteId, process.env.SFC_MCP_TOKEN)
    console.log(JSON.stringify(result, null, 2))
  } catch {
    // Network and parsing errors can include private details.
    console.error('Report unavailable. Check the command, site access and token.')
    process.exitCode = 1
  }
}
