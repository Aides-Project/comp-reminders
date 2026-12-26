import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import manifest from '../component/component.json' with { type: 'json' }
import local from '../component/views/reminders.json' with { type: 'json' }
import apple from '../component/views/apple-reminders.json' with { type: 'json' }
import en from '../component/locales/en.json' with { type: 'json' }
import zh from '../component/locales/zh-Hans.json' with { type: 'json' }
import workspace from './preview.json' with { type: 'json' }
import system from './apple-preview.json' with { type: 'json' }

const fields = ['items.title','items.date','items.time','items.zone','items.status']

test('Each read-only summary uses only its own list and localized labels', () => {
  for (const [id, page] of [['reminders',local], ['apple-reminders',apple]]) {
    assert.deepEqual(manifest.views.find(view => view.id === id).requires, ['connector:'+id])
    assert.deepEqual(page.chat, [{mode:'summary',connector:id,operation:'list',layout:'list',fields}])
    const source = page.dataSources.find(source => source.operation === 'list')
    const list = page.layout.find(node => node.source === source.id && node.columns)
    const status = list.children.find(node => node.initialField === 'status')
    for (const messages of [en,zh]) {
      assert.equal(messages[page.title.slice(6)], messages['connector.'+id+'.name'])
      assert.notEqual(messages['connector.reminders.name'], messages['connector.apple-reminders.name'])
      assert.notEqual(messages.empty, messages['apple.empty'])
      for (const label of [page.emptyState, page.errorState, ...status.optionLabels,
                           ...fields.map(field => list.columns[field.split('.')[1]].label)]) {
        assert.ok(messages[label.slice(6)]?.trim(), label)
      }
    }
  }
})

test('Matching titles retain separate due times, date-only and unscheduled items retain blank fields', () => {
  const projected = (page, row) => page.chat[0].fields.map(field => row[field.split('.')[1]])
  const [timed, dateOnly] = system.system.items
  assert.deepEqual(projected(local, workspace.rows.items[0]),
    ['Review optics','2028-02-29','15:00','Europe/London','pending'])
  assert.deepEqual(projected(apple, timed), ['Review optics','2028-02-29','09:00','Asia/Shanghai','pending'])
  assert.deepEqual(projected(apple, dateOnly), ['Return books','2028-02-29','','','pending'])
  assert.deepEqual(projected(apple, {...dateOnly,date:'',notes:'private'}), ['Return books','','','','pending'])
})

const cli = process.env.AIDES_COMPONENT_CLI
test('CLI rejects source swaps, extra fields, automatic actions and unsupported hosts', {
  skip: cli ? false : 'Set AIDES_COMPONENT_CLI to the reviewed CLI checkout'
}, t => {
  const root = mkdtempSync(join(tmpdir(), 'reminders-chat-'))
  t.after(() => rmSync(root, {recursive:true,force:true}))
  cpSync(new URL('../component/',import.meta.url), root, {recursive:true})
  function validate() {
    const run = spawnSync(process.execPath,[cli,'validate',root,'--json'], {encoding:'utf8'})
    assert.ifError(run.error)
    return JSON.parse(run.status === 0 ? run.stdout : run.stderr)
  }
  assert.equal(validate().ok, true)
  for (const [patch, expected] of [
    [{connector:'reminders'},'dependency'],
    [{fields:['items.notes']},'chat'],
    [{autoRun:'complete'},'unknownField']
  ]) {
    const page = structuredClone(apple)
    Object.assign(page.chat[0], patch)
    writeFileSync(join(root,'views/apple-reminders.json'), JSON.stringify(page))
    const error = validate()
    assert.equal(error.code, expected, JSON.stringify(error))
    assert.match(error.field, /chat/)
  }
  writeFileSync(join(root,'views/apple-reminders.json'), JSON.stringify(apple))
  writeFileSync(join(root,'component.json'), JSON.stringify({...manifest,minAidesVersion:'0.8.2'}))
  assert.equal(validate().code, 'version')
})
