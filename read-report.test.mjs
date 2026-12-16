import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readReport } from './read-report.mjs'
import { reports } from './examples.mjs'
const key = ['sfc','mcp','example'].join('_')
test('one request per report to the fixed destination', async t => {
  const spy = t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(url, 'https://api.stopfakeclicks.com/api/mcp')
    assert.equal(opts.redirect, 'error')
    assert.equal(opts.method, 'POST')
    assert.equal(opts.headers.Authorization, 'Bearer ' + key)
    assert.ok(!opts.body.includes(key))
    const req = JSON.parse(opts.body)
    assert.deepEqual(req, reports('demo')[req.id-1])
    return Response.json({jsonrpc:'2.0', id:req.id, result:{content:[{type:'text',text:'{"demo":true}'}]}})
  })
  for (const [i,r] of reports('demo').entries()) {
    assert.deepEqual(await readReport(r.params.name,i===0?undefined:'demo',key), {demo:true})
  }
  assert.equal(spy.mock.callCount(),4)
})
test('invalid input makes no requests', async t => {
  const spy=t.mock.method(globalThis,'fetch',async()=>{throw new Error()})
  for(const args of [['other','demo',key],['get_guard_status','',key],['get_guard_status','demo',''],['get_agency_summary','demo',key]])
    await assert.rejects(readReport(...args))
  assert.equal(spy.mock.callCount(),0)
})
test('reject failed and mismatched responses', async t=>{
  const replies=[new Response('private',{status:401}), Response.json({jsonrpc:'2.0',id:1,error:{message:'private'}}),
    Response.json({jsonrpc:'2.0',id:2,result:{content:[{type:'text',text:'{}'}]}})]
  t.mock.method(globalThis,'fetch',async()=>replies.shift())
  for(let i=0;i<3;i++) await assert.rejects(readReport('get_agency_summary',undefined,key),e=>!e.message.includes('private'))
})
