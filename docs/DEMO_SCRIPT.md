# Final demonstration script

Opening: “All-in-One is a classroom MVP for restaurant and bar POS and inventory management. Payments are simulated; no real payment is processed.”

## Preparation

Start backend and mobile, run health check, ensure enough buns and patties, record initial quantities and sales. Use a single burger-only order for the main demonstration. Have a second session or switch roles. Save actual screenshots for a Wi-Fi failure fallback.

## Ten demonstration steps

1. Server logs in.
2. Server creates a customer order.
3. POS displays the order and total.
4. Kitchen receives the order.
5. Kitchen marks it preparing and ready.
6. Server completes a mock payment.
7. Demo receipt appears.
8. Manager shows automatic inventory deduction (one bun and one patty per burger).
9. Manager shows the completed sale in reports.
10. Manager shows an inventory recommendation based on historical sales.

Optional: demonstrate drink-only bar order, receiving stock, waste, low-stock warning and duplicate checkout rejection (already-paid order only). Explain one shared preparation status, simulated payments, local network and historical-average forecasting limitations.

Closing: “The prototype connects orders, preparation, checkout and inventory to a shared SQLite database. Future work includes production security, independent station tickets and real payment integration.”

Record rehearsal date, commit, device, outcomes and remaining issues. Do not label illustrative screenshots as real evidence.

<!-- PHASE-F-PUBLISH-V1 -->
## Phase F demonstration extension

After showing the original manager reports, open Advanced Inventory Forecast, compare weekday averages with the seven-day baseline and adjust lead time and event demand. Explain that sparse history affects reliability and recommendations do not place purchase orders. Open Compliance & Open Tabs, show a demo overdue alert and acknowledge it. Explain that these are unpaid orders, not card authorizations; demonstrate that normal checkout remains the only way to complete a mock sale. Use a prepared test alert or controlled demo thresholds; restore default thresholds after testing. Explain PCI DSS-inspired controls and limitations. Record actual rehearsal outcome.
