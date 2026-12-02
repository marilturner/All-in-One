const test = require('node:test');
const assert = require('node:assert/strict');
const { reorderSuggestion } = require('./forecast');

test('reorder suggestion has a minimum of zero', () => {
  assert.deepEqual(reorderSuggestion({ usedInPeriod: 7, periodDays: 7, coverDays: 3, safetyUnits: 2, stockOnHand: 20 }), {
    avgDailyUsage: 1, targetUnits: 5, recommendedOrderUnits: 0
  });
});

test('reorder suggestion rounds target stock up', () => {
  assert.equal(reorderSuggestion({ usedInPeriod: 10, periodDays: 7, coverDays: 3, safetyUnits: 2, stockOnHand: 1 }).recommendedOrderUnits, 6);
});
