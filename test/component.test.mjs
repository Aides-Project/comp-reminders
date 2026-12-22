import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import manifest from '../component/component.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import sample from './preview.json' with {type:'json'}

const load = path => readFileSync(new URL('../component/'+path,import.meta.url),'utf8')
const connector = JSON.parse(load(manifest.connectors[0].entry))
const view = JSON.parse(load(manifest.views[0].entry))
const mutation = name => view.actions.find(op=>op.id===name).input

test('Both locales cover the native page and its controls',()=>{
  assert.equal(view.presentationVersion,4)
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for (const [,key] of JSON.stringify(view).matchAll(/@l10n:([.a-zA-Z0-9_-]+)/g)) assert.ok(en[key] && zh[key])
})
test('Only user actions change records and preserve observed versions',()=>{
  assert.equal(mutation('edit').revision,'$data.rows.revision')
  assert.equal(mutation('edit').records[0].version,'$row.version')
  assert.equal(mutation('delete').version,'$row.version')
  for (const ref of view.dataSources) assert.deepEqual(connector.operations.find(op=>op.id===ref.operation).effects,['read'])
})
test('Only pending reminders are scheduled at their own time and zone',()=>{
  const rule=connector.notices[0]
  assert.deepEqual(rule.when,{status:'pending'})
  assert.deepEqual([rule.dateField,rule.timeField,rule.zoneField],['date','time','zone'])
  assert.deepEqual(view.layout.at(-1).children.find(n=>n.initialField==='status').options,['pending','done','cancelled'])
  assert.equal(view.layout.at(-1).columns.zone.detail,undefined)
  assert.equal(sample.rows.items[0].zone,'Europe/London')
})
