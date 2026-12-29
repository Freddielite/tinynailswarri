// Days are 'YYYY-MM-DD' and times are minutes after midnight, always Lagos time (UTC+1 all year).
const lagos=()=>new Date(Date.now()+36e5)
const utc=s=>new Date(s+'T12:00:00Z')
export const today=()=>lagos().toISOString().slice(0,10)
export const nowMins=()=>{const d=lagos();return d.getUTCHours()*60+d.getUTCMinutes()}
export const addDays=(s,n)=>{const d=utc(s);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
export const dow=s=>utc(s).getUTCDay()
export const fmt=(s,o={weekday:'short',day:'numeric',month:'short'})=>utc(s).toLocaleDateString('en-GB',{...o,timeZone:'UTC'})
export const at=m=>`${Math.floor(m/60)%12||12}${m%60?':'+String(m%60).padStart(2,'0'):''}${m%1440<720?'am':'pm'}`
export const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
export const toInput=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`
export const fromInput=t=>{const [h,m]=t.split(':').map(Number);return h*60+m}
