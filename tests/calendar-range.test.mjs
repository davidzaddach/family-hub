import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../public/core.js';
import {googleEvent} from '../server/google.mjs';
const C=globalThis.HubCore;
test('seven-day all-day event covers exactly seven dates and excludes Google end date',()=>{
 const e={id:'holiday',date:'2026-12-21',endDate:'2026-12-28',allDay:true,time:'00:00'};
 assert.equal(C.eventDayCount(e),7);assert.equal(C.eventLastDay(e),'2026-12-27');
 for(let i=0;i<7;i++)assert.equal(C.eventOnDay(e,C.addDays(e.date,i)),true);
 assert.equal(C.eventOnDay(e,'2026-12-20'),false);assert.equal(C.eventOnDay(e,'2026-12-28'),false);
 assert.equal(C.eventLastDay({...e,endDate:'2026-12-22'}),e.date);
});
test('ongoing events survive start-date filtering and precede upcoming events without duplicates',()=>{
 const ended={id:'ended',date:'2026-12-01',endDate:'2026-12-10',time:'00:00',allDay:true};
 const active={id:'active',date:'2026-12-08',endDate:'2026-12-15',time:'00:00',allDay:true};
 const single={id:'single',date:'2026-12-10',time:'09:00'};
 const future={id:'future',date:'2026-12-11',time:'09:00'};
 assert.deepEqual(C.upcomingEvents([future,single,ended,active],'2026-12-10').map(e=>e.id),['active','single','future']);
 assert.equal(C.eventOngoing(active,'2026-12-14'),true);assert.equal(C.eventOngoing(active,'2026-12-15'),false);assert.equal(C.eventOngoing(single,'2026-12-10'),false);
});
test('calendar spans cross months, years, leap day and DST without adding or losing days',()=>{
 for(const [start,end,days,last] of [['2026-12-29','2027-01-05',7,'2027-01-04'],['2028-02-28','2028-03-02',3,'2028-03-01'],['2026-03-28','2026-03-31',3,'2026-03-30'],['2026-10-24','2026-10-27',3,'2026-10-26']]){
  const e={date:start,endDate:end,allDay:true};assert.equal(C.eventDayCount(e),days);assert.equal(C.eventLastDay(e),last);assert.equal(C.eventOnDay(e,last),true);assert.equal(C.eventOnDay(e,end),false);
 }
});
test('timed multi-day Google events retain end dates and exclude a midnight-only final day',()=>{
 const e=googleEvent({id:'night',summary:'Night',start:{dateTime:'2026-12-10T22:00:00+01:00'},end:{dateTime:'2026-12-12T00:00:00+01:00'}},'Europe/Berlin');
 assert.equal(e.endDate,'2026-12-12');assert.equal(e.endTime,'00:00');assert.equal(C.eventDayCount(e),2);assert.equal(C.eventOnDay(e,'2026-12-11'),true);assert.equal(C.eventOnDay(e,'2026-12-12'),false);
 const noon={...e,endTime:'12:00'};assert.equal(C.eventOnDay(noon,'2026-12-12'),true);assert.equal(C.eventDayCount(noon),3);
});
test('local multi-day timed and all-day events validate for storage and backups',async()=>{
 await import('../public/transfer.js');const {validState}=await import('../server/validation.mjs'),T=globalThis.HubTransfer,s=C.seed('2026-12-10');
 s.events=[{id:'range',title:'Besuch',date:'2026-12-12',time:'18:00',endDate:'2026-12-13',endTime:'15:00',note:'',location:'Testort'}];assert.ok(validState(s));assert.ok(T.validState(s));assert.equal(C.eventDayCount(s.events[0]),2);assert.ok(T.checkBackup({format:'family-hub-backup',version:1,state:s,photos:[]}));
 s.events=[{id:'all-day',title:'Besuch',date:'2026-12-12',time:'00:00',endDate:'2026-12-14',allDay:true,note:''}];assert.ok(validState(s));assert.ok(T.validState(s));assert.equal(C.eventDayCount(s.events[0]),2);assert.equal(C.eventLastDay(s.events[0]),'2026-12-13');
 s.events[0].endDate='2026-12-11';assert.equal(validState(s),false);assert.equal(T.validState(s),false);
});
