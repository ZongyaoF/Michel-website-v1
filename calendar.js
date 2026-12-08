/* Calendar-only dates use local noon to avoid UTC and daylight-saving shifts. */
const CalendarModel = (() => {
  const key = d => `${String(d.getFullYear()).padStart(4,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const date = k => { const [y,m,d]=k.split('-').map(Number); return new Date(y,m-1,d,12); };
  const move = (d, days) => new Date(d.getFullYear(),d.getMonth(),d.getDate()+days,12);
  const week = d => { const first=move(d,-((d.getDay()+6)%7));return Array.from({length:7},(_,i)=>move(first,i)); };
  const month = (y,m) => { const first=new Date(y,m,1,12); const offset=(first.getDay()+6)%7;const days=new Date(y,m+1,0,12).getDate();return [...Array(offset).fill(null),...Array.from({length:days},(_,i)=>new Date(y,m,i+1,12))]; };
  const trained = entries => (entries||[]).some(e=>e.sets.some(s=>s.reps>0));
  const status = (k, data, today) => k>today?'future':trained(data[k])?'trained':'untrained';
  const shift = (d,mode,n) => mode==='week'?move(d,7*n):new Date(d.getFullYear()+(mode==='year'?n:0),d.getMonth()+(mode==='month'?n:0),1,12);
  return {key,date,move,week,month,trained,status,shift};
})();
if(typeof module!=='undefined') module.exports=CalendarModel;
