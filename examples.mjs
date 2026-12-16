// Offline example. No network, credentials, or customer data.
import { pathToFileURL } from 'node:url'
export function reports(siteId) {
  if(typeof siteId !== 'string' || !siteId.trim()) throw new TypeError('Expected a site ID')
  return [
    ['get_agency_summary',{rangeDays:7}],
    ['get_guard_status',{siteId}],
    ['get_landing_health',{siteId}],
    ['get_refund_pack',{siteId,days:60}]
  ].map(([name,args],i)=>({jsonrpc:'2.0', id:i+1, method:'tools/call', params:{name,arguments:args}}))
}
export function displayCosts(site, days) {
  const c=site?.costs
  if(!c || !Number.isFinite(c.amount) || !c.currency || !(c.coveredDays>0)) return 'Spend unavailable'
  if(c.coveredDays>days || !Number.isInteger(c.coveredDays)) throw new RangeError('Check reporting period')
  return new Intl.NumberFormat('en-GB',{style:'currency',currency:c.currency}).format(c.amount)
    + ' · '+c.coveredDays+'/'+days+' days covered'
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(reports('demo-site'),null,2))
  for (const costs of [{amount:null,coveredDays:0},{amount:0,coveredDays:7,currency:'GBP'},{amount:32.75,coveredDays:4,currency:'GBP'}]) {
    console.log(displayCosts({costs},7))
  }
}
