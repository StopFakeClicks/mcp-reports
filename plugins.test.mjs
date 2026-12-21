import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('.', import.meta.url))
const json = name => JSON.parse(readFileSync(join(root, name), 'utf8'))
const gemini = json('gemini-extension.json')
const plugin = json('plugin.json')
const agy = json('mcp_config.json').mcpServers.reports

test('both plugins use a prompted account token and one local server', () => {
  assert.equal(plugin.name, 'stopfakeclicks')
  assert.equal(plugin.name, gemini.name)
  assert.equal(plugin.version, gemini.version)
  assert.ok(readFileSync(join(root, plugin.logo)).length)
  assert.equal(gemini.settings[0].sensitive, true)
  assert.equal(gemini.settings[0].envVar, 'SFC_MCP_TOKEN')
  assert.equal(agy.variables[0].name, 'SFC_MCP_TOKEN')
  assert.deepEqual(agy.env, { SFC_MCP_TOKEN: '${SFC_MCP_TOKEN}' })
  assert.deepEqual(Object.keys(gemini.mcpServers), ['stopfakeclicks'])
  assert.deepEqual(Object.keys(json('mcp_config.json').mcpServers), ['reports'])
})

for (const [label, config, variable] of [
  ['Gemini CLI', gemini.mcpServers.stopfakeclicks, '${extensionPath}'],
  ['Antigravity', agy, '${PLUGIN_ROOT}']
]) {
  test(label + ' starts through a linked folder and discovers four read-only tools', t => {
    const dir = mkdtempSync(join(tmpdir(), 'sfc-plugin-'))
    t.after(() => rmSync(dir, { recursive: true, force: true }))
    const path = join(dir, 'linked folder')
    symlinkSync(root, path, 'junction')
    assert.equal(config.command, 'node')
    assert.deepEqual(config.args, [variable + '/stdio.mjs'])
    const input = [
      { jsonrpc:'2.0', id:1, method:'initialize', params:{protocolVersion:'2025-06-18'} },
      { jsonrpc:'2.0', method:'notifications/initialized' },
      { jsonrpc:'2.0', id:2, method:'tools/list' },
      { jsonrpc:'2.0', id:3, method:'tools/call', params:{name:'get_agency_summary',arguments:{}} }
    ].map(row => JSON.stringify(row)).join('\n') + '\n'
    const result = spawnSync(process.execPath, config.args.map(arg => arg.replace(variable, path)),
      { env:{}, cwd:dir, input, encoding:'utf8', timeout:5000 })
    assert.equal(result.status, 0)
    assert.equal(result.stderr, '')
    const messages = result.stdout.trim().split('\n').map(line => JSON.parse(line))
    assert.equal(messages.length, 3)
    assert.equal(messages[0].result.serverInfo.version, plugin.version)
    assert.equal(messages[1].result.tools.length, 4)
    assert.ok(messages[1].result.tools.every(tool => tool.annotations.readOnlyHint))
    assert.equal(messages[2].result.isError, true)
  })
}
