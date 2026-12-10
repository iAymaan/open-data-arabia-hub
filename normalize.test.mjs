import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeCsv, gdpPerPerson, compareObservations } from './normalize.mjs';
const header = 'Country Name,Country Code,Year,Value\r\n';

test('filters to selected countries and years and preserves zero', () => {
  assert.deepEqual(normalizeCsv(header + '"Egypt, Arab Rep.",EGY,2021,0\r\nUAE,ARE,2020,4\r\nKuwait,KWT,2021,\r\nFrance,FRA,2021,10\r\nEgypt,EGY,1999,2'), [['ARE',2020,4], ['EGY',2021,0]]);
  assert.throws(() => normalizeCsv(header + 'Egypt,EGY,2020,3\nEgypt,EGY,2020,4'), /Duplicate/);
});
test('derives per-person values only for aligned, positive populations', () => {
  assert.deepEqual(gdpPerPerson([['ARE',2020,400], ['ARE',2018,300], ['EGY',2020,20]], [['ARE',2020,30], ['EGY',2020,0]]), [['ARE',2020,13.33]]);
});
test('distinguishes revisions, additions and removed observations', () => {
  assert.deepEqual(compareObservations([['ARE',2020,20], ['EGY',2020,50]], [['ARE',2020,30], ['BHR',2020,1]]), {added:1,revised:1,removed:1});
  assert.equal(compareObservations(undefined, []), null);
});
