# Employee user guide

Start the local backend and Expo from their own folders. Open the app in Expo Go. Sign in using your fictional employee email and locally configured demo password. Use Sign Out to switch roles.

## Server

Create Order → select products → adjust quantities → Review Order → Send Order. Record order ID. Current Orders shows saved orders and details. Only after an order becomes READY, open Checkout → Complete Demo Sale → confirm. View the receipt (scroll up manually if needed); no real funds are collected. Existing receipts can be reopened from Completed Orders.

## Kitchen / bartender

Open the relevant queue. Find a submitted food-only or drink-only order. Tap Start Preparing, then Mark Ready. The queue polls every four seconds while open. Use Refresh Orders when needed. Mixed food-and-drink orders have one shared status and cannot be progressed through the demo queue; submit separate station orders.

## Manager

Manage Inventory → select item → choose Receive Stock, Record Waste or Manual Adjustment → enter amount → confirm. Receiving and waste use positive input; manual adjustment accepts positive or negative integers. Verify the new quantity and low-stock warning. If an update is uncertain, refresh and check movement records before retrying.

Sales Reports displays completed mock revenue, order count, products sold, average order and daily breakdown. Inventory Forecast shows historical usage, current stock, target stock and recommended purchases for selected coverage. Recommendations are not automatic purchases.

If a request fails, check connectivity and role. If a POST response is lost, verify persisted data before submitting again. Do not expose passwords or tokens in screenshots.
