import test from 'node:test'
import assert from 'node:assert/strict'
import {filterProperties, locationOptions} from '../src/utils/propertyFilters.mjs'

const properties = [
  {country: 'India', state: 'Telangana', city: 'Hyderabad'},
  {country: 'India', state: 'Kerala', city: 'Kochi'},
  {country: 'USA', state: 'California', city: 'Oakland'},
  {country: ' india ', state: 'telangana', city: 'Secunderabad'},
  {country: null, state: null, city: null},
]

test('filters by complete location without case or whitespace sensitivity', () => {
  assert.equal(filterProperties(properties, ' INDIA ', 'telangana').length, 2)
  assert.equal(filterProperties(properties, 'India', 'Telangana', 'Hyderabad').length, 1)
  assert.equal(filterProperties(properties, 'USA', 'Kerala').length, 0)
})

test('offers only locations belonging to the selected parents', () => {
  assert.deepEqual(locationOptions(properties, 'India', 'Telangana').cities, ['Hyderabad', 'Secunderabad'])
  assert.equal(locationOptions(properties, 'India').states.length, 2)
  assert.deepEqual(locationOptions(properties).cities, [])
  assert.deepEqual(locationOptions(properties, 'USA').states, ['California'])
})
