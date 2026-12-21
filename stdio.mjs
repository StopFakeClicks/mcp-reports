import { createInterface } from 'node:readline'
import { realpathSync } from 'node:fs'
import { readReport } from './read-report.mjs'

const descriptions = {
  get_agency_summary: 'Read the last 7 days across the account. Check coveredDays before comparing costs.',
  get_guard_status: 'Read Account GUARD monitoring status for a site.',
  get_landing_health: 'Read landing page health for a site.',
  get_refund_pack: 'Read 60 days of click evidence for a site. Does not submit a claim.'
}
const tools = Object.entries(descriptions).map(([name, description]) => {
  const account = name === 'get_agency_summary'
  return { name, description, annotations: { readOnlyHint: true },
    inputSchema: { type: 'object', additionalProperties: false,
      properties: account ? {} : { siteId: { type: 'string', minLength: 1 } },
      required: account ? [] : ['siteId'] } }
})
const versions = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)

export async function handle(message, token) {
  const { id, method, params } = message ?? {}
  const validId = typeof id === 'string' || Number.isSafeInteger(id)
  const envelope = { jsonrpc: '2.0', id: validId ? id : null }
  const error = (code, message) => ({ ...envelope, error: { code, message } })
  const reply = result => ({ ...envelope, result })
  if (!object(message) || message.jsonrpc !== '2.0' || typeof method !== 'string')
    return error(-32600, 'Invalid request')
  if (id === undefined) return
  if (!validId) return error(-32600, 'Invalid request ID')
  if (method === 'initialize') return reply({
    protocolVersion: versions.includes(params?.protocolVersion) ? params.protocolVersion : versions[0],
    capabilities: { tools: {} }, serverInfo: { name: 'stopfakeclicks-reports', version: '1.0.0' }
  })
  if (method === 'ping') return reply({})
  if (method === 'tools/list') return reply({ tools })
  if (method !== 'tools/call') return error(-32601, 'Method not found')
  const name = params?.name
  const args = params?.arguments === undefined ? {} : params.arguments
  const account = name === 'get_agency_summary'
  if (!tools.some(t => t.name === name) || !object(args) ||
      (account ? Object.keys(args).length !== 0 :
        Object.keys(args).length !== 1 || typeof args.siteId !== 'string' || !args.siteId.trim()))
    return error(-32602, 'Check the report name and site ID')
  try {
    const data = await readReport(name, args.siteId, token)
    return reply({ content: [{ type: 'text', text: JSON.stringify(data) }] })
  } catch {
    return reply({ isError: true, content: [{ type: 'text',
      text: 'Report unavailable. Check SFC_MCP_TOKEN, site access and the connection.' }] })
  }
}

// Only protocol responses go to stdout. Never echo requests or diagnostics.
function isEntryPoint() {
  if (typeof import.meta.main === 'boolean') return import.meta.main
  // Earlier Node 22 releases resolve ESM symlinks but keep the original argv.
  try {
    return !!process.argv[1] && realpathSync(process.argv[1]) === realpathSync(new URL(import.meta.url))
  } catch {
    return false
  }
}
if (isEntryPoint()) {
  for await (const line of createInterface({ input: process.stdin, crlfDelay: Infinity })) {
    let result
    try {
      result = await handle(JSON.parse(line), process.env.SFC_MCP_TOKEN)
    } catch {
      result = { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }
    }
    if (result) process.stdout.write(JSON.stringify(result) + '\n')
  }
}
