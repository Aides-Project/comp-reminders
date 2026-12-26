import { test } from 'node:test'
import assert from 'node:assert/strict'
import manifest from '../component/component.json' with { type: 'json' }
import local from '../component/connector/reminders.json' with { type: 'json' }
import apple from '../component/connector/apple-reminders.json' with { type: 'json' }

test('Upgrades preserve the local dataset and keep notification ownership exclusive', () => {
  assert.equal(manifest.id, 'reminders')
  assert.equal(manifest.minAidesVersion, '0.8.3')
  assert.deepEqual(manifest.connectors.map(c => c.id), ['reminders', 'apple-reminders'])
  assert.deepEqual(local.datasets.map(c => [c.id, c.version]), [['reminders', 1]])
  assert.deepEqual(local.notices.map(n => [n.slot, n.collection, n.when]), [['reminders', 'reminders', {status:'pending'}]])
  assert.deepEqual(local.operations.filter(op => op.availability.includes('automation')).map(op => op.id), ['list'])
  assert.deepEqual(Object.keys(apple).sort(), ['operations', 'resources'])
  assert.deepEqual(apple.resources, [{id:'apple', type:'resource'}])
  for (const {output} of apple.operations) {
    assert.deepEqual(output.properties.source.enum, ['apple.reminders'])
    assert.deepEqual(output.properties.notificationOwner.enum, ['system'])
    assert.ok(output.required.includes('notificationOwner'))
    assert.equal(output.additionalProperties, false)
  }
})

test('Only the selected system list can be used and every mutation has an outbound effect', () => {
  const routes = {list:'read', get:'read', create:'create', update:'update', complete:'update', reopen:'update', delete:'delete'}
  assert.deepEqual(apple.operations.map(op => op.id), Object.keys(routes))
  for (const {id, input, resources, execution, availability, effects} of apple.operations) {
    const action = routes[id]
    assert.deepEqual(resources, ['apple'])
    assert.deepEqual(execution, {adapter:'host', version:1, capability:'apple', profile:{id:'apple.reminders'}, action})
    assert.deepEqual(availability.sort(), ['agent', 'view'])
    assert.deepEqual(effects, action === 'read' ? ['read'] : [action, 'outbound'])
    assert.equal(input.additionalProperties, false)
    for (const forbidden of ['device','account','resource','list','destination','binding','notify']) {
      assert.ok(!Object.hasOwn(input.properties, forbidden))
    }
    if (action === 'update' || action === 'delete') {
      assert.deepEqual(input.required, ['id', 'revision', 'expectedTitle'])
      assert.equal(input.properties.revision.minLength, 64)
    }
  }
})
