const {buildForecast}=require('./advanced-forecast');
const OPEN="('submitted','preparing','ready')";
function init(db){db.exec(`CREATE TABLE IF NOT EXISTS tab_alerts (
 id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL REFERENCES orders(id),
 severity TEXT NOT NULL CHECK(severity IN ('warning','critical')),
 threshold_minutes INTEGER NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 acknowledged_by INTEGER REFERENCES users(id), acknowledged_at TEXT,
 UNIQUE(order_id,severity)
);`);}
function scan(db,warning,critical,now=Date.now()){
 const orders=db.prepare(`SELECT id,created_at FROM orders WHERE status IN ${OPEN}`).all();
 const insert=db.prepare('INSERT OR IGNORE INTO tab_alerts(order_id,severity,threshold_minutes) VALUES (?,?,?)');
 const audit=db.prepare("INSERT INTO audit_logs(user_id,action,target_type,target_id) VALUES (NULL,?,'order',?)");
 db.transaction(()=>{for(const o of orders){const age=(now-Date.parse(o.created_at.replace(' ','T')+'Z'))/60000;
 for(const [severity,limit] of [['warning',warning],['critical',critical]]){if(age>=limit && insert.run(o.id,severity,limit).changes) audit.run('tab_'+severity,o.id);}}}).immediate();
}
function acknowledge(db,id,userId){return db.transaction(()=>{
 const row=db.prepare('SELECT a.*,o.status FROM tab_alerts a JOIN orders o ON o.id=a.order_id WHERE a.id=?').get(id);
 if(!row)return {status:404,error:'Alert not found'};
 if(!['submitted','preparing','ready'].includes(row.status))return {status:409,error:'Order is already resolved'};
 if(!row.acknowledged_at){db.prepare('UPDATE tab_alerts SET acknowledged_by=?,acknowledged_at=CURRENT_TIMESTAMP WHERE id=?').run(userId,id);db.prepare("INSERT INTO audit_logs(user_id,action,target_type,target_id) VALUES (?,'tab_alert_acknowledged','tab_alert',?)").run(userId,id);}
 return {status:200,acknowledged:true};
 }).immediate();}
function registerManagement({app,db,auth,roles}){
 init(db);
 const warn=Number(process.env.TAB_WARNING_MINUTES||60),critical=Number(process.env.TAB_CRITICAL_MINUTES||120);
 if(!Number.isInteger(warn)||!Number.isInteger(critical)||warn<1||critical<=warn||critical>10080)throw new Error('Invalid tab alert thresholds');
 const guard=roles('manager','admin');
 function safeScan(){try{scan(db,warn,critical);}catch(e){console.error('Tab monitor error:',e.message);}}
 safeScan(); const timer=setInterval(safeScan,30000); timer.unref();
 app.get('/forecasts/advanced',auth,guard,(req,res)=>{
  const coverDays=Number(req.query.coverDays??3),leadDays=Number(req.query.leadDays??0),eventPercent=Number(req.query.eventPercent??0);
  if(![coverDays,leadDays,eventPercent].every(Number.isInteger)||coverDays<1||coverDays>30||leadDays<0||leadDays>7||eventPercent< -50||eventPercent>100)return res.status(400).json({error:'Coverage 1–30, lead time 0–7, event adjustment -50 to 100 percent'});
  res.json(db.transaction(()=>buildForecast(db,{coverDays,leadDays,eventPercent}))());
 });
 app.get('/compliance/tabs',auth,guard,(_req,res)=>{
  scan(db,warn,critical);
  const orders=db.prepare(`SELECT id,status,total_cents,created_at FROM orders WHERE status IN ${OPEN} ORDER BY created_at,id`).all();
  const alerts=db.prepare(`SELECT a.*,o.status AS order_status FROM tab_alerts a JOIN orders o ON o.id=a.order_id WHERE o.status IN ${OPEN} ORDER BY a.id DESC`).all();
  const history=db.prepare(`SELECT a.*,o.status AS order_status FROM tab_alerts a JOIN orders o ON o.id=a.order_id ORDER BY a.id DESC LIMIT 50`).all();
  res.json({warningMinutes:warn,criticalMinutes:critical,checkedAt:new Date().toISOString(),orders:orders.map(o=>({...o,ageMinutes:Math.max(0,Math.floor((Date.now()-Date.parse(o.created_at.replace(' ','T')+'Z'))/60000))})),alerts,history});
 });
 app.post('/compliance/alerts/:id/acknowledge',auth,guard,(req,res)=>{
  const id=Number(req.params.id);if(!Number.isSafeInteger(id)||id<1)return res.status(400).json({error:'Invalid alert ID'});
  const result=acknowledge(db,id,req.user.sub);return res.status(result.status).json(result.error?{error:result.error}:{acknowledged:true});
 });
}
module.exports={registerManagement,init,scan,acknowledge};
