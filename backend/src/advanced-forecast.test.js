const test=require('node:test');const assert=require('node:assert/strict');const {model}=require('./advanced-forecast');
const history=Array.from({length:56},(_,i)=>{const date=new Date(Date.UTC(2026,8,6+i));return {day:date.toISOString().slice(0,10),sales:[0,6].includes(date.getUTCDay())?40:10,waste:1};});
const base={history,today:'2026-11-06',coverDays:3,leadDays:0,eventPercent:0,safetyUnits:5,stockOnHand:20,openUnits:0};
test('weekday model distinguishes weekend from weekday',()=>{const r=model(base);assert.ok(r.weekday[6].average>r.weekday[1].average);assert.equal(r.observationDays,56);});
test('event uplift and lead time increase target',()=>{const b=model(base);assert.ok(model({...base,eventPercent:25}).targetUnits>b.targetUnits);assert.ok(model({...base,leadDays:2}).targetUnits>b.targetUnits);});
test('open orders and waste reserve included; stock reduces purchase',()=>{const b=model(base);assert.equal(model({...base,openUnits:3}).targetUnits,b.targetUnits+3);assert.equal(b.wasteAllowance,3);assert.equal(model({...base,stockOnHand:10000}).recommendedOrderUnits,0);});
test('no history uses only safety and known open demand',()=>{const r=model({...base,history:[],stockOnHand:0,openUnits:2});assert.equal(r.targetUnits,7);assert.equal(r.expectedDemand,0);});
