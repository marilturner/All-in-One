import { request } from './api';
export type ForecastItem = {id:number;name:string;unit:string;onHand:number;observationDays:number;historyUnits:number;baselineDaily:number;trendFactor:number;wasteDaily:number;expectedDemand:number;wasteAllowance:number;openUnits:number;safetyUnits:number;targetUnits:number;recommendedOrderUnits:number;historyQuality:string;weekday:{day:string;samples:number;average:number}[];daily:{day:string;weekday:string;expected:number}[]};
export type AdvancedForecast = {today:string;startDate:string;timezone:string;coverDays:number;leadDays:number;eventPercent:number;items:ForecastItem[]};
export type TabAlert = {id:number;order_id:number;severity:'warning'|'critical';threshold_minutes:number;created_at:string;acknowledged_by:number|null;acknowledged_at:string|null;order_status:string};
export type TabReport = {warningMinutes:number;criticalMinutes:number;checkedAt:string;orders:{id:number;status:string;total_cents:number;created_at:string;ageMinutes:number}[];alerts:TabAlert[];history:TabAlert[]};
export const managementApi = {
 forecast:(token:string,coverDays:number,leadDays:number,eventPercent:number)=>request<AdvancedForecast>(`/forecasts/advanced?coverDays=${coverDays}&leadDays=${leadDays}&eventPercent=${eventPercent}`,{},token),
 tabs:(token:string)=>request<TabReport>('/compliance/tabs',{},token),
 acknowledge:(token:string,id:number)=>request<{acknowledged:boolean}>(`/compliance/alerts/${id}/acknowledge`,{method:'POST'},token),
};
