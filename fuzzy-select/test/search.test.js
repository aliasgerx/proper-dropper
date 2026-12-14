// test/search.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createIndex, search } from '../src/index.js';

const countries = [
  { value: 'US', label: 'United States', aliases: ['USA', 'US', 'America'] },
  { value: 'GB', label: 'United Kingdom', aliases: ['UK', 'England'] },
  { value: 'AE', label: 'United Arab Emirates', aliases: ['UAE'] },
  { value: 'CI', label: "Côte d'Ivoire", aliases: ['Ivory Coast'] },
  { value: 'NL', label: 'Netherlands', aliases: ['Holland'] },
  { value: 'GQ', label: 'Equatorial Guinea' },
  { value: 'GN', label: 'Guinea' },
];
const index = createIndex(countries);
const values = (input) => search(input, index).map((c) => c.value);

test('finds United States behind garbage input', () => {
  assert.equal(values('jumblemubmleunitedstates')[0], 'US');
});

test('tolerates a typo inside the word', () => {
  assert.equal(values('united khstates')[0], 'US');
});

test('short prefix returns all "United" matches', () => {
  const v = values('un');
  assert.ok(v.includes('US') && v.includes('GB') && v.includes('AE'));
});

test('aliases resolve', () => {
  assert.equal(values('uk')[0], 'GB');
  assert.equal(values('holland')[0], 'NL');
});

test('accents are ignored', () => {
  assert.equal(values('cote divoire')[0], 'CI');
});

test('nonsense returns nothing', () => {
  assert.deepEqual(values('xqzv'), []);
});

test('empty input returns the first items', () => {
  assert.equal(search('', index).length, 7);
});