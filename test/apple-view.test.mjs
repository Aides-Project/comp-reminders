import { test } from 'node:test'
import assert from 'node:assert/strict'
import manifest from '../component/component.json' with { type:'json' }
import page from '../component/views/apple-reminders.json' with { type:'json' }
import en from '../component/locales/en.json' with { type:'json' }
import zh from '../component/locales/zh-Hans.json' with { type:'json' }
import preview from './apple-preview.json' with { type:'json' }
import cases from './fixtures/contracts-apple.json' with { type:'json' }

const [timed, dateOnly] = preview.system.items
const done = cases.find(c => c.operation === 'complete' && c.expect === 'accept').output.items[0]
const table = page.layout.find(n => n.type === 'list')
const flatten = nodes => nodes.flatMap(node => [node, ...flatten(node.children ?? [])])
const editors = flatten(table.children).filter(n => n.initialField)

function select(row) {
  return {...page.state, ...Object.fromEntries(editors.map(n => [n.id, row[n.initialField]]))}
}
function enabled(row) {
  const state = select(row)
  const visit = nodes => nodes.flatMap(n =>
    n.visibleWhen && !state[n.visibleWhen] ? [] : n.type === 'button' ? [n.action] : visit(n.children ?? []))
  return visit(table.children)
}
function request(action, row, state = row ? select(row) : page.state) {
  const ref = [...page.dataSources, ...page.actions].find(a => a.id === action)
  const result = {}
  for (const [key, text] of Object.entries(ref.input)) {
    if (typeof text !== 'string') { result[key] = text; continue }
    const [scope, field] = text.split('.')
    result[key] = (scope === '$row' ? row : state)[field]
    assert.notEqual(result[key], undefined, key)
  }
  return result
}

test('The two sources never share a view grant, action or local record reference', () => {
  assert.deepEqual(manifest.views.map(v => v.requires), [['connector:reminders'], ['connector:apple-reminders']])
  assert.equal(page.presentationVersion, 4)
  assert.equal(table.reference, undefined)
  assert.ok(page.layout.some(n => n.type === 'binding' && !n.id))
  assert.deepEqual(page.dataSources.map(s => s.operation), ['list'])
  assert.deepEqual(new Set(page.actions.map(a => a.operation)), new Set(['create','get','update','complete','reopen','delete']))
  for (const [,key] of JSON.stringify(page).matchAll(/@l10n:([.a-zA-Z0-9_-]+)/g)) assert.ok(en[key] && zh[key], key)
})

test('Filter pending, done or all from the chosen list, including an empty title search', () => {
  const filter = flatten(page.layout).find(n => n.id === 'status')
  assert.deepEqual(filter.options, ['pending','done','all'])
  assert.deepEqual(request('system'), {status:'pending', search:'', offset:0, limit:50})
  assert.deepEqual(request('system', null, {status:'done', search:'复习', offset:50}),
    {status:'done', search:'复习', offset:50, limit:50})
})

test('Time, zone and alarm stay empty for a date-only entry. An unscheduled entry gains no implicit due time.', () => {
  const draft = {'new-title':'Return books'}
  const empty = request('create', null, {...page.state, ...draft})
  assert.equal(empty.date, '')
  const created = request('create', null, {...page.state, ...draft, 'new-date':'2028-02-29'})
  for (const value of [empty, created, request('reschedule', dateOnly)]) {
    assert.deepEqual([value.time, value.zone, value.alarm, value.minutesBefore], ['', '', '', -1])
  }
  assert.equal(created.date, dateOnly.date)
  const schedule = request('reschedule', timed)
  assert.deepEqual([schedule.date, schedule.time, schedule.zone, schedule.minutesBefore, schedule.frequency, schedule.interval],
    ['2028-02-29','09:00','Asia/Shanghai',15,'weekly',2])
})

test('Row changes preserve original target identity even if title and displayed state change', () => {
  for (const action of ['rename','reschedule','complete','reopen','delete']) {
    const row = action === 'reopen' ? done : timed
    const changed = request(action, row, {...select(row), 'edit-title':'Updated', id:'other', revision:'stale'})
    assert.deepEqual([changed.id, changed.revision, changed.expectedTitle], [row.id, row.revision, row.title])
    if (action === 'rename') {
      assert.equal(changed.title, 'Updated')
      assert.deepEqual(Object.keys(changed).sort(), ['expectedTitle','id','priority','revision','title'])
    }
  }
  assert.deepEqual(request('get', timed), {id:timed.id})
})

test('Only offer valid completion transitions and keep complex schedules out of the form', () => {
  assert.deepEqual(enabled(timed), ['complete','get','rename','reschedule','delete'])
  assert.deepEqual(enabled(done), ['reopen','get','rename','reschedule','delete'])
  assert.deepEqual(enabled({...done, complex:true, simple:false}), ['reopen','get','rename','delete'])
  assert.equal(page.state.internal, false)
  for (const key of ['pending','done','simple','complex']) {
    assert.equal(editors.find(n => n.initialField === key).visibleWhen, 'internal')
  }
})
