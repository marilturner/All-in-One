import { useCallback, useState } from 'react';
import { Redirect, router, useFocusEffect } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useSession } from '../context/SessionContext';
import { managementApi, type AdvancedForecast } from '../lib/management';
import { s } from '../lib/management-styles';
export default function AdvancedForecastScreen(){
 const {session}=useSession();const token=session?.token;
 const allowed=session?.user.role==='manager'||session?.user.role==='admin';
 const [cover,setCover]=useState(3),[lead,setLead]=useState(0),[event,setEvent]=useState(0),[refresh,setRefresh]=useState(0);
 const [data,setData]=useState<AdvancedForecast|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState('');
 useFocusEffect(useCallback(()=>{if(!token||!allowed)return;let active=true;setBusy(true);setError('');setData(null);
 void managementApi.forecast(token,cover,lead,event).then(r=>{if(active)setData(r);}).catch(e=>{if(active)setError(e instanceof Error?e.message:'Forecast failed');}).finally(()=>{if(active)setBusy(false);});return()=>{active=false;};},[token,allowed,cover,lead,event,refresh]));
 if(!session)return <Redirect href="/"/>;if(!allowed)return <Redirect href="/dashboard"/>;
 function choices(label:string,values:number[],current:number,set:(n:number)=>void,suffix=''){return <View><Text style={s.label}>{label}</Text><View style={s.row}>{values.map(n=><Pressable key={n} accessibilityRole="button" disabled={busy} onPress={()=>set(n)} style={[s.chip,n===current&&s.selected,busy&&s.disabled]}><Text style={s.buttonText}>{n}{suffix}</Text></Pressable>)}</View></View>}
 return <ScrollView style={s.page} contentContainerStyle={s.content}>
 <Pressable style={[s.button,s.back]} onPress={()=>router.replace('/dashboard')}><Text style={s.buttonText}>Back to Dashboard</Text></Pressable>
 <Text style={s.title}>Advanced Inventory Forecast</Text><Text style={s.sub}>Up to 56 completed UTC days. Weekday demand, recent trends, waste, open orders, safety stock and manager planning assumptions. Estimates only.</Text>
 {choices('Stock coverage (days)',[3,7,14,30],cover,setCover)}
 {choices('Supplier lead time (days)',[0,1,2,3,7],lead,setLead)}
 {choices('Event demand adjustment',[-25,0,25,50,100],event,setEvent,'%')}
 <Pressable style={[s.button,busy&&s.disabled]} disabled={busy} onPress={()=>setRefresh(x=>x+1)}><Text style={s.buttonText}>Refresh forecast</Text></Pressable>
 <Pressable style={[s.button,s.back]} onPress={()=>router.push('/forecast')}><Text style={s.buttonText}>Compare original seven-day forecast</Text></Pressable>
 {busy&&<ActivityIndicator color="#31D6B2"/>}{!!error&&<Text style={s.error}>{error}</Text>}
 {!busy&&!error&&data&&<><Text style={s.sub}>History: {data.startDate} to before {data.today} ({data.timezone}). Planning horizon: {data.coverDays+data.leadDays} days.</Text>{data.items.map(item=>{const max=Math.max(1,...item.weekday.map(x=>x.average));return <View key={item.id} style={s.card}>
 <Text style={s.heading}>{item.name}</Text><Text style={s.warning}>{item.historyQuality}</Text><Text style={s.text}>History: {item.observationDays} days · {item.historyUnits} units used</Text><Text style={s.text}>Baseline daily use: {item.baselineDaily} · trend multiplier: {item.trendFactor}</Text>
 <Text style={s.heading}>Weekday demand estimates</Text>{item.weekday.map(d=><View key={d.day}><Text style={s.text}>{d.day}: {d.average} ({d.samples} observed days)</Text><View style={s.bar}><View style={[s.fill,{flex:d.average}]}/><View style={{flex:max-d.average}}/></View></View>)}
 <Text style={s.heading}>Purchase calculation</Text><Text style={s.text}>Predicted sales usage: {item.expectedDemand}</Text><Text style={s.text}>Waste allowance: {item.wasteAllowance}</Text><Text style={s.text}>Unpaid order reserve: {item.openUnits}</Text><Text style={s.text}>Safety stock: {item.safetyUnits}</Text><Text style={s.text}>Target: {item.targetUnits} · On hand: {item.onHand}</Text><Text style={s.number}>Buy {item.recommendedOrderUnits} {item.unit}</Text>
 <Text style={s.heading}>Upcoming daily sales usage</Text>{item.daily.map(d=><Text key={d.day} style={s.text}>{d.day} ({d.weekday}): {d.expected}</Text>)}<Text style={s.muted}>Open orders are added as a conservative reserve and may overlap predicted demand. No purchase is placed automatically.</Text></View>})}</>}
 <Text style={s.sub}>Historical averages are not a guarantee. Short history, closures, stockouts and incomplete records can bias demand. Event adjustments are manual scenarios.</Text></ScrollView>;
}
