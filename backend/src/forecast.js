function reorderSuggestion({ usedInPeriod, periodDays, coverDays, safetyUnits, stockOnHand }) {
  if (periodDays <= 0 || coverDays < 0 || safetyUnits < 0 || stockOnHand < 0) {
    throw new Error('Invalid forecast inputs');
  }
  const avgDailyUsage = usedInPeriod / periodDays;
  const targetUnits = Math.ceil(avgDailyUsage * coverDays + safetyUnits);
  return {
    avgDailyUsage: Number(avgDailyUsage.toFixed(2)),
    targetUnits,
    recommendedOrderUnits: Math.max(0, targetUnits - stockOnHand)
  };
}
module.exports = { reorderSuggestion };
