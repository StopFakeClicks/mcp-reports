import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { handle } from './stdio.mjs'

const request = (method, params) => ({ jsonrpc:'2.0', method, id:'check', params })
const key = ['sfc','mcp','example'].join('_')
test('stdio initializes, skips notifications and discovers four tools without credentials', () => {
  const lines = [request('initialize',{protocolVersion:'2025-06-18'}),
    {jsonrpc:'2.0',method:'notifications/initialized'},request('tools/list'),request('ping')]
  const child = spawnSync(process.execPath,['stdio.mjs'],{cwd:new URL('.',import.meta.url),
    env:{},input:lines.map(v=>JSON.stringify(v)).join('\n')+'\n{\n',encoding:'utf8'})
  assert.equal(child.status,0)
  assert.equal(child.stderr,'')
  const output = child.stdout.trim().split('\n').map(s=>JSON.parse(s))
  assert.equal(output.length,4)
  assert.equal(output[0].result.protocolVersion,'2025-06-18')
  assert.equal(output[1].result.tools.length,4)
  assert.deepEqual(output[2].result,{})
  assert.equal(output[3].error.code,-32700)
})
test('only four exact read calls reach the existing client, no tokens in output',async t=>{
  const spy = t.mock.method(globalThis,'fetch',async(url, options)=>{
    assert.equal(url,'https://api.stopfakeclicks.com/api/mcp')
    const {id,params}=JSON.parse(options.body)
    return Response.json({jsonrpc:'2.0',id,result:{content:[{type:'text',text:JSON.stringify(params)}]}})
  })
  const call = (name,args)=>handle(request('tools/call',{name,arguments:args}),key)
  for(const name of ['get_guard_status','get_landing_health','get_refund_pack','get_agency_summary']){
    const result = await call(name,name==='get_agency_summary'?{}:{siteId:'example'})
    assert.equal(JSON.parse(result.result.content[0].text).name,name)
    assert.equal(result.id,'check')
    assert.ok(!JSON.stringify(result).includes(key))
  }
  for(const [name,args] of [['delete',{}],['get_guard_status',{}],['get_guard_status',{siteId:'abc',url:'other'}],['get_agency_summary',{siteId:'abc'}]])
    assert.equal((await call(name,args)).error.code,-32602)
  assert.equal(spy.mock.callCount(),4)
  spy.mock.mockImplementation(async()=>{throw new Error(key)})
  const failure=await call('get_agency_summary',{})
  assert.equal(failure.result.isError,true)
  assert.ok(!JSON.stringify(failure).includes(key))
})
