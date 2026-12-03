// Educational demand model; no real purchases or external data.
const DAY = 86400000;
const round = n => Math.round(n * 100) / 100;
const mean = a => a.length ? a.reduce((s,x)=>s+x,0)/a.length : 0;
const key = d => new Date(d).toISOString().slice(0,10);
function model({history, today, coverDays, leadDays=0, eventPercent=0, safetyUnits, stockOnHand, openUnits=0}) {
  const n=history.length;
  const base=mean(history.map(x=>x.sales));
  const recent=mean(history.slice(-7).map(x=>x.sales));
  const prior=mean(history.slice(0,-7).map(x=>x.sales));
  const trend=n>=14 && prior>0 ? Math.max(.75,Math.min(1.25,recent/prior)) : 1;
  const weekday=Array.from({length:7},(_,d)=>{
    const sample=history.filter(x=>new Date(x.day+'T00:00:00Z').getUTCDay()===d);
    return {day:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d],samples:sample.length,average:(sample.reduce((s,x)=>s+x.sales,0)+3*base)/(sample.length+3)};
  });
  const waste=mean(history.map(x=>x.waste));
  const horizon=coverDays+leadDays;
  const daily=Array.from({length:horizon},(_,i)=>{
    const date=new Date(Date.parse(today+'T00:00:00Z')+i*DAY);
    const demand=weekday[date.getUTCDay()].average*trend*(1+eventPercent/100);
    return {day:key(date),weekday:weekday[date.getUTCDay()].day,expected:round(demand),raw:demand};
  });
  const expected=daily.reduce((s,x)=>s+x.raw,0);
  const target=Math.ceil(expected+waste*horizon+openUnits+safetyUnits);
  return {observationDays:n,historyUnits:history.reduce((s,x)=>s+x.sales,0),baselineDaily:round(base),trendFactor:round(trend),wasteDaily:round(waste),expectedDemand:round(expected),wasteAllowance:round(waste*horizon),openUnits,safetyUnits,targetUnits:target,recommendedOrderUnits:Math.max(0,target-stockOnHand),weekday:weekday.map(x=>({...x,average:round(x.average)})),daily:daily.map(({raw,...x})=>x),historyQuality:n<14?'Limited history':n<28?'Developing history':'Longer history (not validated accuracy)'};
}
function buildForecast(db,{coverDays,leadDays,eventPercent,now=Date.now()}) {
  const today=key(now); const end=Date.parse(today+'T00:00:00Z');
  const earliest=db.prepare('SELECT MIN(created_at) AS first FROM orders').get().first;
  // Do not assume days before the first recorded order were zero-sales days.
  const first=earliest ? Date.parse(earliest.slice(0,10)+'T00:00:00Z') : end;
  const start=Math.min(end,Math.max(end-56*DAY,first));
  const startKey=key(start);
  const sales=db.prepare(`SELECT sm.stock_item_id, DATE(o.paid_at) day, SUM(-sm.delta) units FROM stock_movements sm JOIN orders o ON o.id=sm.order_id WHERE sm.reason='sale' AND sm.delta<0 AND o.status='paid' AND o.paid_at>=? AND o.paid_at<? GROUP BY sm.stock_item_id,DATE(o.paid_at)`).all(startKey,today);
  const waste=db.prepare(`SELECT stock_item_id,DATE(created_at) day,SUM(-delta) units FROM stock_movements WHERE reason='waste' AND delta<0 AND created_at>=? AND created_at<? GROUP BY stock_item_id,DATE(created_at)`).all(startKey,today);
  const open=db.prepare(`SELECT r.stock_item_id,SUM(oi.qty*r.units_needed) units FROM orders o JOIN order_items oi ON o.id=oi.order_id JOIN recipes r ON r.product_id=oi.product_id WHERE o.status IN ('submitted','preparing','ready') GROUP BY r.stock_item_id`).all();
  const lookup=rows=>new Map(rows.map(x=>[`${x.stock_item_id}:${x.day}`,x.units]));
  const s=lookup(sales),w=lookup(waste),o=new Map(open.map(x=>[x.stock_item_id,x.units]));
  const stocks=db.prepare('SELECT * FROM stock_items ORDER BY name').all();
  return {today,startDate:startKey,timezone:'UTC',coverDays,leadDays,eventPercent,items:stocks.map(stock=>{
    const history=[]; for(let t=start;t<end;t+=DAY){const day=key(t);const k=`${stock.id}:${day}`;history.push({day,sales:s.get(k)||0,waste:w.get(k)||0});}
    return {id:stock.id,name:stock.name,unit:stock.unit,onHand:stock.qty,...model({history,today,coverDays,leadDays,eventPercent,safetyUnits:stock.reorder_level,stockOnHand:stock.qty,openUnits:o.get(stock.id)||0})};
  })};
}
module.exports={model,buildForecast};
