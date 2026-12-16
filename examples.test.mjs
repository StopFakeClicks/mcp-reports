import test from 'node:test'
import assert from 'node:assert/strict'
import {reports,displayCosts} from './examples.mjs'
test('Four different read operations',()=>{
 const list=reports('demo')
 assert.equal(list.length,4)
 assert.deepEqual(list.map(r=>r.params.name),['get_agency_summary','get_guard_status','get_landing_health','get_refund_pack'])
 assert.equal(new Set(list.map(r=>r.id)).size,4)
 assert.ok(list.slice(1).every(r=>r.params.arguments.siteId==='demo'))
 assert.throws(()=>reports(' '))
})
test('Missing is distinct from genuine zero',()=>{
 assert.equal(displayCosts({costs:{amount:null,currency:'GBP',coveredDays:0}},7),'Spend unavailable')
 assert.equal(displayCosts({costs:{amount:0,currency:'GBP',coveredDays:7}},7),'£0.00 · 7/7 days covered')
})
test('Partial coverage stays visible',()=>{
 assert.equal(displayCosts({costs:{amount:32.75,currency:'GBP',coveredDays:4}},7),'£32.75 · 4/7 days covered')
 assert.throws(()=>displayCosts({costs:{amount:12,currency:'GBP',coveredDays:8}},7))
})
