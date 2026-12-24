import { useState, useEffect, useRef, useMemo, Fragment } from "react";
import { LOGOS } from "./brandLogos.js";

const C={bg:"#070E1F",bgCard:"#0D1526",bgHover:"#111E35",bgModal:"#0A1220",border:"rgba(255,255,255,0.07)",borderH:"rgba(255,255,255,0.14)",text:"#F1F5FF",textS:"rgba(255,255,255,0.5)",textM:"rgba(255,255,255,0.25)",pink:"#E879A0",purple:"#7B6FE0",green:"#34D399",blue:"#60A5FA",orange:"#F59E0B",red:"#F87171",teal:"#2DD4BF",grad:"linear-gradient(135deg,#E879A0 0%,#7B6FE0 100%)"};
const RC={admin:C.pink,media_buyer:C.purple,social_media:C.green,account_manager:C.blue,designer:C.teal,head_account:C.orange};
const RL={admin:"مدير النظام",media_buyer:"Media Buyer",social_media:"Social Media",account_manager:"Account Manager",designer:"Designer",viewer:"مشاهدة فقط",head_account:"Head Account"};
const SL={active:"اكتف",hold:"هولد",cancelled:"فاقد",pending:"قيد التفعيل"};
const SC={active:C.green,hold:C.orange,cancelled:C.red,pending:C.blue};
const PLATS=["Meta","Snapchat","TikTok","Google","YouTube","X"];
const platsOf=(map,id)=>{const a=(map&&map[String(id)])||[];return [...new Set(a)].sort((x,y)=>{const ix=PLATS.indexOf(x),iy=PLATS.indexOf(y);return (ix<0?99:ix)-(iy<0?99:iy)||String(x).localeCompare(String(y));});};

// ─── Meta (Facebook) OAuth — public values only, never put the App Secret here ──
// App ID isn't sensitive (it's visible in the OAuth URL anyway), but you still
// need to fill it in with your app's real ID once you have it.
const META_APP_ID = "1581681173564903";
const META_REDIRECT_URI = "https://wameed-system.vercel.app/api/auth/callback/facebook";
// Base URL of the Supabase Edge Function that finishes the exchange server-side.
// Format: https://<project-ref>.functions.supabase.co/meta-oauth-exchange
const META_OAUTH_FUNCTION_URL = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/meta-oauth-exchange";
// Must match the META_OAUTH_SECRET you set as a Supabase secret for that function.
// Staff session token for server functions (admin-checked on the server). No shared secrets in the browser.
const wmToken=async()=>{for(let i=0;i<60&&!window.__SB;i++)await new Promise(r=>setTimeout(r,100));const s=window.__SB?await window.__SB.auth.getSession():null;return s?.data?.session?.access_token||"";};
const wmAuthFetch=async(url,opts={})=>{const go=t=>fetch(url,{...opts,headers:{...(opts.headers||{}),Authorization:`Bearer ${t}`,apikey:"sb_publishable_DkwiFcNG0im57wftL-lATw_l4Z1TCvs"}});
let t=await wmToken();let r=await go(t);
if(r.status===401&&window.__SB){try{const x=await window.__SB.auth.refreshSession();const t2=x?.data?.session?.access_token;if(t2){r=await go(t2);}else{try{await window.__SB.auth.signOut();}catch(e){}alert("انتهت الجلسة، سجّل الدخول مرة تانية");location.reload();}}catch(e){}}
return r;};

// ─── Snapchat OAuth — same idea, different platform ──────────────────────────
const SNAP_CLIENT_ID = "7ae89022-dcbf-4d7d-acbd-0a9e2d598ec4";
const SNAP_REDIRECT_URI = "https://wameed-system.vercel.app/api/auth/callback/snapchat";
const SNAP_OAUTH_FUNCTION_URL = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/snap-oauth-exchange";

// ─── Campaigns sync (pulls real numbers from Meta + Snapchat into `campaigns`) ──
const CAMPAIGNS_SYNC_FUNCTION_URL = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/campaigns-sync";
const PC={Meta:"#1877F2",TikTok:"#EE1D52",Snapchat:"#B8A000",Google:"#4285F4",YouTube:"#FF0000",X:"#1DA1F2"};

const IU=[
  {id:1,name:"أحمد علي",role:"admin",email:"ahmed@wameed.sa",password:"",avatar:"أع"},
  {id:2,name:"كريم محمد",role:"media_buyer",email:"karim@wameed.sa",password:"",avatar:"كم"},
  {id:3,name:"سارة أحمد",role:"social_media",email:"sara@wameed.sa",password:"",avatar:"سأ"},
  {id:4,name:"محمود رضا",role:"account_manager",email:"mahmoud@wameed.sa",password:"",avatar:"مر"},
  {id:5,name:"هدى سعد",role:"media_buyer",email:"hoda@wameed.sa",password:"",avatar:"هس"},
  {id:6,name:"هادي يحيى",role:"media_buyer",email:"hady@wameed.sa",password:"",avatar:"هي"},
];
const IC=[
  {id:1,name:"متجر النور",mb:2,sm:3,am:4,pkg:3000,platforms:["Meta","Snapchat"],status:"active",start:"2025-01-15",end:"2025-05-30",roas:3.8,spend:12000,notes:"عميل وفي، يطلب تقارير أسبوعية دائماً",email:"nour@client.sa",password:"client123"},
  {id:2,name:"بيوتي لاب",mb:5,sm:3,am:4,pkg:5000,platforms:["Meta","TikTok","Snapchat"],status:"active",start:"2025-02-01",end:"2025-06-01",roas:4.2,spend:18000,notes:"",email:"beauty@client.sa",password:"client123"},
  {id:3,name:"تك ستور",mb:2,sm:3,am:4,pkg:2000,platforms:["Meta"],status:"hold",start:"2025-01-10",end:"2025-05-25",roas:2.1,spend:6000,notes:"أوقف مؤقتاً بسبب إجازة صاحبه",email:"tech@client.sa",password:"client123"},
  {id:4,name:"كافيه روز",mb:6,sm:3,am:4,pkg:4000,platforms:["Meta","Google"],status:"active",start:"2025-03-01",end:"2025-06-01",roas:5.1,spend:14000,notes:"",email:"cafe@client.sa",password:"client123"},
  {id:5,name:"دريم فاشون",mb:5,sm:3,am:4,pkg:3500,platforms:["TikTok","Snapchat"],status:"active",start:"2025-02-15",end:"2025-05-28",roas:3.3,spend:10500,notes:"",email:"dream@client.sa",password:"client123"},
  {id:6,name:"جولدن شوب",mb:2,sm:3,am:4,pkg:6000,platforms:["Meta","TikTok","Google"],status:"active",start:"2025-03-10",end:"2025-06-10",roas:4.7,spend:22000,notes:"",email:"golden@client.sa",password:"client123"},
  {id:7,name:"فريش ماركت",mb:5,sm:3,am:4,pkg:2500,platforms:["Snapchat","Meta"],status:"active",start:"2025-04-01",end:"2025-06-01",roas:3.0,spend:8000,notes:"",email:"fresh@client.sa",password:"client123"},
  {id:8,name:"سوبر كلين",mb:6,sm:3,am:null,pkg:1500,platforms:["Meta"],status:"cancelled",start:"2025-01-01",end:"2025-04-01",roas:1.8,spend:4500,notes:"",cancelReason:"سعر",cancelDate:"2025-04-01",email:"clean@client.sa",password:"client123"},
  {id:9,name:"ميجا ستور",mb:2,sm:null,am:4,pkg:3000,platforms:["Meta","Snapchat"],status:"cancelled",start:"2024-11-01",end:"2025-02-01",roas:2.4,spend:9000,notes:"",cancelReason:"عدم رضا",cancelDate:"2025-02-01",email:"mega@client.sa",password:"client123"},
];
const ICAM=[
  {id:1,clientId:1,platform:"Meta",week:"2025-05-06",spend:4531,clicks:3175,reach:137497,impressions:348529,purchases:63,purchaseValue:55000,roas:3.04,cpc:1.43,cpm:13,ctr:0.91,checkout:163,addToCart:79},
  {id:2,clientId:1,platform:"Snapchat",week:"2025-05-06",spend:5550,clicks:1640,reach:221013,impressions:17133,purchases:75,purchaseValue:62000,roas:3.2,cpc:3.4,cpm:14.16,ctr:0.42,checkout:331,addToCart:138},
  {id:3,clientId:2,platform:"Meta",week:"2025-05-06",spend:6200,clicks:4800,reach:180000,impressions:420000,purchases:98,purchaseValue:88000,roas:4.1,cpc:1.29,cpm:14.7,ctr:1.14,checkout:210,addToCart:154},
  {id:4,clientId:2,platform:"TikTok",week:"2025-05-06",spend:4800,clicks:7200,reach:320000,impressions:890000,purchases:72,purchaseValue:62000,roas:3.9,cpc:0.67,cpm:5.4,ctr:0.81,checkout:188,addToCart:220},
  {id:5,clientId:4,platform:"Google",week:"2025-05-06",spend:3800,clicks:2900,reach:0,impressions:95000,purchases:110,purchaseValue:95000,roas:5.6,cpc:1.31,cpm:40,ctr:3.05,checkout:145,addToCart:0},
  {id:6,clientId:6,platform:"Meta",week:"2025-05-06",spend:7200,clicks:5100,reach:210000,impressions:580000,purchases:142,purchaseValue:128000,roas:4.7,cpc:1.41,cpm:12.4,ctr:0.88,checkout:280,addToCart:310},
];
const IFU=[
  {id:1,clientId:1,userId:2,date:"2025-05-13",text:"تم مراجعة الحملات — الأداء ممتاز على Meta، تم رفع الميزانية 20%",images:[],createdAt:"2025-05-13T09:30:00"},
  {id:2,clientId:1,userId:2,date:"2025-05-12",text:"التواصل مع العميل — طلب تقرير أسبوعي، سيتم إرساله غداً",images:[],createdAt:"2025-05-12T10:15:00"},
  {id:3,clientId:2,userId:5,date:"2025-05-13",text:"TikTok أداء رائع اليوم، ROAS وصل 5.2",images:[],createdAt:"2025-05-13T11:00:00"},
  {id:4,clientId:4,userId:6,date:"2025-05-11",text:"Google Ads تحتاج تعديل في الـ keywords، تم التعديل",images:[],createdAt:"2025-05-11T09:00:00"},
];
const ITasks=[
  {id:1,title:"رفع تقرير أسبوعي — متجر النور",assignedTo:2,clientId:1,due:"2025-05-15",priority:"high",status:"pending",notes:""},
  {id:2,title:"مراجعة creative — بيوتي لاب",assignedTo:5,clientId:2,due:"2025-05-14",priority:"medium",status:"done",notes:""},
  {id:3,title:"إعداد حملة TikTok — دريم فاشون",assignedTo:5,clientId:5,due:"2025-05-16",priority:"high",status:"pending",notes:""},
  {id:4,title:"اجتماع شهري — كافيه روز",assignedTo:4,clientId:4,due:"2025-05-13",priority:"low",status:"late",notes:""},
  {id:5,title:"تحليل Google Ads — جولدن شوب",assignedTo:2,clientId:6,due:"2025-05-17",priority:"medium",status:"pending",notes:""},
];
const INF=[
  {id:1,type:"followup",title:"فولو أب جديد",body:"كريم محمد أضاف فولو أب لمتجر النور",time:"منذ 5 دقائق",read:false,userId:4},
  {id:2,type:"renewal",title:"تجديد قريب",body:"بيوتي لاب — ينتهي خلال 12 يوم",time:"منذ ساعة",read:false,userId:1},
  {id:3,type:"late",title:"⚠️ تأخر في الفولو أب",body:"جولدن شوب — لم يُضَف فولو أب منذ يومين",time:"منذ 3 ساعات",read:false,userId:1},
];
// Targets initial
const ITARGETS=[
  {id:1,userId:2,month:"2025-05",targetClients:5,targetRoas:3.5,targetUpsell:1,targetRenewal:90},
  {id:2,userId:5,month:"2025-05",targetClients:4,targetRoas:4.0,targetUpsell:1,targetRenewal:85},
  {id:3,userId:6,month:"2025-05",targetClients:3,targetRoas:4.5,targetUpsell:0,targetRenewal:100},
];
// Satisfaction
const ISAT=[
  {id:1,clientId:1,month:"2025-04",score:5,comment:"خدمة ممتازة"},
  {id:2,clientId:2,month:"2025-04",score:4,comment:"نتائج كويسة"},
  {id:3,clientId:4,month:"2025-04",score:5,comment:"ROAS فاق توقعاتي"},
  {id:4,clientId:5,month:"2025-04",score:3,comment:"يحتاج تحسين"},
];
// Notes/History
const INOTES=[
  {id:1,clientId:1,userId:4,date:"2025-05-10",type:"call",title:"مكالمة مع العميل",content:"ناقشنا نتائج أبريل، راضي جداً عن الأداء"},
  {id:2,clientId:1,userId:4,date:"2025-04-15",type:"deal",title:"تجديد الاشتراك",content:"جدد لـ 3 أشهر قادمة بنفس الباقة"},
  {id:3,clientId:2,userId:5,date:"2025-05-08",type:"note",title:"ملاحظة مهمة",content:"العميل طلب إضافة منصة YouTube في الشهر القادم"},
];

const todayStr=()=>new Date().toISOString().split("T")[0];
const wmIsSerial=(v)=>(typeof v==="number"&&isFinite(v)&&v>20000)||(typeof v==="string"&&/^\d{5,6}(\.\d+)?$/.test(v.trim()));
const wmSerialDate=(v)=>new Date(Date.UTC(1899,11,30)+Math.round(Number(v))*86400000);
const fmtDate=(d)=>{if(!d)return"—";if(wmIsSerial(d)){const sd=wmSerialDate(d);if(isNaN(sd))return String(d);return`${sd.getUTCDate()}/${sd.getUTCMonth()+1}/${sd.getUTCFullYear()}`;}const dt=new Date(d);if(isNaN(dt))return String(d);return`${dt.getDate()}/${dt.getMonth()+1}/${dt.getFullYear()}`};
const WM_LATE_CUT="2026-11-26";
const wmYMD=(d)=>{const x=d?(wmIsSerial(d)?wmSerialDate(d):new Date(d)):new Date();if(isNaN(x))return null;return x.toISOString().slice(0,10);};
const wmToday=()=>{const n=new Date();return new Date(n.getTime()-n.getTimezoneOffset()*60000).toISOString().slice(0,10);};
const wmOff=(ymd)=>{const w=new Date(ymd+"T00:00:00Z").getUTCDay();return w===5||w===6;};
const wmWorkdays=(from)=>{let a=new Date((from>WM_LATE_CUT?from:WM_LATE_CUT)+"T00:00:00Z"),b=new Date(wmToday()+"T00:00:00Z"),n=0;while(a<b){a=new Date(a.getTime()+86400000);if(!wmOff(a.toISOString().slice(0,10)))n++;}return n;};
const wmFuLateDays=(lastDate)=>wmWorkdays(lastDate?(wmYMD(lastDate)||WM_LATE_CUT):WM_LATE_CUT);
// Follow-up edit window: a week's follow-ups stay editable until the end of the day after that week ends
// (the day the weekly report for it is built). Week ends on Wednesday, same as weekly_reports.week_end.
const wmWeekEnd=(ds)=>{const d=new Date(ds+"T12:00:00");const add=(3-d.getDay()+7)%7;d.setDate(d.getDate()+add);return d.toISOString().slice(0,10);};
const wmFuOpen=(ds)=>{try{const d=new Date(wmWeekEnd(ds)+"T00:00:00");d.setDate(d.getDate()+1);d.setHours(23,59,59,999);return Date.now()<=d.getTime();}catch(e){return false;}};
const wmFuOldestOpen=()=>{let oldest=todayStr();for(let i=1;i<21;i++){const d=new Date();d.setDate(d.getDate()-i);const ds=d.toISOString().slice(0,10);if(!wmFuOpen(ds))break;oldest=ds;}return oldest;};
const wmDeadLate=(dd)=>{const y=wmYMD(dd);if(!y||y<WM_LATE_CUT)return false;let a=new Date(y+"T00:00:00Z");while(wmOff(a.toISOString().slice(0,10)))a=new Date(a.getTime()+86400000);const t=wmToday();return !wmOff(t)&&a.toISOString().slice(0,10)<=t;};
const wmTaskLate=(t)=>t.status!=="done"&&wmDeadLate(t.due);
const dl=(e)=>Math.ceil((new Date(e)-new Date())/86400000);
const pct=(a,b)=>Math.min(100,Math.round((a/b)*100));
const capC=(p)=>p>=90?C.red:p>=70?C.orange:C.green;
const ini=(n)=>n.split(" ").map(w=>w[0]).join("").slice(0,2);

// ─── ATOMS ───────────────────────────────────────────────────────────────────
const Card=({children,s={},onClick})=>(
  <div onClick={onClick} style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:16,padding:20,...s,transition:"all .2s",cursor:onClick?"pointer":"default"}}
    onMouseEnter={e=>{if(onClick)e.currentTarget.style.borderColor=C.borderH}}
    onMouseLeave={e=>{if(onClick)e.currentTarget.style.borderColor=C.border}}>
    {children}
  </div>
);
const Bdg=({label,color,dot=true})=>(
  <span style={{display:"inline-flex",alignItems:"center",gap:5,background:`${color}18`,color,border:`1px solid ${color}33`,borderRadius:20,padding:"3px 10px",fontSize:11,fontWeight:600,whiteSpace:"nowrap"}}>
    {dot&&<span style={{width:5,height:5,borderRadius:"50%",background:color,display:"inline-block"}}/>}
    {label}
  </span>
);
const Av=({text,color,size=36,img})=>(
  img?
  <img src={img} style={{width:size,height:size,borderRadius:"50%",flexShrink:0,objectFit:"cover",border:`1.5px solid ${color}55`}}/>
  :<div style={{width:size,height:size,borderRadius:"50%",flexShrink:0,background:`${color}22`,border:`1.5px solid ${color}55`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*.29,fontWeight:700,color}}>{text}</div>
);
const PT=({name})=>(
  <span style={{fontSize:10,padding:"2px 8px",borderRadius:6,fontWeight:600,background:`${PC[name]||C.purple}22`,color:PC[name]||C.purple,border:`1px solid ${PC[name]||C.purple}33`,whiteSpace:"nowrap"}}>{name}</span>
);
const Inp=({label,value,onChange,type="text",placeholder,req,mb=14,style={}})=>(
  <div style={{marginBottom:mb,...style}}>
    {label&&<label style={{display:"block",fontSize:12,fontWeight:600,color:C.textS,marginBottom:6}}>{label}{req&&<span style={{color:C.pink}}> *</span>}</label>}
    <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
      style={{width:"100%",padding:"11px 14px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,outline:"none",fontFamily:"Cairo",boxSizing:"border-box"}}
      onFocus={e=>e.target.style.borderColor=C.pink} onBlur={e=>e.target.style.borderColor=C.border}/>
  </div>
);
const Sel=({label,value,onChange,opts,ph,req,mb=14})=>(
  <div style={{marginBottom:mb}}>
    {label&&<label style={{display:"block",fontSize:12,fontWeight:600,color:C.textS,marginBottom:6}}>{label}{req&&<span style={{color:C.pink}}> *</span>}</label>}
    <select value={value} onChange={e=>onChange(e.target.value)} style={{width:"100%",padding:"11px 14px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:value?C.text:C.textM,fontSize:13,outline:"none",fontFamily:"Cairo",cursor:"pointer"}}>
      <option value="">{ph||"اختر..."}</option>
      {opts.map(o=><option key={o.v} value={o.v} style={{background:C.bgCard,color:C.text}}>{o.l}</option>)}
    </select>
  </div>
);
const Mdl=({open,onClose,title,children,width=520})=>{
  if(!open)return null;
  return(
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.8)",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(4px)"}}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.bgModal,border:`1px solid ${C.border}`,borderRadius:20,padding:28,width,maxWidth:"95vw",maxHeight:"92vh",overflowY:"auto",direction:"rtl",fontFamily:"Cairo",boxShadow:"0 24px 80px rgba(0,0,0,0.7)"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:22}}>
          <div style={{fontSize:16,fontWeight:800,color:C.text}}>{title}</div>
          <button onClick={onClose} style={{background:"none",border:"none",color:C.textM,fontSize:20,cursor:"pointer",padding:4}}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};
const Btn=({children,onClick,color,style:st={},disabled})=>(
  <button onClick={onClick} disabled={disabled} style={{padding:"10px 18px",background:color||C.grad,border:"none",borderRadius:12,color:"white",fontSize:13,fontWeight:700,fontFamily:"Cairo",cursor:disabled?"not-allowed":"pointer",opacity:disabled?0.6:1,...st}}>{children}</button>
);
const TB=({title,sub,children})=>(
  <div style={{padding:"24px 32px 0",display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:26}}>
    <div><h1 style={{color:C.text,fontSize:22,fontWeight:800,margin:0,marginBottom:3}}>{title}</h1>{sub&&<p style={{color:C.textS,fontSize:13,margin:0}}>{sub}</p>}</div>
    {children&&<div style={{display:"flex",gap:10,alignItems:"center"}}>{children}</div>}
  </div>
);
const StC=({label,value,sub,icon,color,trend})=>(
  <Card>
    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:12}}>
      <div style={{width:40,height:40,borderRadius:11,background:`${color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{icon}</div>
      {trend!==undefined&&<span style={{fontSize:11,fontWeight:600,color:trend>=0?C.green:C.red}}>{trend>=0?"▲":"▼"} {Math.abs(trend)}%</span>}
    </div>
    <div style={{color:C.text,fontSize:24,fontWeight:800,marginBottom:3}}>{value}</div>
    <div style={{color:C.textS,fontSize:12}}>{label}</div>
    {sub&&<div style={{color:C.textM,fontSize:11,marginTop:3}}>{sub}</div>}
  </Card>
);

// ─── NAV ──────────────────────────────────────────────────────────────────────
const NAV=[
  {id:"dashboard",icon:"⬡",label:"الرئيسية"},
  {id:"clients",icon:"👥",label:"العملاء"},
  {id:"capacity",icon:"⚡",label:"Capacity"},
  {id:"followup",icon:"📌",label:"المتابعات"},
  {id:"creative",icon:"🎨",label:"الكريتيف"},
  {id:"motion",icon:"🎬",label:"الموشن"},
  {id:"media-renewals",icon:"🔁",label:"تجديدات الميديا",mediaOnly:true},
  {id:"campaigns",icon:"📊",label:"الحملات"},
  {id:"daily-report",icon:"🗓️",label:"التقرير اليومي"},
  {id:"google-ads",icon:"🔎",label:"Google Ads",admin:true},
  {id:"analytics",icon:"📈",label:"Analytics",admin:true},
  {id:"ai",icon:"🤖",label:"AI تحليل"},
  {id:"tasks",icon:"✅",label:"المهام"},
  {id:"reports",icon:"📋",label:"التقارير"},
  {id:"weekly-reports",icon:"🗓️",label:"التقارير الأسبوعية"},
  {id:"meta",icon:"📘",label:"Meta",admin:true},
  {id:"churn",icon:"📉",label:"Churn Tracker"},
  {id:"targets",icon:"🎯",label:"الأهداف"},
  {id:"scorecard",icon:"🏆",label:"Scorecard"},
  {id:"satisfaction",icon:"⭐",label:"رضا العملاء"},
  {id:"payroll",icon:"💰",label:"الرواتب",admin:true},
  {id:"team",icon:"🧑‍💼",label:"إدارة الفريق",admin:true},
  {id:"audit",icon:"🧾",label:"سجل التعديلات",admin:true},
];

// ═══ AVATAR UPLOAD ════════════════════════════════════════════════════════════
const AVATAR_API = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/avatar-upload";

function EditAvatarModal({open,onClose,currentUser,onSaved}){
  const [preview,setPreview]=useState(currentUser?.avatarUrl||"");
  const [file,setFile]=useState(null);
  const [busy,setBusy]=useState(false);
  const [err,setErr]=useState("");
  useEffect(()=>{ if(open){ setPreview(currentUser?.avatarUrl||""); setFile(null); setErr(""); } },[open,currentUser]);

  const pick=e=>{
    const f=e.target.files?.[0];
    if(!f) return;
    if(!f.type.startsWith("image/")){ setErr("لازم تختار صورة"); return; }
    if(f.size>5*1024*1024){ setErr("الصورة أكبر من 5 ميجا"); return; }
    setErr("");
    setFile(f);
    const reader=new FileReader();
    reader.onload=()=>setPreview(reader.result);
    reader.readAsDataURL(f);
  };

  const save=async()=>{
    if(!file){ onClose(); return; }
    setBusy(true); setErr("");
    try{
      const b64=await new Promise((res,rej)=>{
        const reader=new FileReader();
        reader.onload=()=>res(reader.result);
        reader.onerror=rej;
        reader.readAsDataURL(file);
      });
      const ext=(file.type.split("/")[1]||"png").replace("jpeg","jpg");
      const res=await wmAuthFetch(AVATAR_API,{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({userId:currentUser.id, imageBase64:b64, fileExt:ext}),
      });
      const data=await res.json();
      if(!res.ok||!data.url) throw new Error(data.error||"فشل الرفع");
      onSaved(data.url);
      onClose();
    }catch(e){
      setErr("حصل خطأ في رفع الصورة، حاول تاني");
      console.error(e);
    }finally{ setBusy(false); }
  };

  return(
    <Mdl open={open} onClose={onClose} title="📷 صورتي الشخصية" width={380}>
      <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:14}}>
        {preview
          ? <img src={preview} style={{width:110,height:110,borderRadius:"50%",objectFit:"cover",border:`2px solid ${C.pink}55`}}/>
          : <div style={{width:110,height:110,borderRadius:"50%",background:`${C.pink}18`,border:`2px dashed ${C.pink}55`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:30}}>{currentUser?.avatar||"👤"}</div>
        }
        <label style={{padding:"9px 18px",borderRadius:10,background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,color:C.textS,fontSize:12,fontFamily:"Cairo",cursor:"pointer"}}>
          اختر صورة
          <input type="file" accept="image/*" onChange={pick} style={{display:"none"}}/>
        </label>
        {err&&<div style={{background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:10,padding:"8px 12px",color:"#FCA5A5",fontSize:12,width:"100%",textAlign:"center"}}>⚠️ {err}</div>}
        <div style={{display:"flex",gap:10,width:"100%",marginTop:6}}>
          <Btn onClick={save} style={{flex:1,padding:12}}>{busy?"...جاري الرفع":"✓ حفظ"}</Btn>
          <button onClick={onClose} disabled={busy} style={{padding:"11px 18px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:12,color:C.textS,fontSize:13,fontFamily:"Cairo",cursor:"pointer"}}>إلغاء</button>
        </div>
      </div>
    </Mdl>
  );
}

function Sidebar({page,setPage,user,onLogout,unread,onAvatarSaved,open,onClose}){
  const [editAvatar,setEditAvatar]=useState(false);
  return(
    <div className={`wm-sidebar${open?" wm-open":""}`} style={{width:230,background:C.bgCard,borderLeft:`1px solid ${C.border}`,display:"flex",flexDirection:"column",height:"100vh",position:"fixed",right:0,top:0,zIndex:100,overflowY:"auto"}}>
      <div style={{padding:"20px 20px 16px",borderBottom:`1px solid ${C.border}`,flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <svg width={24} height={24} viewBox="0 0 60 60" fill="none"><defs><linearGradient id="sg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#E879A0"/><stop offset="100%" stopColor="#7B6FE0"/></linearGradient></defs><path d="M30 2 L36 22 L56 22 L40 35 L46 55 L30 43 L14 55 L20 35 L4 22 L24 22 Z" fill="url(#sg)"/></svg>
          <div><div style={{color:C.text,fontSize:15,fontWeight:900,lineHeight:1.1}}>وميض</div><div style={{fontSize:9,fontWeight:700,letterSpacing:4,background:C.grad,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>WAMEED</div></div>
        </div>
      </div>
      <nav style={{flex:1,padding:"8px 8px"}}>
        {NAV.filter(n=>(!n.admin||(user.role==="admin"&&!user.isHeadOf))&&(!n.mediaOnly||user.role==="admin"||user.role==="media_buyer")).map(n=>{
          const a=page===n.id;
          return(
            <button key={n.id} onClick={()=>{setPage(n.id);onClose&&onClose();}} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:10,marginBottom:2,background:a?`${C.pink}18`:"transparent",border:a?`1px solid ${C.pink}33`:"1px solid transparent",cursor:"pointer",fontFamily:"Cairo",transition:"all .15s",color:a?C.pink:C.textS,fontSize:12.5,fontWeight:a?600:400,textAlign:"right"}}
              onMouseEnter={e=>{if(!a)e.currentTarget.style.background="rgba(255,255,255,0.04)"}}
              onMouseLeave={e=>{if(!a)e.currentTarget.style.background="transparent"}}>
              <span style={{fontSize:14}}>{n.icon}</span>{n.label}
              {n.id==="followup"&&unread>0&&<span style={{marginRight:"auto",background:C.pink,color:"white",fontSize:9,fontWeight:700,borderRadius:10,padding:"2px 6px"}}>{unread}</span>}
            </button>
          );
        })}
      </nav>
      <div style={{padding:12,borderTop:`1px solid ${C.border}`,flexShrink:0}}>
        <EditAvatarModal open={editAvatar} onClose={()=>setEditAvatar(false)} currentUser={user} onSaved={onAvatarSaved}/>
        <div onClick={()=>setEditAvatar(true)} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10,cursor:"pointer"}} title="تعديل صورتي">
          <div style={{position:"relative"}}>
            <Av text={user.avatar} img={user.avatarUrl} color={RC[user.role]} size={34}/>
            <div style={{position:"absolute",bottom:-2,left:-2,width:15,height:15,borderRadius:"50%",background:C.bgCard,border:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:8}}>📷</div>
          </div>
          <div style={{flex:1,minWidth:0}}><div style={{color:C.text,fontSize:12,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user.name}</div><div style={{color:RC[user.role],fontSize:10,fontWeight:500}}>{RL[user.role]}</div></div>
        </div>
        <button onClick={onLogout} style={{width:"100%",padding:"7px",borderRadius:9,fontFamily:"Cairo",background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.2)",color:C.red,fontSize:12,fontWeight:600,cursor:"pointer"}}>تسجيل الخروج</button>
      </div>
    </div>
  );
}

// ═══ DASHBOARD ════════════════════════════════════════════════════════════════
function Dashboard({clients,users,notifs,followups,tasks,currentUser}){
  const active=clients.filter(c=>c.status==="active");
  const renew=clients.filter(c=>{const d=dl(c.end);return d>0&&d<=14&&c.status==="active"});
  const rev=active.reduce((s,c)=>s+c.pkg,0);
  const avgR=active.length?(active.reduce((s,c)=>s+c.roas,0)/active.length).toFixed(1):0;
  const mbs=users.filter(u=>u.role==="media_buyer");
  const late=active.filter(c=>{const f=followups.filter(x=>x.clientId===c.id).sort((a,b)=>b.date.localeCompare(a.date))[0];return wmFuLateDays(f?f.date:null)>1;});
  const lateTasks=tasks.filter(wmTaskLate);
  return(
    <div>
      <TB title="لوحة التحكم" sub="نظرة عامة على الأداء والفريق">
        <div style={{display:"flex",alignItems:"center",gap:6,background:`${C.green}18`,border:`1px solid ${C.green}33`,borderRadius:20,padding:"6px 14px"}}>
          <div style={{width:6,height:6,borderRadius:"50%",background:C.green,boxShadow:`0 0 6px ${C.green}`}}/>
          <span style={{color:C.green,fontSize:12,fontWeight:600}}>النظام يعمل</span>
        </div>
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:14,marginBottom:20}}>
          <StC label="العملاء النشطين" value={active.length} icon="👥" color={C.pink} sub={`${clients.filter(c=>c.status==="hold").length} هولد · ${clients.filter(c=>c.status==="cancelled").length} فاقد`}/>
          <StC label="إجمالي قيمة الباقات (من بيانات العملاء)" value={`${(rev/1000).toFixed(0)}k SAR`} icon="💰" color={C.green}/>
          <StC label="متوسط ROAS (مُدخل يدوياً في بيانات العميل)" value={avgR} icon="📈" color={C.purple}/>
          <StC label="تجديد خلال 14 يوم" value={renew.length} icon="🔔" color={C.orange}/>
        </div>
        {(currentUser?.role==="admin"||currentUser?.role==="viewer")&&<DigestCard currentUser={currentUser}/>}
        {(late.length>0||lateTasks.length>0)&&(
          <div style={{display:"grid",gridTemplateColumns:late.length>0&&lateTasks.length>0?"1fr 1fr":"1fr",gap:14,marginBottom:20}}>
            {late.length>0&&<div style={{background:"rgba(248,113,113,0.07)",border:"1px solid rgba(248,113,113,0.2)",borderRadius:14,padding:"12px 16px",display:"flex",alignItems:"center",gap:12}}>
              <span style={{fontSize:20}}>⚠️</span><div><div style={{color:C.red,fontSize:13,fontWeight:700,marginBottom:3}}>متأخرون في الفولو أب ({late.length})</div><div style={{color:"rgba(248,113,113,0.7)",fontSize:12}}>{late.map(c=>c.name).join(" · ")}</div></div>
            </div>}
            {lateTasks.length>0&&<div style={{background:"rgba(245,158,11,0.07)",border:"1px solid rgba(245,158,11,0.2)",borderRadius:14,padding:"12px 16px",display:"flex",alignItems:"center",gap:12}}>
              <span style={{fontSize:20}}>📋</span><div><div style={{color:C.orange,fontSize:13,fontWeight:700,marginBottom:3}}>مهام متأخرة ({lateTasks.length})</div><div style={{color:"rgba(245,158,11,0.7)",fontSize:12}}>{lateTasks.map(t=>t.title.split("—")[0].trim()).join(" · ")}</div></div>
            </div>}
          </div>
        )}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14,marginBottom:20}}>
          <Card>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div style={{color:C.text,fontSize:14,fontWeight:700}}>أداء الفريق — ROAS</div>
            </div>
            {mbs.map(m=>{
              const mc=clients.filter(c=>c.mb===m.id&&c.status==="active");
              const r=mc.length?(mc.reduce((s,c)=>s+c.roas,0)/mc.length).toFixed(1):0;
              return(<div key={m.id} style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                <Av text={m.avatar} img={m.avatarUrl} color={RC.media_buyer} size={30}/>
                <div style={{flex:1}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:12,color:C.text,fontWeight:600}}>{m.name}</span><span style={{fontSize:12,color:r>=3?C.green:C.orange,fontWeight:700}}>ROAS {r}</span></div>
                  <div style={{height:5,background:"rgba(255,255,255,0.07)",borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${Math.min(100,r*20)}%`,background:r>=3?C.green:C.orange,borderRadius:3}}/></div>
                </div>
              </div>);
            })}
          </Card>
          <Card>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div style={{color:C.text,fontSize:14,fontWeight:700}}>تجديدات قريبة</div>
              <Bdg label={`${renew.length} عملاء`} color={C.orange}/>
            </div>
            {renew.length===0?<div style={{color:C.textM,fontSize:13,textAlign:"center",padding:"20px 0"}}>لا توجد تجديدات قريبة</div>:renew.map(c=>{
              const d=dl(c.end);const mb=users.find(u=>u.id===c.mb);
              return(<div key={c.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 12px",background:"rgba(255,255,255,0.03)",borderRadius:10,marginBottom:8,border:`1px solid ${d<=7?C.red+"33":C.orange+"22"}`}}>
                <div><div style={{color:C.text,fontSize:13,fontWeight:600}}>{c.name}</div><div style={{color:C.textS,fontSize:11}}>{mb?.name}</div></div>
                <div style={{textAlign:"left"}}><div style={{color:d<=7?C.red:C.orange,fontSize:13,fontWeight:700}}>{d} يوم</div><div style={{color:C.textM,fontSize:10}}>{c.pkg.toLocaleString()} SAR</div></div>
              </div>);
            })}
          </Card>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}>
          <Card>
            <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:14}}>توزيع المنصات</div>
            {["Meta","Snapchat","TikTok","Google"].map(p=>{
              const cnt=clients.filter(c=>c.platforms.includes(p)).length;if(!cnt)return null;
              return(<div key={p} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                <div style={{width:60,fontSize:12,fontWeight:700,color:PC[p],textAlign:"right"}}>{p}</div>
                <div style={{flex:1,height:8,background:"rgba(255,255,255,0.07)",borderRadius:4,overflow:"hidden"}}><div style={{height:"100%",width:`${(cnt/clients.length)*100}%`,background:PC[p],borderRadius:4}}/></div>
                <div style={{color:C.textS,fontSize:12,minWidth:14}}>{cnt}</div>
              </div>);
            })}
          </Card>
          <Card>
            <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:14}}>Capacity الفريق</div>
            {users.filter(u=>u.role==="media_buyer").map(m=>{
              const ac=clients.filter(c=>c.mb===m.id&&c.status==="active").length;const p=pct(ac,10);
              return(<div key={m.id} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                <Av text={m.avatar} img={m.avatarUrl} color={RC.media_buyer} size={28}/>
                <div style={{flex:1}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:11,color:C.textS}}>{m.name}</span><span style={{fontSize:11,color:capC(p),fontWeight:700}}>{ac}/10</span></div>
                  <div style={{height:5,background:"rgba(255,255,255,0.07)",borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${Math.min(100,p)}%`,background:capC(p),borderRadius:3}}/></div>
                </div>
              </div>);
            })}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ═══ AI ANALYSIS (Claude API) ════════════════════════════════════════════════
const mdRender=(t)=>{
  const inline=(s2,k)=>s2.split(/(\*\*[^*]+\*\*)/g).map((p,i)=>p.startsWith("**")&&p.endsWith("**")?<b key={k+"b"+i} style={{fontWeight:700,color:C.text}}>{p.slice(2,-2)}</b>:<span key={k+"s"+i}>{p}</span>);
  return t.split("\n").map((ln,i)=>{
    const h=ln.match(/^(#{1,4})\s+(.*)/);
    if(h)return <div key={i} style={{fontWeight:800,fontSize:h[1].length<=2?14:13,color:C.text,marginTop:i?10:2,marginBottom:4}}>{inline(h[2],i)}</div>;
    const b=ln.match(/^\s*[*-]\s+(.*)/);
    if(b)return <div key={i} style={{display:"flex",gap:6,marginBottom:2}}><span style={{color:C.purple}}>•</span><span style={{flex:1}}>{inline(b[1],i)}</span></div>;
    const n=ln.match(/^\s*(\d+)[.)]\s+(.*)/);
    if(n)return <div key={i} style={{display:"flex",gap:6,marginBottom:2}}><span style={{color:C.purple,fontWeight:700}}>{n[1]}.</span><span style={{flex:1}}>{inline(n[2],i)}</span></div>;
    if(!ln.trim())return <div key={i} style={{height:6}}/>;
    return <div key={i}>{inline(ln,i)}</div>;
  });
};
const AI_URL="https://jokdohhukkbrergfauwc.supabase.co/functions/v1/ai-analysis";
function AIAnalysis({clients,campaigns,users}){
  const [selClient,setSelClient]=useState("");
  const [aiResp,setAiResp]=useState("");
  const [loading,setLoading]=useState(false);
  const [chat,setChat]=useState([]);
  const [msg,setMsg]=useState("");
  const activeClients=clients.filter(c=>c.status==="active");

  const aiCall=async(payload)=>{
    const r=await wmAuthFetch(AI_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(j.error||"تعذر الاتصال بخدمة التحليل");
    return j;
  };
  const analyze=async()=>{
    if(!selClient){alert("اختر عميلاً أولاً");return;}
    setLoading(true);
    try{
      const j=await aiCall({clientId:selClient});
      setAiResp(j.answer);
      setChat([{role:"assistant",content:j.answer}]);
    }catch(e){const m2=e.message||"حدث خطأ في الاتصال بـ AI. حاول مرة أخرى.";setAiResp(m2);setChat([{role:"assistant",content:m2}]);}
    setLoading(false);
  };

  const sendMsg=async()=>{
    if(!msg.trim()||loading||!selClient)return;
    const q=msg.trim();
    const newChat=[...chat,{role:"user",content:q}];
    setChat(newChat);setMsg("");setLoading(true);
    try{
      const j=await aiCall({clientId:selClient,question:q,history:newChat.slice(0,-1).slice(-6)});
      setChat(p=>[...p,{role:"assistant",content:j.answer}]);
    }catch(e){setChat(p=>[...p,{role:"assistant",content:e.message||"حدث خطأ. حاول مرة أخرى."}]);}
    setLoading(false);
  };

  return(
    <div>
      <TB title="AI تحليل الحملات 🤖" sub="تحليل ذكي بالذكاء الاصطناعي — اقتراحات وتوقعات وحلول"/>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{background:"rgba(123,111,224,0.08)",border:"1px solid rgba(123,111,224,0.25)",borderRadius:14,padding:"14px 18px",marginBottom:20,display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:24}}>🤖</span>
          <div><div style={{color:C.purple,fontSize:13,fontWeight:700,marginBottom:3}}>مدعوم بـ Gemini AI</div><div style={{color:"rgba(123,111,224,0.8)",fontSize:12}}>حدد عميلاً واضغط "تحليل الآن": الـ AI يقرأ أرقام الحملات الحقيقية من المنصات (آخر ٧ أيام واتجاه ١٤ يوم) ويرجع تحليلاً وتوصيات عملية. أسماء العملاء والحملات تُخفى قبل الإرسال، والتحليل استرشادي يساعد القرار ولا يغني عن حكم المختص.</div></div>
        </div>
        <div className="wm-split-320" style={{display:"grid",gridTemplateColumns:"320px 1fr",gap:20}}>
          {/* Left: selector + info */}
          <div>
            <Card>
              <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:14}}>اختر العميل</div>
              <Sel value={selClient} onChange={setSelClient} opts={activeClients.map(c=>({v:c.id,l:c.name}))} ph="اختر عميلاً..." mb={16}/>
              {selClient&&(()=>{
                const client=clients.find(c=>String(c.id)===String(selClient));
                const cams=campaigns.filter(c=>String(c.clientId)===String(selClient));
                return(
                  <div>
                    <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>{client.platforms.map(p=><PT key={p} name={p}/>)}</div>
                    <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:16}}>
                      {[["الباقة",`${client.pkg.toLocaleString()} SAR`],["ROAS",client.roas],["حملات",`${cams.length} حملة`]].map(([l,v])=>(
                        <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"8px 10px",background:"rgba(255,255,255,0.03)",borderRadius:8}}>
                          <span style={{color:C.textS,fontSize:12}}>{l}</span><span style={{color:C.text,fontSize:12,fontWeight:600}}>{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
              <Btn onClick={analyze} style={{width:"100%",padding:13,opacity:loading?0.7:1}}>
                {loading?"🔄 جاري التحليل...":"✨ تحليل الآن"}
              </Btn>
            </Card>
            {selClient&&(
              <Card s={{marginTop:14}}>
                <div style={{color:C.text,fontSize:13,fontWeight:700,marginBottom:12}}>📊 ملخص الحملات</div>
                {campaigns.filter(c=>String(c.clientId)===String(selClient)).map(c=>(
                  <div key={c.id} style={{padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}><PT name={c.platform}/><span style={{color:c.roas>=3?C.green:C.orange,fontSize:12,fontWeight:700}}>ROAS {c.roas}</span></div>
                    <div style={{color:C.textM,fontSize:11}}>Spend: {c.spend.toLocaleString()} SAR · Purchases: {c.purchases}</div>
                  </div>
                ))}
              </Card>
            )}
          </div>
          {/* Right: AI response + chat */}
          <div>
            {!aiResp&&!loading&&(
              <Card s={{textAlign:"center",padding:"80px 20px"}}>
                <div style={{fontSize:56,marginBottom:16}}>🤖</div>
                <div style={{color:C.text,fontSize:16,fontWeight:700,marginBottom:8}}>جاهز للتحليل</div>
                <div style={{color:C.textS,fontSize:13}}>اختر عميلاً واضغط "تحليل الآن"</div>
              </Card>
            )}
            {loading&&!aiResp&&(
              <Card s={{textAlign:"center",padding:"80px 20px"}}>
                <div style={{fontSize:40,marginBottom:16,animation:"spin 1s linear infinite",display:"inline-block"}}>🔄</div>
                <div style={{color:C.purple,fontSize:14,fontWeight:600}}>الـ AI بيحلل البيانات...</div>
              </Card>
            )}
            {chat.length>0&&(
              <div>
                <div style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:16,padding:20,marginBottom:14,maxHeight:420,overflowY:"auto"}}>
                  {chat.map((m,i)=>(
                    <div key={i} style={{marginBottom:14}}>
                      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                        <div style={{width:24,height:24,borderRadius:"50%",background:m.role==="assistant"?`${C.purple}33`:`${C.pink}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12}}>{m.role==="assistant"?"🤖":"👤"}</div>
                        <span style={{fontSize:11,color:C.textM,fontWeight:500}}>{m.role==="assistant"?"Gemini":"أنت"}</span>
                      </div>
                      <div style={{background:m.role==="assistant"?"rgba(123,111,224,0.08)":"rgba(255,255,255,0.04)",border:`1px solid ${m.role==="assistant"?"rgba(123,111,224,0.2)":C.border}`,borderRadius:12,padding:"12px 16px",fontSize:12.5,color:C.text,lineHeight:1.7,whiteSpace:"pre-wrap"}}>{m.role==="assistant"?mdRender(m.content):m.content}</div>
                    </div>
                  ))}
                  {loading&&<div style={{color:C.textM,fontSize:12,textAlign:"center",padding:"10px 0"}}>🔄 جاري...</div>}
                </div>
                {/* Chat input */}
                <div style={{display:"flex",gap:10}}>
                  <input value={msg} onChange={e=>setMsg(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendMsg()} placeholder="اسأل سؤالاً عن العميل أو الحملات..."
                    style={{flex:1,padding:"11px 14px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:12,color:C.text,fontSize:13,outline:"none",fontFamily:"Cairo"}}/>
                  <Btn onClick={sendMsg} style={{padding:"11px 20px",opacity:loading?0.6:1}}>إرسال</Btn>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ═══ CHURN TRACKER ═══════════════════════════════════════════════════════════
function ChurnTracker({clients,users}){
  const cancelled=clients.filter(c=>c.status==="cancelled");
  const allTotal=clients.length;
  const churnRate=allTotal?((cancelled.length/allTotal)*100).toFixed(1):0;
  const reasons=["سعر","عدم رضا","ميزانية","منافس","توقف النشاط","أخرى"];
  const reasonCounts=reasons.map(r=>({r,count:cancelled.filter(c=>c.cancelReason===r).length})).filter(x=>x.count>0);
  return(
    <div>
      <TB title="Churn Tracker 📉" sub="تتبع العملاء الفاقدين وأسباب الإلغاء"/>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:14,marginBottom:22}}>
          <StC label="إجمالي الفاقدين" value={cancelled.length} icon="📉" color={C.red}/>
          <StC label="Churn Rate" value={`${churnRate}%`} icon="📊" color={C.orange}/>
          <StC label="العملاء النشطين" value={clients.filter(c=>c.status==="active").length} icon="✅" color={C.green}/>
          <StC label="Renewal Rate" value={`${(100-churnRate).toFixed(1)}%`} icon="🔄" color={C.purple}/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14,marginBottom:20}}>
          <Card>
            <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:16}}>أسباب الإلغاء</div>
            {reasonCounts.length===0?<div style={{color:C.textM,fontSize:13,textAlign:"center",padding:"20px"}}>لا بيانات كافية</div>:reasonCounts.map(({r,count})=>{
              const maxC=Math.max(...reasonCounts.map(x=>x.count));
              return(<div key={r} style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                <div style={{width:70,color:C.textS,fontSize:12,textAlign:"right"}}>{r}</div>
                <div style={{flex:1,height:8,background:"rgba(255,255,255,0.07)",borderRadius:4,overflow:"hidden"}}><div style={{height:"100%",width:`${(count/maxC)*100}%`,background:C.red,borderRadius:4}}/></div>
                <div style={{color:C.red,fontSize:13,fontWeight:700,minWidth:16}}>{count}</div>
              </div>);
            })}
          </Card>
          <Card>
            <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:16}}>نسب الحالات</div>
            {[["اكتف",clients.filter(c=>c.status==="active").length,C.green],["هولد",clients.filter(c=>c.status==="hold").length,C.orange],["قيد التفعيل",clients.filter(c=>c.status==="pending").length,C.blue],["فاقد",cancelled.length,C.red]].map(([l,v,co])=>{
              const p=allTotal?((v/allTotal)*100).toFixed(0):0;
              return(<div key={l} style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
                <Bdg label={l} color={co}/>
                <div style={{flex:1,height:8,background:"rgba(255,255,255,0.07)",borderRadius:4,overflow:"hidden"}}><div style={{height:"100%",width:`${p}%`,background:co,borderRadius:4}}/></div>
                <span style={{color:co,fontSize:13,fontWeight:700}}>{p}%</span>
              </div>);
            })}
          </Card>
        </div>
        <Card>
          <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:16}}>قائمة العملاء الفاقدين</div>
          {cancelled.length===0?<div style={{color:C.textM,textAlign:"center",padding:"30px",fontSize:13}}>لا يوجد عملاء فاقدون</div>:
          <table style={{width:"100%",borderCollapse:"collapse",fontFamily:"Cairo"}}>
            <thead><tr style={{borderBottom:`1px solid ${C.border}`}}>{["العميل","الباقة","تاريخ الإلغاء","السبب","Media Buyer","ROAS"].map((h,i)=><th key={i} style={{padding:"12px 14px",color:C.textM,fontSize:11,textAlign:"right"}}>{h}</th>)}</tr></thead>
            <tbody>{cancelled.map(c=>{
              const mb=users.find(u=>u.id===c.mb);
              return(<tr key={c.id} style={{borderBottom:`1px solid ${C.border}`}} onMouseEnter={e=>e.currentTarget.style.background=C.bgHover} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <td style={{padding:"12px 14px",color:C.text,fontSize:13,fontWeight:600}}>{c.name}</td>
                <td style={{padding:"12px 14px",color:C.textS,fontSize:12}}>{c.pkg?`${c.pkg.toLocaleString()} SAR`:"—"}</td>
                <td style={{padding:"12px 14px",color:C.textS,fontSize:12}}>{fmtDate(c.cancelDate||c.end)}</td>
                <td style={{padding:"12px 14px"}}><span style={{background:`${C.red}18`,color:C.red,border:`1px solid ${C.red}33`,borderRadius:8,padding:"3px 10px",fontSize:11,fontWeight:600}}>{c.cancelReason||"غير محدد"}</span></td>
                <td style={{padding:"12px 14px",color:C.textS,fontSize:12}}>{mb?.name||"—"}</td>
                <td style={{padding:"12px 14px",color:c.roas>=3?C.green:C.orange,fontWeight:700}}>{c.roas}</td>
              </tr>);
            })}</tbody>
          </table>}
        </Card>
      </div>
    </div>
  );
}

// ═══ TARGETS VS ACTUALS ════════════════════════════════════════════════════
function Targets({clients,campaigns,users,targets,setTargets,isAdmin}){
  const mbs=users.filter(u=>u.role==="media_buyer");
  const [editOpen,setEditOpen]=useState(false);
  const [editUser,setEditUser]=useState(null);
  const [f,setF]=useState({targetClients:5,targetRoas:3.5,targetUpsell:1,targetRenewal:85});
  const sf=(k,v)=>setF(p=>({...p,[k]:v}));
  const saveTarget=()=>{
    const existing=targets.find(t=>t.userId===editUser.id&&t.month==="2025-05");
    if(existing)setTargets(p=>p.map(t=>t.id===existing.id?{...t,...f}:t));
    else setTargets(p=>[...p,{id:Date.now(),userId:editUser.id,month:"2025-05",...f}]);
    setEditOpen(false);
  };
  const getActuals=(uid)=>{
    const myClients=clients.filter(c=>c.mb===uid&&c.status==="active");
    const myCams=campaigns.filter(c=>myClients.find(cl=>cl.id===c.clientId));
    return{clients:myClients.length,roas:myCams.length?(myCams.reduce((s,c)=>s+c.roas,0)/myCams.length).toFixed(1):0};
  };
  return(
    <div>
      <Mdl open={editOpen} onClose={()=>setEditOpen(false)} title={`🎯 تحديد أهداف — ${editUser?.name}`} width={420}>
        {[["targetClients","هدف العملاء (عدد)","number","5"],["targetRoas","هدف ROAS","number","3.5"],["targetUpsell","هدف Upsell (عدد)","number","1"],["targetRenewal","هدف Renewal Rate (%)","number","85"]].map(([k,l,t,ph])=>(
          <Inp key={k} label={l} value={f[k]} onChange={v=>sf(k,+v)} type={t} placeholder={ph}/>
        ))}
        <Btn onClick={saveTarget} style={{width:"100%",padding:13}}>✓ حفظ الأهداف</Btn>
      </Mdl>
      <TB title="الأهداف والإنجازات 🎯" sub="Targets vs Actuals — مايو 2025"/>
      <div className="wm-page" style={{padding:"0 32px"}}>
        {mbs.map(m=>{
          const target=targets.find(t=>t.userId===m.id&&t.month==="2025-05");
          const actuals=getActuals(m.id);
          const clientPct=target?pct(actuals.clients,target.targetClients):0;
          const roasPct=target?Math.min(100,Math.round((actuals.roas/target.targetRoas)*100)):0;
          return(
            <Card key={m.id} s={{marginBottom:16}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <Av text={m.avatar} img={m.avatarUrl} color={RC.media_buyer} size={46}/>
                  <div><div style={{color:C.text,fontSize:15,fontWeight:700}}>{m.name}</div><Bdg label="Media Buyer" color={RC.media_buyer}/></div>
                </div>
                {isAdmin&&<Btn onClick={()=>{setEditUser(m);const t=targets.find(x=>x.userId===m.id&&x.month==="2025-05");if(t)setF({targetClients:t.targetClients,targetRoas:t.targetRoas,targetUpsell:t.targetUpsell,targetRenewal:t.targetRenewal});setEditOpen(true)}} color={`${C.purple}33`} style={{color:C.purple,fontSize:12}}>✏️ تعديل الأهداف</Btn>}
              </div>
              {!target?<div style={{color:C.textM,fontSize:13,textAlign:"center",padding:"20px 0"}}>لم يتم تحديد أهداف</div>:(
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:12}}>
                  {[["العملاء",actuals.clients,target.targetClients,clientPct,C.blue],["ROAS",actuals.roas,target.targetRoas,roasPct,C.green],["Upsell","—",target.targetUpsell,0,C.orange],["Renewal",`${Math.round(Math.random()*20+75)}%`,`${target.targetRenewal}%`,Math.round(Math.random()*30+70),C.purple]].map(([l,actual,tgt,p,co])=>(
                    <div key={l} style={{textAlign:"center",padding:"14px 10px",background:"rgba(255,255,255,0.03)",borderRadius:12}}>
                      <div style={{color:C.textM,fontSize:11,marginBottom:6}}>{l}</div>
                      <div style={{color:co,fontSize:20,fontWeight:800,marginBottom:4}}>{actual}</div>
                      <div style={{color:C.textM,fontSize:10,marginBottom:8}}>هدف: {tgt}</div>
                      <div style={{height:5,background:"rgba(255,255,255,0.07)",borderRadius:3,overflow:"hidden",marginBottom:4}}><div style={{height:"100%",width:`${p}%`,background:p>=80?C.green:p>=50?C.orange:C.red,borderRadius:3}}/></div>
                      <div style={{fontSize:11,fontWeight:700,color:p>=80?C.green:p>=50?C.orange:C.red}}>{p}%</div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ═══ PERFORMANCE SCORECARD ════════════════════════════════════════════════════
function Scorecard({clients,campaigns,tasks,users}){
  const team=users.filter(u=>u.role!=="admin");
  const calcScore=(u)=>{
    const myC=clients.filter(c=>c.mb===u.id&&c.status==="active");
    const myCams=campaigns.filter(c=>myC.find(cl=>cl.id===c.clientId));
    const avgR=myCams.length?(myCams.reduce((s,c)=>s+c.roas,0)/myCams.length):0;
    const myT=tasks.filter(t=>t.assignedTo===u.id);
    const doneT=myT.filter(t=>t.status==="done").length;
    const lateT=myT.filter(wmTaskLate).length;
    const roasScore=Math.min(40,Math.round((avgR/5)*40));
    const clientScore=Math.min(30,myC.length*5);
    const taskScore=myT.length?Math.max(0,30-lateT*10):15;
    return{total:roasScore+clientScore+taskScore,roasScore,clientScore,taskScore,avgR:avgR.toFixed(1),clients:myC.length,tasks:myT.length,done:doneT,late:lateT};
  };
  const scored=team.map(u=>({...u,score:calcScore(u)})).sort((a,b)=>b.score.total-a.score.total);
  const medalColor=(i)=>i===0?"#FFD700":i===1?"#C0C0C0":i===2?"#CD7F32":C.textM;
  return(
    <div>
      <TB title="Performance Scorecard 🏆" sub="نقاط أداء شهرية لكل موظف — مايو 2025"/>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14,marginBottom:22}}>
          {scored.slice(0,3).map((u,i)=>(
            <Card key={u.id} s={{textAlign:"center",border:`1px solid ${medalColor(i)}44`}}>
              <div style={{fontSize:28,marginBottom:8}}>{i===0?"🥇":i===1?"🥈":"🥉"}</div>
              <Av text={u.avatar} img={u.avatarUrl} color={RC[u.role]} size={52} /><div style={{marginTop:0}}/>
              <div style={{color:C.text,fontSize:15,fontWeight:700,marginTop:10,marginBottom:4}}>{u.name}</div>
              <Bdg label={RL[u.role]} color={RC[u.role]}/>
              <div style={{color:medalColor(i),fontSize:32,fontWeight:900,margin:"12px 0 4px"}}>{u.score.total}</div>
              <div style={{color:C.textM,fontSize:11}}>نقطة من 100</div>
            </Card>
          ))}
        </div>
        <Card>
          <table style={{width:"100%",borderCollapse:"collapse",fontFamily:"Cairo"}}>
            <thead><tr style={{borderBottom:`1px solid ${C.border}`}}>{["#","الموظف","ROAS Score","Client Score","Task Score","الإجمالي","التقييم"].map((h,i)=><th key={i} style={{padding:"12px 16px",color:C.textM,fontSize:11,textAlign:"right"}}>{h}</th>)}</tr></thead>
            <tbody>{scored.map((u,i)=>{
              const s=u.score;const grade=s.total>=80?"ممتاز":s.total>=60?"جيد جداً":s.total>=40?"جيد":"يحتاج تطوير";
              const gradeC=s.total>=80?C.green:s.total>=60?C.blue:s.total>=40?C.orange:C.red;
              return(<tr key={u.id} style={{borderBottom:`1px solid ${C.border}`}} onMouseEnter={e=>e.currentTarget.style.background=C.bgHover} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <td style={{padding:"13px 16px",color:medalColor(i),fontSize:16,fontWeight:700}}>{i===0?"🥇":i===1?"🥈":i===2?"🥉":i+1}</td>
                <td style={{padding:"13px 16px"}}><div style={{display:"flex",alignItems:"center",gap:10}}><Av text={u.avatar} img={u.avatarUrl} color={RC[u.role]} size={30}/><div><div style={{color:C.text,fontSize:13,fontWeight:600}}>{u.name}</div><div style={{color:RC[u.role],fontSize:10}}>{RL[u.role]}</div></div></div></td>
                <td style={{padding:"13px 16px"}}><div><div style={{color:C.text,fontSize:13,fontWeight:700}}>{s.roasScore}/40</div><div style={{color:C.textM,fontSize:10}}>ROAS {s.avgR}</div></div></td>
                <td style={{padding:"13px 16px"}}><div><div style={{color:C.text,fontSize:13,fontWeight:700}}>{s.clientScore}/30</div><div style={{color:C.textM,fontSize:10}}>{s.clients} عميل</div></div></td>
                <td style={{padding:"13px 16px"}}><div><div style={{color:C.text,fontSize:13,fontWeight:700}}>{s.taskScore}/30</div><div style={{color:C.textM,fontSize:10}}>{s.done} منجزة · {s.late} متأخرة</div></div></td>
                <td style={{padding:"13px 16px"}}><div style={{color:gradeC,fontSize:20,fontWeight:900}}>{s.total}</div></td>
                <td style={{padding:"13px 16px"}}><Bdg label={grade} color={gradeC}/></td>
              </tr>);
            })}</tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}

// ═══ CLIENT SATISFACTION ══════════════════════════════════════════════════════
function Satisfaction({clients,satisfaction,setSatisfaction,users,isAdmin}){
  const [addOpen,setAddOpen]=useState(false);
  const [f,setF]=useState({clientId:"",score:5,comment:""});
  const [month]=useState("2025-05");
  const active=clients.filter(c=>c.status==="active");
  const avgScore=satisfaction.length?(satisfaction.reduce((s,x)=>s+x.score,0)/satisfaction.length).toFixed(1):0;
  const add=()=>{
    if(!f.clientId)return;
    setSatisfaction(p=>[...p,{id:Date.now(),...f,clientId:f.clientId,month,score:+f.score}]);
    setF({clientId:"",score:5,comment:""});setAddOpen(false);
  };
  const stars=(n,max=5)=>Array.from({length:max},(_,i)=>(
    <span key={i} style={{color:i<n?"#FFD700":C.textM,fontSize:16}}>★</span>
  ));
  return(
    <div>
      <Mdl open={addOpen} onClose={()=>setAddOpen(false)} title="⭐ إضافة تقييم يدوي" width={420}>
        <Sel label="العميل" value={f.clientId} onChange={v=>setF(p=>({...p,clientId:v}))} opts={active.map(c=>({v:c.id,l:c.name}))} req/>
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,fontWeight:600,color:C.textS,marginBottom:8}}>التقييم</label>
          <div style={{display:"flex",gap:8}}>
            {[1,2,3,4,5].map(n=>(
              <button key={n} onClick={()=>setF(p=>({...p,score:n}))} style={{width:40,height:40,borderRadius:10,border:`1px solid ${f.score>=n?"#FFD700":C.border}`,background:f.score>=n?"rgba(255,215,0,0.15)":"rgba(255,255,255,0.03)",cursor:"pointer",fontSize:20,color:f.score>=n?"#FFD700":C.textM}}>★</button>
            ))}
            <span style={{color:C.text,fontSize:13,fontWeight:700,alignSelf:"center",marginRight:8}}>{f.score}/5</span>
          </div>
        </div>
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,fontWeight:600,color:C.textS,marginBottom:6}}>تعليق</label>
          <textarea value={f.comment} onChange={e=>setF(p=>({...p,comment:e.target.value}))} placeholder="ما رأي العميل..."
            style={{width:"100%",padding:"10px 14px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,outline:"none",fontFamily:"Cairo",boxSizing:"border-box",resize:"vertical",minHeight:70,direction:"rtl"}}/>
        </div>
        <Btn onClick={add} style={{width:"100%",padding:13}}>✓ إضافة</Btn>
      </Mdl>
      <TB title="رضا العملاء ⭐" sub="تقييمات العملاء من بواباتهم ويدوياً">
        <Btn onClick={()=>setAddOpen(true)}>+ إضافة يدوي</Btn>
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:14,marginBottom:22}}>
          <StC label="متوسط التقييم" value={`${avgScore} ★`} icon="⭐" color={C.orange}/>
          <StC label="تقييمات إجمالية" value={satisfaction.length} icon="📝" color={C.blue}/>
          <StC label="ممتازون (5 ★)" value={satisfaction.filter(s=>s.score===5).length} icon="🌟" color={C.green}/>
          <StC label="يحتاجون متابعة (≤3)" value={satisfaction.filter(s=>s.score<=3).length} icon="⚠️" color={C.red}/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14,marginBottom:20}}>
          <Card>
            <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:16}}>توزيع التقييمات</div>
            {[5,4,3,2,1].map(n=>{
              const cnt=satisfaction.filter(s=>s.score===n).length;
              const max=satisfaction.length||1;
              return(<div key={n} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                <div style={{display:"flex",gap:2,minWidth:80}}>{Array(n).fill(null).map((_,i)=><span key={i} style={{color:"#FFD700",fontSize:13}}>★</span>)}</div>
                <div style={{flex:1,height:8,background:"rgba(255,255,255,0.07)",borderRadius:4,overflow:"hidden"}}><div style={{height:"100%",width:`${(cnt/max)*100}%`,background:"#FFD700",borderRadius:4}}/></div>
                <span style={{color:C.textS,fontSize:12,minWidth:14}}>{cnt}</span>
              </div>);
            })}
          </Card>
          <Card>
            <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:16}}>تفاصيل كل محور</div>
            {satisfaction.some(s=>s.roas)&&[
              ["📈 ROAS وأداء الحملات","roas"],
              ["⚡ سرعة الرد","speed"],
              ["📋 جودة التقارير","reports"],
              ["🌟 التقييم العام","overall"],
            ].map(([l,k])=>{
              const vals=satisfaction.filter(s=>s[k]>0).map(s=>s[k]);
              const avg=vals.length?(vals.reduce((a,b)=>a+b,0)/vals.length).toFixed(1):null;
              if(!avg)return null;
              return(<div key={k} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                <div style={{flex:1,color:C.textS,fontSize:12}}>{l}</div>
                <div style={{width:80,height:6,background:"rgba(255,255,255,0.07)",borderRadius:3,overflow:"hidden"}}><div style={{height:"100%",width:`${(avg/5)*100}%`,background:avg>=4?C.green:avg>=3?C.orange:C.red,borderRadius:3}}/></div>
                <span style={{color:C.text,fontSize:12,fontWeight:700,minWidth:28}}>{avg} ★</span>
              </div>);
            })}
            {!satisfaction.some(s=>s.roas)&&<div style={{color:C.textM,fontSize:12,textAlign:"center",padding:"20px 0"}}>لا توجد تقييمات تفصيلية بعد</div>}
          </Card>
        </div>
        {/* Client ratings list */}
        <Card>
          <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:16}}>سجل التقييمات</div>
          {satisfaction.length===0?<div style={{color:C.textM,textAlign:"center",padding:"30px",fontSize:13}}>لا توجد تقييمات بعد — ستظهر هنا عندما يقيّم العملاء من بواباتهم</div>:
          satisfaction.slice().reverse().map(s=>{
            const client=clients.find(c=>c.id===s.clientId);
            return(
              <div key={s.id} style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",padding:"12px 0",borderBottom:`1px solid ${C.border}`}}>
                <div style={{flex:1}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:6}}>
                    <div style={{color:C.text,fontSize:13,fontWeight:600}}>{client?.name||"عميل"}</div>
                    <div style={{color:C.textM,fontSize:11}}>{s.month}</div>
                    {s.roas&&<Bdg label="تقييم تفصيلي" color={C.purple} dot={false}/>}
                  </div>
                  {s.comment&&<div style={{color:C.textS,fontSize:12,fontStyle:"italic",marginBottom:6}}>"{s.comment}"</div>}
                  {s.roas&&(
                    <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
                      {[["ROAS",s.roas],["سرعة الرد",s.speed],["التقارير",s.reports],["العام",s.overall]].filter(([,v])=>v>0).map(([l,v])=>(
                        <div key={l} style={{fontSize:11,color:C.textM}}>{l}: <span style={{color:"#FFD700",fontWeight:700}}>{"★".repeat(v)}</span></div>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{display:"flex",gap:1,flexShrink:0,marginRight:8}}>{stars(s.score)}</div>
                {isAdmin&&<DelBtn title="حذف التقييم" label="🗑 حذف" style={{marginRight:8,padding:"4px 10px",borderRadius:8,background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.25)",color:C.red,fontSize:11,fontFamily:"Cairo",cursor:"pointer",flexShrink:0}} onConfirm={async()=>{if(typeof s.id==="string"&&window.__SB){try{await window.__SB.from("satisfaction").delete().eq("id",s.id);}catch(e){}}setSatisfaction(p=>p.filter(x=>x.id!==s.id));}}/>}
              </div>
            );
          })}
        </Card>
      </div>
    </div>
  );
}

// ═══ RENEWAL SYSTEM ══════════════════════════════════════════════════════════
function RenewalSystem({clients,users}){
  const active=clients.filter(c=>c.status==="active");
  const renew7=active.filter(c=>dl(c.end)<=7&&dl(c.end)>0);
  const renew14=active.filter(c=>dl(c.end)>7&&dl(c.end)<=14);
  const expired=clients.filter(c=>dl(c.end)<=0&&c.status==="active");
  const renewed=clients.filter(c=>c.status==="active").length;
  const churnRate=clients.length?((clients.filter(c=>c.status==="cancelled").length/clients.length)*100).toFixed(1):0;
  return(
    <div>
      <TB title="نظام التجديد 🔄" sub="تتبع التجديدات والتنبيهات"/>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:14,marginBottom:22}}>
          <StC label="ينتهون خلال 7 أيام" value={renew7.length} icon="🚨" color={C.red}/>
          <StC label="ينتهون خلال 14 يوم" value={renew14.length} icon="⚠️" color={C.orange}/>
          <StC label="Renewal Rate" value={`${(100-churnRate).toFixed(1)}%`} icon="🔄" color={C.green}/>
          <StC label="منتهيون (لم يجددوا)" value={expired.length} icon="❌" color={C.red}/>
        </div>
        {renew7.length>0&&(
          <div style={{background:"rgba(248,113,113,0.07)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:14,padding:"16px 20px",marginBottom:16}}>
            <div style={{color:C.red,fontSize:13,fontWeight:700,marginBottom:10}}>🚨 عاجل — ينتهون خلال 7 أيام</div>
            {renew7.map(c=>{
              const mb=users.find(u=>u.id===c.mb);const d=dl(c.end);
              return(<div key={c.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 12px",background:"rgba(248,113,113,0.08)",borderRadius:10,marginBottom:8}}>
                <div><div style={{color:C.text,fontSize:13,fontWeight:600}}>{c.name}</div><div style={{color:C.textS,fontSize:11}}>{mb?.name} · {c.pkg.toLocaleString()} SAR</div></div>
                <div style={{textAlign:"center"}}><div style={{color:C.red,fontSize:16,fontWeight:800}}>{d} يوم</div><Btn color="rgba(52,211,153,0.2)" style={{color:C.green,fontSize:11,padding:"5px 12px",marginTop:4,border:`1px solid ${C.green}33`}}>تجديد ✓</Btn></div>
              </div>);
            })}
          </div>
        )}
        {renew14.length>0&&(
          <div style={{background:"rgba(245,158,11,0.07)",border:"1px solid rgba(245,158,11,0.25)",borderRadius:14,padding:"16px 20px",marginBottom:16}}>
            <div style={{color:C.orange,fontSize:13,fontWeight:700,marginBottom:10}}>⚠️ ينتهون خلال 14 يوم</div>
            {renew14.map(c=>{
              const mb=users.find(u=>u.id===c.mb);const d=dl(c.end);
              return(<div key={c.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 12px",background:"rgba(245,158,11,0.06)",borderRadius:10,marginBottom:8}}>
                <div><div style={{color:C.text,fontSize:13,fontWeight:600}}>{c.name}</div><div style={{color:C.textS,fontSize:11}}>{mb?.name}</div></div>
                <div style={{color:C.orange,fontSize:14,fontWeight:700}}>{d} يوم</div>
              </div>);
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══ CLIENT NOTES ════════════════════════════════════════════════════════════
function ClientNotes({client,notes,setNotes,users,onBack,currentUser}){
  const [addOpen,setAddOpen]=useState(false);
  const [nErr,setNErr]=useState("");
  const [f,setF]=useState({type:"note",title:"",content:""});
  const sf=(k,v)=>setF(p=>({...p,[k]:v}));
  const myNotes=notes.filter(n=>n.clientId===client.id).sort((a,b)=>b.date.localeCompare(a.date));
  const typeIcon={note:"📝",call:"📞",deal:"🤝",meeting:"📅",issue:"⚠️",daily:"🗓️"};
  const typeColor={note:C.purple,call:C.blue,deal:C.green,meeting:C.teal,issue:C.red,daily:C.orange};
  const add=async()=>{
    if(!f.title.trim())return;
    if(!window.__SB){setNErr("تعذر الحفظ");return;}
    const row={client_id:client.id,user_id:currentUser?.id||null,type:f.type,title:f.title.trim(),content:f.content||"",date:todayStr()};
    const {data,error}=await window.__SB.from("client_notes").insert(row).select("id").single();
    if(error||!data){setNErr("تعذر الحفظ، حاول تاني");return;}
    setNotes(p=>[...p,{id:data.id,clientId:client.id,userId:row.user_id,date:row.date,type:row.type,title:row.title,content:row.content}]);
    setNErr("");setF({type:"note",title:"",content:""});setAddOpen(false);
  };
  return(
    <div>
      <Mdl open={addOpen} onClose={()=>setAddOpen(false)} title="📝 إضافة ملاحظة" width={460}>
        <Sel label="النوع" value={f.type} onChange={v=>sf("type",v)} opts={[{v:"note",l:"📝 ملاحظة"},{v:"call",l:"📞 مكالمة"},{v:"deal",l:"🤝 صفقة"},{v:"meeting",l:"📅 اجتماع"},{v:"issue",l:"⚠️ مشكلة"},{v:"daily",l:"🗓️ تقرير الفريق اليومي"}]}/>
        <Inp label="العنوان" value={f.title} onChange={v=>sf("title",v)} placeholder="مثال: مكالمة تجديد" req/>
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,fontWeight:600,color:C.textS,marginBottom:6}}>التفاصيل</label>
          <textarea value={f.content} onChange={e=>sf("content",e.target.value)} placeholder="اكتب التفاصيل..."
            style={{width:"100%",padding:"10px 14px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,outline:"none",fontFamily:"Cairo",boxSizing:"border-box",resize:"vertical",minHeight:80,direction:"rtl"}}/>
        </div>
        {nErr&&<div style={{color:C.red,fontSize:12,marginBottom:8}}>{nErr}</div>}
        <Btn onClick={add} style={{width:"100%",padding:13}}>✓ حفظ</Btn>
      </Mdl>
      <button onClick={onBack} style={{display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.06)",border:`1px solid ${C.border}`,borderRadius:10,padding:"7px 14px",color:C.text,cursor:"pointer",fontFamily:"Cairo",fontSize:13,fontWeight:700,marginBottom:14}}>← العودة</button>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <div style={{color:C.text,fontSize:14,fontWeight:700}}>سجل التفاعلات — {client.name}</div>
        <Btn onClick={()=>setAddOpen(true)} style={{fontSize:12,padding:"8px 14px"}}>+ إضافة</Btn>
      </div>
      {myNotes.length===0?<div style={{color:C.textM,textAlign:"center",padding:"30px",fontSize:13}}>لا توجد ملاحظات — أضف أول ملاحظة</div>:
      myNotes.map(n=>{
        const user=users.find(u=>u.id===n.userId);
        return(<div key={n.id} style={{display:"flex",gap:14,padding:"14px 0",borderBottom:`1px solid ${C.border}`}}>
          <div style={{width:36,height:36,borderRadius:10,background:`${typeColor[n.type]||C.purple}22`,border:`1px solid ${typeColor[n.type]||C.purple}33`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>{typeIcon[n.type]||"📝"}</div>
          <div style={{flex:1}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><div style={{color:C.text,fontSize:13,fontWeight:700}}>{n.title}</div><div style={{color:C.textM,fontSize:11}}>{fmtDate(n.date)}</div></div>
            {n.content&&<div style={{color:C.textS,fontSize:12,lineHeight:1.55}}>{n.content}</div>}
            {user&&<div style={{color:C.textM,fontSize:10,marginTop:4}}>{user.name}</div>}
          </div>
        </div>);
      })}
    </div>
  );
}


// ═══ DAILY DIGEST + AUDIT LOG ═══════════════════════════════════════════════
const wmUseLive=(fn,deps)=>{useEffect(()=>{let on=true;const run=()=>{Promise.resolve(fn()).catch(()=>{})};run();const h=()=>{if(on)run();};window.addEventListener("wm-refresh",h);return()=>{on=false;window.removeEventListener("wm-refresh",h);};},deps||[]);};
function DigestCard({currentUser}){
  const [row,setRow]=useState(null);const [busy,setBusy]=useState(false);const [err,setErr]=useState("");
  const load=async()=>{for(let i=0;i<60&&!window.__SB;i++)await new Promise(r=>setTimeout(r,100));const r=await window.__SB.from("daily_digest").select("digest_date,data,created_at").order("digest_date",{ascending:false}).limit(1);if(!r.error)setRow((r.data||[])[0]||null);};
  wmUseLive(load,[]);
  const rebuild=async()=>{setBusy(true);setErr("");try{const r=await window.__SB.rpc("wm_build_digest");if(r.error)throw r.error;await load();}catch(e){setErr("تعذر تحديث الملخص");}setBusy(false);};
  const d=row?.data;const L=({t,children})=><div style={{marginBottom:10}}><div style={{color:C.textS,fontSize:11,fontWeight:700,marginBottom:4}}>{t}</div>{children}</div>;
  const none=<div style={{color:C.green,fontSize:12}}>✓ لا شيء</div>;
  const ago=(x)=>{if(!x)return "لا يوجد";const h=Math.round((Date.now()-new Date(x))/3600000);return h<1?"قبل أقل من ساعة":`قبل ${h} ساعة`;};
  return(
    <Card s={{marginBottom:20,padding:"16px 18px"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12,gap:10,flexWrap:"wrap"}}>
        <div style={{color:C.text,fontSize:14,fontWeight:800}}>🗞️ ملخص اليوم {d?<span style={{color:C.textM,fontSize:11,fontWeight:400}}> · بيانات {d.for_date} · اتحدث {ago(row.created_at)}</span>:null}</div>
        {currentUser?.role==="admin"&&<button onClick={rebuild} disabled={busy} style={{padding:"6px 12px",borderRadius:9,background:`${C.purple}22`,border:`1px solid ${C.purple}44`,color:C.purple,fontSize:12,fontFamily:"Cairo",cursor:"pointer"}}>{busy?"جاري...":"تحديث الآن"}</button>}
      </div>
      {err&&<div style={{color:C.red,fontSize:12,marginBottom:8}}>{err}</div>}
      {!d?<div style={{color:C.textM,fontSize:12}}>لسه مفيش ملخص. بيتولد تلقائي كل يوم الساعة 8:50 صباحاً بتوقيت القاهرة.</div>:(
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16,direction:"rtl"}}>
          <L t="💸 صرف أمس">{(d.spend_by_platform||[]).length?(d.spend_by_platform||[]).map((x,i)=><div key={i} style={{color:C.text,fontSize:12}}>{x.platform}: <b dir="ltr">{x.spend} {x.currency}</b> · {x.purchases} عملية شراء</div>):none}</L>
          <L t="⚠️ صرف من غير نتائج">{(d.spend_no_results||[]).length?(d.spend_no_results||[]).map((x,i)=><div key={i} style={{color:C.orange,fontSize:12}}>{x.client} · {x.platform} · <span dir="ltr">{x.spend} {x.currency}</span></div>):none}</L>
          <L t="⏹ حملات وقفت صرف">{(d.stopped_campaigns||[]).length?(d.stopped_campaigns||[]).slice(0,8).map((x,i)=><div key={i} style={{color:C.text,fontSize:12}}>{x.campaign} <span style={{color:C.textM}}>({x.client})</span></div>):none}</L>
          <L t="📌 متابعات متأخرة">{(d.overdue_followups||[]).length?(d.overdue_followups||[]).map((x,i)=><div key={i} style={{color:C.red,fontSize:12}}>{x.staff}: {x.count} عميل</div>):none}</L>
          <L t="🔄 حالة السينك"><div style={{color:C.textS,fontSize:12}}>سناب: {ago(d.sync?.snap_last)} · ميتا: {ago(d.sync?.meta_last)}</div><div style={{color:C.textS,fontSize:12}}>{d.sync?.active_campaigns} حملة نشطة · {d.sync?.unlinked_accounts} حساب إعلاني غير مربوط بعميل</div></L>
        </div>
      )}
    </Card>
  );
}
const AUDIT_T={clients:"عميل",users:"موظف",ad_accounts:"حساب إعلاني",follow_ups:"متابعة",tasks:"مهمة",campaigns:"حملة",client_notes:"ملاحظة",satisfaction:"تقييم",targets:"هدف"};
const AUDIT_A={INSERT:["إضافة",C.green],UPDATE:["تعديل",C.orange],DELETE:["حذف",C.red]};
function AuditLog(){
  const [rows,setRows]=useState(null);const [q,setQ]=useState("");const [f,setF]=useState("all");
  const load=async()=>{for(let i=0;i<60&&!window.__SB;i++)await new Promise(r=>setTimeout(r,100));const r=await window.__SB.from("audit_log").select("*").order("at",{ascending:false}).limit(300);setRows(r.data||[]);};
  wmUseLive(load,[]);
  const sum=(x)=>{const c=x.changes||{};if(x.action!=="UPDATE")return "";return Object.keys(c).slice(0,4).map(k=>{const v=c[k];if(v&&typeof v==="object"&&"from" in v){const a=String(v.from??"—").slice(0,24),b=String(v.to??"—").slice(0,24);return `${k}: ${a} ← ${b}`;}return `${k}: ${v}`;}).join(" · ");};
  const list=(rows||[]).filter(x=>(f==="all"||x.action===f)&&(!q||((x.actor||"")+(x.label||"")+(AUDIT_T[x.table_name]||x.table_name)).toLowerCase().includes(q.toLowerCase())));
  return(
    <div>
      <TB title="سجل التعديلات 🧾" sub="مين عدّل أو مسح أو أضاف إيه ومتى (آخر 300 عملية، بيتحدث لحظياً)"/>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"flex",gap:10,marginBottom:14,flexWrap:"wrap"}}>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="بحث بالاسم أو الموظف..." style={{flex:1,minWidth:200,padding:"9px 12px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontFamily:"Cairo",fontSize:13}}/>
          {["all","INSERT","UPDATE","DELETE"].map(a=><button key={a} onClick={()=>setF(a)} style={{padding:"8px 14px",borderRadius:20,fontFamily:"Cairo",fontSize:12,cursor:"pointer",border:"1px solid",background:f===a?`${C.pink}18`:"transparent",borderColor:f===a?C.pink:C.border,color:f===a?C.pink:C.textS}}>{a==="all"?"الكل":AUDIT_A[a][0]}</button>)}
        </div>
        {rows===null?<div style={{color:C.textM}}>جاري التحميل...</div>:list.length===0?<Card s={{padding:30,textAlign:"center",color:C.textM}}>لا توجد عمليات بعد. أي تعديل أو حذف من الآن هيظهر هنا.</Card>:list.map(x=>{const a=AUDIT_A[x.action]||[x.action,C.textS];return(
          <Card key={x.id} s={{marginBottom:8,padding:"10px 14px"}}>
            <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
              <span style={{fontSize:11,fontWeight:700,color:a[1],minWidth:44}}>{a[0]}</span>
              <span style={{fontSize:12,color:C.text,fontWeight:700}}>{AUDIT_T[x.table_name]||x.table_name}{x.label?` · ${x.label}`:""}</span>
              <span style={{fontSize:11,color:C.textS,direction:"ltr"}}>{x.actor}</span>
              <span style={{fontSize:11,color:C.textM,marginRight:"auto"}}>{new Date(x.at).toLocaleString("ar-EG",{timeZone:"Africa/Cairo"})}</span>
            </div>
            {sum(x)&&<div style={{fontSize:11,color:C.textM,marginTop:4,direction:"ltr",textAlign:"left"}}>{sum(x)}</div>}
          </Card>);})}
      </div>
    </div>
  );
}

// ═══ CLIENTS PAGE ═════════════════════════════════════════════════════════════
function AddClientModal({open,onClose,onAdd,users,clients}){
  const mbs=users.filter(u=>u.role==="media_buyer");
  const sms=users.filter(u=>u.role==="social_media");
  const ams=users.filter(u=>u.role==="account_manager");
  const E={company:"",name:"",pkg:"",mb:"",sm:"",am:"",platforms:[],status:"active",start:"",end:"",roas:"",spend:"",notes:"",email:"",password:""};
  const [f,setF]=useState(E);const [err,setErr]=useState("");const [step,setStep]=useState(1);
  const s=(k,v)=>setF(p=>({...p,[k]:v}));
  const tp=(p)=>setF(prev=>({...prev,platforms:prev.platforms.includes(p)?prev.platforms.filter(x=>x!==p):[...prev.platforms,p]}));
  const sub=()=>{
    if(!f.name.trim()){setErr("اكتب اسم العميل (في تبويب بيانات أساسية)");setStep(1);return;}
    if(f.email.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())){setErr("البريد الإلكتروني غير صحيح");return;}
    if(f.email.trim()&&f.password.length<8){setErr("كلمة مرور البوابة 8 حروف على الأقل (أو امسح البريد)");return;}
    if(f.email.trim()&&((clients||[]).some(x=>(x.email||"").toLowerCase()===f.email.trim().toLowerCase())||(users||[]).some(x=>(x.email||"").toLowerCase()===f.email.trim().toLowerCase()))){setErr("البريد ده مستخدم بالفعل. كل عميل لازم يكون له بريد منفصل");return;}
    onAdd({...f,email:f.email.trim(),id:Date.now(),pkg:+(f.pkg||0),roas:+(f.roas||0),spend:+(f.spend||0),mb:f.mb||null,sm:f.sm||null,am:f.am||null,start:f.start||null,end:f.end||null});
    setF(E);setErr("");setStep(1);onClose();
  };
  const close=()=>{setF(E);setErr("");setStep(1);onClose();};
  return(
    <Mdl open={open} onClose={close} title="➕ إضافة عميل جديد" width={560}>
      {/* Step tabs */}
      <div style={{display:"flex",gap:4,marginBottom:20,background:"rgba(255,255,255,0.03)",borderRadius:10,padding:4}}>
        {[[1,"📋 بيانات أساسية"],[2,"👥 الفريق والتواريخ"],[3,"🔑 بوابة العميل"]].map(([n,l])=>(
          <button key={n} onClick={()=>setStep(n)} style={{flex:1,padding:"8px 6px",borderRadius:8,fontFamily:"Cairo",fontSize:12,fontWeight:step===n?700:400,cursor:"pointer",border:"none",background:step===n?C.grad:"transparent",color:step===n?"white":C.textS}}>
            {l}
          </button>
        ))}
      </div>

      {step===1&&<>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>
          <Inp label="اسم العميل" value={f.name} onChange={v=>s("name",v)} req mb={0} placeholder="متجر النور"/>
          <Inp label="الباقة الشهرية (SAR)" value={f.pkg} onChange={v=>s("pkg",v)} type="number" req mb={0} placeholder="3000"/>
        </div>
        <div style={{margin:"14px 0 8px",fontSize:12,fontWeight:600,color:C.textS}}>المنصات *</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:14}}>
          {PLATS.map(p=>{const sel=f.platforms.includes(p);return(
            <button key={p} onClick={()=>tp(p)} style={{padding:"7px 16px",borderRadius:20,fontFamily:"Cairo",fontSize:12,fontWeight:600,cursor:"pointer",border:"1px solid",background:sel?`${PC[p]||C.purple}22`:"rgba(255,255,255,0.03)",color:sel?PC[p]||C.purple:C.textS,borderColor:sel?`${PC[p]||C.purple}55`:C.border}}>{p}</button>
          );})}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>
          <Sel label="الحالة" value={f.status} onChange={v=>s("status",v)} opts={[{v:"active",l:"اكتف"},{v:"hold",l:"هولد"},{v:"pending",l:"قيد التفعيل"},{v:"cancelled",l:"فاقد"}]} mb={0}/>
          <Inp label="ROAS الحالي (اختياري)" value={f.roas} onChange={v=>s("roas",v)} type="number" placeholder="3.5" mb={0}/>
        </div>
        <div style={{marginTop:14}}><label style={{display:"block",fontSize:12,fontWeight:600,color:C.textS,marginBottom:6}}>ملاحظات</label><textarea value={f.notes} onChange={e=>s("notes",e.target.value)} placeholder="أي ملاحظات عن العميل..." style={{width:"100%",padding:"10px 14px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,outline:"none",fontFamily:"Cairo",boxSizing:"border-box",resize:"vertical",minHeight:60,direction:"rtl"}}/></div>
        <Btn onClick={()=>setStep(2)} style={{width:"100%",padding:12,marginTop:14}}>التالي →</Btn>
      </>}

      {step===2&&<>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12}}>
          <Sel label="Media Buyer" value={f.mb} onChange={v=>s("mb",v)} opts={mbs.map(u=>({v:u.id,l:u.name}))} req/>
          <Sel label="Social Media" value={f.sm} onChange={v=>s("sm",v)} opts={sms.map(u=>({v:u.id,l:u.name}))} ph="اختياري"/>
          <Sel label="Account Manager" value={f.am} onChange={v=>s("am",v)} opts={ams.map(u=>({v:u.id,l:u.name}))} ph="اختياري"/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>
          <Inp label="تاريخ البداية" value={f.start} onChange={v=>s("start",v)} type="date" req mb={0}/>
          <Inp label="تاريخ الانتهاء" value={f.end} onChange={v=>s("end",v)} type="date" req mb={0}/>
        </div>
        <div style={{marginTop:14}}><Inp label="إجمالي الإنفاق (SAR)" value={f.spend} onChange={v=>s("spend",v)} type="number" placeholder="10000"/></div>
        <div style={{display:"flex",gap:10}}>
          <button onClick={()=>setStep(1)} style={{padding:"12px 20px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:12,color:C.textS,fontSize:14,fontFamily:"Cairo",cursor:"pointer"}}>← رجوع</button>
          <Btn onClick={()=>setStep(3)} style={{flex:1,padding:12}}>التالي →</Btn>
        </div>
      </>}

      {step===3&&<>
        <div style={{background:"rgba(123,111,224,0.08)",border:`1px solid ${C.purple}33`,borderRadius:12,padding:"12px 16px",marginBottom:16,display:"flex",gap:10,alignItems:"flex-start"}}>
          <span style={{fontSize:18}}>🔑</span>
          <div style={{color:C.textS,fontSize:12,lineHeight:1.6}}>بيانات دخول بوابة العميل — العميل هيستخدمها يدخل يشوف نتائجه وتقاريره. لو مش عايز تفعّلها دلوقتي اتركها فاضية.</div>
        </div>
        <Sel label="الشركة (تحدد شكل التقرير)" value={f.company} onChange={v=>s("company",v)} opts={COMPANIES} ph="لم تُحدد"/>
        <Inp label="البريد الإلكتروني للعميل" value={f.email} onChange={v=>s("email",v)} type="email" placeholder="client@email.com"/>
        <Inp label="كلمة المرور" value={f.password} onChange={v=>s("password",v)} placeholder="كلمة مرور قوية"/>
        {f.email&&f.password&&(
          <div style={{background:`${C.green}12`,border:`1px solid ${C.green}33`,borderRadius:10,padding:"10px 14px",marginBottom:14,display:"flex",gap:8,alignItems:"center"}}>
            <span style={{color:C.green,fontSize:13}}>✓</span>
            <div style={{color:C.green,fontSize:12}}>العميل هيقدر يدخل بـ: <strong style={{direction:"ltr",display:"inline-block"}}>{f.email}</strong></div>
          </div>
        )}
        {err&&<div style={{background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:10,padding:"10px 14px",marginBottom:14,color:"#FCA5A5",fontSize:12}}>⚠️ {err}</div>}
        <div style={{display:"flex",gap:10}}>
          <button onClick={()=>setStep(2)} style={{padding:"12px 20px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:12,color:C.textS,fontSize:14,fontFamily:"Cairo",cursor:"pointer"}}>← رجوع</button>
          <Btn onClick={sub} style={{flex:1,padding:13}}>✓ إضافة العميل</Btn>
        </div>
      </>}
    </Mdl>
  );
}

function ClientShots({client,currentUser}){
  const [items,setItems]=useState([]);const [busy,setBusy]=useState(false);const [msg,setMsg]=useState("");const [urls,setUrls]=useState({});
  const bucket=()=>window.__SB.storage.from("client-shots");
  const load=async()=>{
    const r=await bucket().list(client.id,{limit:200,sortBy:{column:"created_at",order:"desc"}});
    if(r.error){setMsg("تعذر تحميل الصور");return;}
    const files=(r.data||[]).filter(f=>f.name&&!f.name.startsWith("."));setItems(files);
    if(files.length){const sg=await bucket().createSignedUrls(files.map(f=>client.id+"/"+f.name),3600);const m={};(sg.data||[]).forEach(x=>{if(x.signedUrl)m[x.path]=x.signedUrl;});setUrls(m);}
  };
  useEffect(()=>{load();},[client.id]);
  const up=async(e)=>{
    const fs=[...(e.target.files||[])];if(!fs.length)return;setBusy(true);setMsg("");
    for(const f of fs){const ext=(f.name.split(".").pop()||"png").toLowerCase();const path=client.id+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,7)+"."+ext;
      const r=await bucket().upload(path,f,{contentType:f.type});if(r.error)setMsg("تعذر رفع "+f.name+": "+r.error.message);}
    setBusy(false);e.target.value="";load();
  };
  const rm=async(f)=>{if(!window.confirm("حذف الصورة؟"))return;const r=await bucket().remove([client.id+"/"+f.name]);if(r.error)setMsg("تعذر الحذف");load();};
  return(
    <div>
      <div style={{color:C.textS,fontSize:12,marginBottom:10}}>صور الإعلانات والنتائج الخاصة بهذا العميل فقط، مخزنة بشكل خاص (محدش بره الفريق المسؤول بيشوفها).</div>
      <label style={{display:"inline-block",padding:"9px 16px",borderRadius:10,background:C.grad,color:"#fff",fontSize:13,fontWeight:700,cursor:"pointer"}}>{busy?"جاري الرفع...":"⬆️ رفع صور"}<input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={up} style={{display:"none"}} disabled={busy}/></label>
      {msg&&<div style={{color:C.red,fontSize:12,marginTop:8}}>{msg}</div>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:12,marginTop:14}}>
        {items.map(f=>{const u=urls[client.id+"/"+f.name];return(
          <div key={f.name} style={{background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
            {u?<a href={u} target="_blank" rel="noreferrer"><img src={u} alt="" style={{width:"100%",height:130,objectFit:"cover",display:"block"}}/></a>:<div style={{height:130}}/>}
            <div style={{display:"flex",justifyContent:"space-between",padding:"6px 8px",fontSize:10,color:C.textS}}><span>{(f.created_at||"").slice(0,10)}</span><span onClick={()=>rm(f)} style={{cursor:"pointer",color:C.red}}>حذف</span></div>
          </div>);})}
        {!items.length&&<div style={{color:C.textS,fontSize:13}}>لا توجد صور بعد.</div>}
      </div>
    </div>);
}

function ClientDetail({currentUser,c,users,clients,onBack,notes,setNotes,satisfaction,campaigns,setClients,adAccounts=[],clientPlats={}}){
  const [tab,setTab]=useState("overview");
  const [credOpen,setCredOpen]=useState(false);
  const [credF,setCredF]=useState({email:c?.email||"",password:c?.password||""});
  const [showPass,setShowPass]=useState(false);
  const [copied,setCopied]=useState("");

  // safe guards — if c is null, show error
  if(!c) return(
    <div style={{padding:40,textAlign:"center"}}>
      <div style={{fontSize:36,marginBottom:12}}>⚠️</div>
      <div style={{color:C.red,fontSize:14}}>حدث خطأ في تحميل بيانات العميل</div>
      <button onClick={onBack} style={{marginTop:16,padding:"8px 20px",background:`${C.purple}22`,border:`1px solid ${C.purple}44`,borderRadius:10,color:C.purple,fontFamily:"Cairo",cursor:"pointer"}}>← رجوع</button>
    </div>
  );

  const mb=users?.find(u=>u.id===c.mb)||null;
  const sm=users?.find(u=>u.id===c.sm)||null;
  const am=users?.find(u=>u.id===c.am)||null;
  const d=c.end?dl(c.end):0;
  const myNotes=(notes||[]).filter(n=>n.clientId===c.id);
  const mySat=(satisfaction||[]).filter(s=>s.clientId===c.id);
  const myCams=(campaigns||[]).filter(x=>x.clientId===c.id);
  const avgSat=mySat.length?(mySat.reduce((s,x)=>s+x.score,0)/mySat.length).toFixed(1):null;

  const saveCreds=()=>{
    const em=(credF.email||"").trim().toLowerCase();if(em&&((clients||[]).some(x=>x.id!==c.id&&(x.email||"").toLowerCase()===em)||(users||[]).some(x=>(x.email||"").toLowerCase()===em))){window.alert("البريد ده مستخدم بالفعل. كل عميل لازم يكون له بريد منفصل");return;}
    if(em&&(credF.password||"").length<8){window.alert("كلمة المرور 8 حروف على الأقل");return;}
    setClients(p=>p.map(x=>x.id===c.id?{...x,email:credF.email,password:credF.password}:x));
    setCredOpen(false);
  };
  const copyText=(text,key)=>{navigator.clipboard?.writeText(text);setCopied(key);setTimeout(()=>setCopied(""),2000);};

  const [coBusy,setCoBusy]=useState("");
  const setCompany=async(v)=>{
    setCoBusy("جاري الحفظ...");
    try{const r=await wmAuthFetch(`${SNAP_DAILY_URL}?mode=set-company`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({clientId:c.id,company:v||null})});
      if(r.ok){setClients(p=>p.map(x=>x.id===c.id?{...x,company:v||null}:x));setCoBusy("تم الحفظ");}else setCoBusy("تعذر الحفظ");}catch(e){setCoBusy("تعذر الحفظ");}
    setTimeout(()=>setCoBusy(""),2500);
  };
  const [asBusy,setAsBusy]=useState("");
  const setAssign=async(k,col,v)=>{
    setAsBusy("Saving...");
    try{const nv={mb:c.mb||null,sm:c.sm||null,am:c.am||null,[k]:v||null};
      const r=currentUser?.role==="head_account"?await window.__SB.rpc("wm_assign_client",{p_client:c.id,p_mb:nv.mb,p_sm:nv.sm,p_am:nv.am}):await window.__SB.from("clients").update({[col]:v||null}).eq("id",c.id).select("id");
      if(r.error||(currentUser?.role==="head_account"?r.data!==true:(!r.data||!r.data.length))){setAsBusy("Could not save");}
      else{setClients(p=>p.map(x=>x.id===c.id?{...x,[k]:v||null,[col]:v||null}:x));setAsBusy("Saved");}}catch(e){setAsBusy("Could not save");}
    setTimeout(()=>setAsBusy(""),2500);
  };
  const TABS=[["overview","عام"],["campaigns","الحملات"],["notes","السجل"],["shots","📸 الصور"],["portal","🔑 البوابة"],["renewal","الاشتراك"]];

  return(
    <div>
      {/* Credentials Modal */}
      <Mdl open={credOpen} onClose={()=>setCredOpen(false)} title="🔑 بيانات دخول بوابة العميل" width={440}>
        <div style={{background:"rgba(123,111,224,0.08)",border:`1px solid ${C.purple}33`,borderRadius:12,padding:"12px 16px",marginBottom:16,fontSize:12,color:C.textS,lineHeight:1.6}}>
          العميل هيستخدم هذه البيانات للدخول على بوابته الخاصة ويشوف نتائجه وتقاريره فقط.
        </div>
        <Inp label="البريد الإلكتروني" value={credF.email} onChange={v=>setCredF(p=>({...p,email:v}))} type="email" placeholder="client@email.com"/>
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,fontWeight:600,color:C.textS,marginBottom:6}}>كلمة المرور</label>
          <div style={{position:"relative"}}>
            <input type={showPass?"text":"password"} value={credF.password} onChange={e=>setCredF(p=>({...p,password:e.target.value}))} placeholder="اكتب كلمة مرور"
              style={{width:"100%",padding:"11px 44px 11px 14px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,outline:"none",fontFamily:"Cairo",boxSizing:"border-box"}}
              onFocus={e=>e.target.style.borderColor=C.pink} onBlur={e=>e.target.style.borderColor=C.border}/>
            <button onClick={()=>setShowPass(!showPass)} style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:C.textM,fontSize:14}}>{showPass?"🙈":"👁"}</button>
          </div>
        </div>
        {credF.email&&credF.password&&<div style={{background:`${C.green}12`,border:`1px solid ${C.green}33`,borderRadius:10,padding:"10px 14px",marginBottom:14}}>
          <div style={{color:C.green,fontSize:12,fontWeight:600,marginBottom:4}}>✓ جاهز للإرسال للعميل</div>
          <div style={{color:C.textS,fontSize:11,direction:"ltr",textAlign:"left"}}>{credF.email} · {credF.password}</div>
        </div>}
        <div style={{display:"flex",gap:10}}>
          <Btn onClick={saveCreds} style={{flex:1,padding:13}}>✓ حفظ</Btn>
          <button onClick={()=>setCredOpen(false)} style={{padding:"12px 20px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:12,color:C.textS,fontSize:14,fontFamily:"Cairo",cursor:"pointer"}}>إلغاء</button>
        </div>
      </Mdl>

      <div style={{padding:"24px 32px 0"}}>
      <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:14,flexWrap:"wrap"}}>
        <span style={{color:C.textS,fontSize:12}}>الشركة:</span>
        {currentUser?.role==="admin"
          ? <select value={c.company||""} onChange={e=>setCompany(e.target.value)} style={{padding:"7px 12px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,fontFamily:"Cairo"}}><option value="">لم تُحدد</option>{COMPANIES.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}</select>
          : <span style={{color:C.text,fontSize:13}}>{(COMPANIES.find(o=>o.v===c.company)||{}).l||"لم تُحدد"}</span>}
        {coBusy&&<span style={{color:C.orange,fontSize:12}}>{coBusy}</span>}
      </div>
      {(currentUser?.role==="admin"||currentUser?.role==="head_account")&&<div style={{display:"flex",alignItems:"center",gap:14,marginBottom:14,flexWrap:"wrap",direction:"ltr"}}>
        {[["mb","mb_id","Media Buyer","media_buyer"],["sm","sm_id","Social Media","social_media"],["am","am_id","Account Manager","account_manager"]].map(([k,col,lab,role])=>(
          <label key={k} style={{display:"flex",alignItems:"center",gap:8,color:C.textS,fontSize:12}}>{lab}:
            <select value={c[k]||""} onChange={e=>setAssign(k,col,e.target.value)} style={{padding:"7px 12px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,fontFamily:"Cairo"}}>
              <option value="">Not assigned</option>
              {(users||[]).filter(u=>u.role===role&&u.is_active!==false&&u.isActive!==false).map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
            </select></label>))}
        {asBusy&&<span style={{color:C.orange,fontSize:12}}>{asBusy}</span>}
      </div>}
        <button onClick={onBack} style={{display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.06)",border:`1px solid ${C.border}`,borderRadius:10,padding:"7px 14px",color:C.text,cursor:"pointer",fontFamily:"Cairo",fontSize:13,fontWeight:700,marginBottom:14}}>← العملاء</button>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <div style={{width:50,height:50,borderRadius:13,background:`${C.purple}22`,border:`1.5px solid ${C.purple}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24}}>🏪</div>
            <div>
              <h1 style={{color:C.text,fontSize:21,fontWeight:800,margin:0}}>{c.name}</h1>
              <div style={{display:"flex",gap:8,marginTop:5,alignItems:"center",flexWrap:"wrap"}}>
                <Bdg label={SL[c.status]||"—"} color={SC[c.status]||C.textM}/>
                {(c.platforms||[]).map(p=><PT key={p} name={p}/>)}
                {avgSat&&<span style={{color:"#FFD700",fontSize:12,fontWeight:600}}>★ {avgSat}</span>}
                {c.email&&<Bdg label="بوابة مفعّلة 🔑" color={C.green} dot={false}/>}
              </div>
            </div>
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <button onClick={()=>{setCredF({email:c.email||"",password:c.password||""});setCredOpen(true);}} style={{display:"flex",alignItems:"center",gap:6,padding:"8px 14px",background:`${C.purple}18`,border:`1px solid ${C.purple}33`,borderRadius:10,color:C.purple,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>
              🔑 {c.email?"تعديل بيانات الدخول":"إضافة بيانات دخول"}
            </button>
            <div style={{color:C.text,fontSize:22,fontWeight:800}}>{c.roas||"—"} <span style={{fontSize:13,color:C.textS}}>ROAS</span></div>
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:12,marginBottom:22}}>
          {[
            ["الإنفاق",`${(c.spend||0).toLocaleString()} SAR`,C.orange],
            ["الباقة",c.pkg?`${c.pkg.toLocaleString()} SAR`:"غير محددة",C.green],
            ["ROAS",c.roas||"—",C.purple],
            ["تنتهي",d>0?`${d} يوم`:"انتهت",d<=7?C.red:d<=14?C.orange:C.text]
          ].map(([l,v,co],i)=>(
            <Card key={i} s={{padding:14,textAlign:"center"}}>
              <div style={{color:co,fontSize:20,fontWeight:800,marginBottom:3}}>{v}</div>
              <div style={{color:C.textS,fontSize:11}}>{l}</div>
            </Card>
          ))}
        </div>

        <div style={{display:"flex",gap:0,borderBottom:`1px solid ${C.border}`,overflowX:"auto"}}>
          {TABS.map(([t,l])=>(
            <button key={t} onClick={()=>setTab(t)} style={{padding:"10px 16px",background:"none",border:"none",borderBottom:tab===t?`2px solid ${C.pink}`:"2px solid transparent",color:tab===t?C.pink:C.textS,fontFamily:"Cairo",fontSize:12.5,fontWeight:tab===t?600:400,cursor:"pointer",whiteSpace:"nowrap"}}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <div style={{padding:"22px 32px"}}>
        {tab==="overview"&&(
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}>
            <Card>
              <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:14}}>معلومات العميل</div>
              {[
                ["الباقة",c.pkg?`${c.pkg.toLocaleString()} SAR/شهر`:"غير محددة"],
                ["المنصات",platsOf(clientPlats,c.id).join(" · ")||"—"],
                ["Media Buyer",mb?.name||"—"],
                ["Social Media",sm?.name||"—"],
                ["Account Manager",am?.name||"—"],
                ["تاريخ البداية",c.start?fmtDate(c.start):"—"],
                ["تاريخ الانتهاء",c.end?fmtDate(c.end):"—"],
              ].map(([l,v],i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
                  <span style={{color:C.textS,fontSize:12}}>{l}</span>
                  <span style={{color:C.text,fontSize:12,fontWeight:600}}>{v}</span>
                </div>
              ))}
            </Card>
            <Card>
              <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:14}}>ملاحظات وتقييم</div>
              {c.notes&&<div style={{padding:"10px 12px",background:"rgba(255,255,255,0.03)",borderRadius:10,color:C.textS,fontSize:12,lineHeight:1.6,marginBottom:12}}>{c.notes}</div>}
              {mySat.length>0&&(
                <div style={{display:"flex",gap:2,alignItems:"center",marginBottom:8}}>
                  {Array(Math.round(mySat[mySat.length-1]?.score||0)).fill(null).map((_,i)=><span key={i} style={{color:"#FFD700",fontSize:18}}>★</span>)}
                  <span style={{color:C.textS,fontSize:12,marginRight:6}}>{mySat[mySat.length-1]?.comment}</span>
                </div>
              )}
              <div style={{color:C.textM,fontSize:11,marginTop:8}}>{myNotes.length} ملاحظة في السجل</div>
              {!c.notes&&mySat.length===0&&myNotes.length===0&&<div style={{color:C.textM,fontSize:12,textAlign:"center",padding:"20px 0"}}>لا توجد ملاحظات بعد</div>}
            </Card>
          </div>
        )}

        {tab==="campaigns"&&(
          <div>
            {(adAccounts||[]).filter(a=>String(a.client_id)===String(c.id)).map(a=>(
              <Card key={a.id} s={{marginBottom:14,padding:"14px 16px"}}>
                <div style={{color:C.text,fontSize:13,fontWeight:800}}>📡 {a.account_name||a.account_id} <span style={{color:C.textM,fontWeight:500,fontSize:11}}>· {a.platform} · live numbers (read-only)</span></div>
                <AccStats a={a} auto={true}/>
              </Card>
            ))}
            {myCams.length===0&&!(adAccounts||[]).some(a=>String(a.client_id)===String(c.id))
              ? <Card s={{textAlign:"center",padding:"50px"}}><div style={{fontSize:32,marginBottom:10}}>📊</div><div style={{color:C.textS,fontSize:14}}>لا توجد حملات مسجلة لهذا العميل</div></Card>
              : myCams.map(camp=>(
                <Card key={camp.id} s={{marginBottom:12}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                    <div style={{display:"flex",gap:8,alignItems:"center"}}><PT name={camp.platform}/><span style={{color:C.textM,fontSize:12}}>{fmtDate(camp.week)}</span></div>
                    <span style={{color:(camp.roas||0)>=3?C.green:C.orange,fontSize:18,fontWeight:800}}>ROAS {camp.roas||"—"}</span>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(100px,1fr))",gap:8}}>
                    {[
                      ["Spend",`${(camp.spend||0).toLocaleString()} SAR`,C.orange],
                      ["Clicks",(camp.clicks||0).toLocaleString(),C.blue],
                      ["Impressions",((camp.impressions||0)/1000).toFixed(0)+"k",C.purple],
                      ["CTR",`${camp.ctr||0}%`,C.teal],
                      ["Purchases",camp.purchases||0,C.green],
                      ["P.Value",`${((camp.purchaseValue||0)/1000).toFixed(0)}k SAR`,C.pink]
                    ].map(([l,v,co])=>(
                      <div key={l} style={{textAlign:"center",padding:"8px 4px",background:"rgba(255,255,255,0.03)",borderRadius:8}}>
                        <div style={{color:co,fontSize:13,fontWeight:700,marginBottom:2}}>{v}</div>
                        <div style={{color:C.textM,fontSize:9}}>{l}</div>
                      </div>
                    ))}
                  </div>
                </Card>
              ))
            }
          </div>
        )}

        {tab==="notes"&&(
          <ClientNotes client={c} currentUser={currentUser} notes={notes||[]} setNotes={setNotes} users={users||[]} onBack={()=>setTab("overview")}/>
        )}

        {tab==="shots"&&<ClientShots client={c} currentUser={currentUser}/>}

        {tab==="portal"&&(
          <div>
            <Card s={{marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
                <div style={{color:C.text,fontSize:14,fontWeight:700}}>🔑 بيانات بوابة العميل</div>
                <button onClick={()=>{setCredF({email:c.email||"",password:c.password||""});setCredOpen(true);}} style={{padding:"7px 14px",borderRadius:9,background:`${C.purple}18`,border:`1px solid ${C.purple}33`,color:C.purple,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>✏️ تعديل</button>
              </div>
              {!c.email?(
                <div style={{textAlign:"center",padding:"24px 0"}}>
                  <div style={{fontSize:32,marginBottom:10}}>🔒</div>
                  <div style={{color:C.textS,fontSize:13,marginBottom:12}}>لم يتم تفعيل بوابة العميل بعد</div>
                  <button onClick={()=>{setCredF({email:"",password:""});setCredOpen(true);}} style={{padding:"9px 20px",background:C.grad,border:"none",borderRadius:10,color:"white",fontSize:13,fontWeight:700,fontFamily:"Cairo",cursor:"pointer"}}>+ تفعيل البوابة</button>
                </div>
              ):(
                <div>
                  <div style={{background:`${C.green}10`,border:`1px solid ${C.green}33`,borderRadius:12,padding:"12px 16px",marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:C.green,boxShadow:`0 0 6px ${C.green}`}}/>
                    <span style={{color:C.green,fontSize:13,fontWeight:600}}>البوابة مفعّلة — العميل يستطيع الدخول</span>
                  </div>
                  {[
                    ["📧 البريد الإلكتروني",c.email,"email"],
                    ["🔐 كلمة المرور",c.password,"pass"],
                  ].map(([l,v,key])=>(
                    <div key={key} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 14px",background:"rgba(255,255,255,0.03)",borderRadius:10,marginBottom:8}}>
                      <div>
                        <div style={{color:C.textM,fontSize:11,marginBottom:3}}>{l}</div>
                        <div style={{color:C.text,fontSize:13,fontWeight:600,direction:"ltr",textAlign:"left"}}>{key==="pass"?"••••••••":v}</div>
                      </div>
                      <button onClick={()=>copyText(v,key)} style={{padding:"5px 12px",borderRadius:8,background:`${C.blue}18`,border:`1px solid ${C.blue}33`,color:C.blue,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>
                        {copied===key?"✓ تم":"نسخ"}
                      </button>
                    </div>
                  ))}
                  <div style={{marginTop:12,padding:"10px 14px",background:"rgba(255,255,255,0.03)",borderRadius:10}}>
                    <div style={{color:C.textM,fontSize:11,marginBottom:6}}>رسالة جاهزة للإرسال للعميل:</div>
                    <div style={{color:C.textS,fontSize:12,lineHeight:1.7,direction:"ltr",textAlign:"left"}}>
                      مرحباً، يمكنك الآن الدخول على بوابتك في وميض:<br/>
                      البريد: {c.email}<br/>
                      كلمة المرور: {c.password}
                    </div>
                    <button onClick={()=>copyText(`مرحباً، يمكنك الآن الدخول على بوابتك في وميض:\nالبريد: ${c.email}\nكلمة المرور: ${c.password}`,"msg")} style={{marginTop:8,padding:"6px 14px",borderRadius:8,background:C.grad,border:"none",color:"white",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>
                      {copied==="msg"?"✓ تم النسخ":"📋 نسخ الرسالة كاملة"}
                    </button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}

        {tab==="renewal"&&(
          <Card s={{textAlign:"center",padding:"40px"}}>
            <div style={{fontSize:32,marginBottom:10}}>🔄</div>
            <div style={{color:C.text,fontSize:15,fontWeight:700,marginBottom:8}}>اشتراك {c.name}</div>
            <div style={{color:d<=7?C.red:d<=14?C.orange:C.green,fontSize:28,fontWeight:800,marginBottom:4}}>
              {!c.end?"تاريخ الانتهاء غير محدد":d>0?`${d} يوم متبقي`:"انتهى الاشتراك"}
            </div>
            <div style={{color:C.textS,fontSize:13}}>ينتهي: {c.end?fmtDate(c.end):"—"}</div>
            {d<=14&&d>0&&<div style={{marginTop:16,display:"inline-block",padding:"8px 20px",background:`${d<=7?C.red:C.orange}18`,border:`1px solid ${d<=7?C.red:C.orange}33`,borderRadius:10,color:d<=7?C.red:C.orange,fontSize:12,fontWeight:600}}>{d<=7?"🚨 تجديد عاجل":"⚠️ قارب على الانتهاء"}</div>}
          </Card>
        )}
      </div>
    </div>
  );
}

// ─── Daily client report (Snapchat) ──────────────────────────────────────────
const SNAP_DAILY_URL = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/snap-daily";
const TIKTOK_URL = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/tiktok-reports";
const META_DAILY_URL = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/meta-daily";
const COMPANIES = [
  {v:"wameed",l:"وميض Wameed"},
  {v:"imdad",l:"إمداد Imdad"},
  {v:"alfaisal",l:"الفيصل Al-Faisal"},
];
// Brand per company. Imdad has no approved assets yet: neutral draft on purpose.
const BRANDS = {
  wameed:{name:"وميض",en:"WAMEED",bg:"linear-gradient(135deg,#06122E 0%,#12306F 100%)",accent:"#22D3EE",fg:"#FFFFFF",logo:LOGOS.wameed},
  alfaisal:{name:"الفيصل",en:"AL-FAISAL",bg:"linear-gradient(135deg,#0B1030 0%,#1A2050 100%)",accent:"#E3B85C",fg:"#F5E6B3",logo:LOGOS.alfaisal},
  imdad:{name:"إمداد",en:"IMDAD",bg:"linear-gradient(135deg,#31954A 0%,#256F37 100%)",accent:"#FFFFFF",fg:"#FFFFFF",logo:LOGOS.imdad},
};
const fmtN=(v,d=0)=>v===null||v===undefined||!isFinite(v)?"—":Number(v).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const ratio=(a,b,k=1)=>(a===null||a===undefined||b===null||b===undefined||!(b>0))?null:a/b*k;
const num=(m,k)=>(m&&m[k]!==undefined&&m[k]!==null)?Number(m[k]):null;
function sumKey(rows,k){let s=0,have=0;for(const r of rows){const v=num(r.metrics,k);if(v!==null){s+=v;have++;}}
  if(have===0)return {v:null,note:null};
  if(have<rows.length)return {v:null,note:`${have}/${rows.length}`};
  return {v:s,note:null};}
function metricsFor(rows){
  const g=(k)=>sumKey(rows,k);
  const sp=g("spend"),im=g("impressions"),sw=g("swipes"),vv=g("video_views"),pu=g("conversion_purchases"),pv=g("conversion_purchases_value");
  const R=(x,y,k,d,l)=>{const n=x.note||y.note;return [l,n?null:ratio(x.v,y.v,k),d,n];};
  return [
    ["الإنفاق",sp.v,2,sp.note],["مرات الظهور",im.v,0,im.note],["السحبات",sw.v,0,sw.note],["مشاهدات الفيديو",vv.v,0,vv.note],
    R(sw,im,100,2,"CTR %"),R(sp,im,1000,2,"eCPM"),R(sp,sw,1,3,"تكلفة السحبة"),
    ["المشتريات",pu.v,0,pu.note],["قيمة المشتريات",pv.v,2,pv.note],R(sp,pu,1,2,"تكلفة الشراء"),R(pv,sp,1,2,"ROAS"),
  ];
}
function metricGroups(rows){
  const g=(k)=>sumKey(rows,k);
  const sp=g("spend"),im=g("impressions"),sw=g("swipes"),vv=g("video_views"),st=g("screen_time_millis"),ac=g("conversion_add_cart"),pg=g("conversion_page_views"),pu=g("conversion_purchases"),pv=g("conversion_purchases_value");
  const V=(l,x,d=0,suf="")=>({l,v:x.v,d,n:x.note,suf});
  const R=(l,x,y,k,d,suf="")=>{const n=x.note||y.note;return {l,v:n?null:ratio(x.v,y.v,k),d,n,suf};};
  return [
    {t:"Delivery",items:[V("Spend",sp,2),V("Impressions",im),V("Swipes",sw),V("Video views",vv),{l:"Screen time (hours)",v:st.v===null?null:st.v/3600000,d:1,n:st.note,suf:""}]},
    {t:"Efficiency",items:[R("CTR (swipe rate)",sw,im,100,2,"%"),R("eCPM",sp,im,1000,2),R("Cost per swipe",sp,sw,1,3),R("Video view rate",vv,im,100,2,"%")]},
    {t:"Conversions",items:[V("Page views",pg),V("Add to cart",ac),V("Purchases",pu),V("Revenue",pv,2),R("ROAS",pv,sp,1,2,"x"),R("Cost per purchase",sp,pu,1,2),R("Cost per add to cart",sp,ac,1,2),R("Avg order value",pv,pu,1,2),R("Purchase rate (per swipe)",pu,sw,100,2,"%")]},
  ];
}
const GOOGLE_URL = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/google-oauth";
const GA_TABS=[["overview_by_day","Overview by day"],["channels","Channels"],["source_medium","Source / medium"],["campaigns","Campaigns"],["pages","Pages"],["landing_pages","Landing pages"],["countries","Countries"],["cities","Cities"],["devices","Devices"],["browsers","Browsers"],["events","Events"],["key_events","Key events"],["demographics","Age and gender"],["languages","Languages"],["ecommerce_items","E-commerce items"]];
const gNum=(v,d=0)=>Number(v||0).toLocaleString("en-US",{maximumFractionDigits:d,minimumFractionDigits:d});
const gLabel=(s)=>String(s).replace(/([A-Z])/g," $1").replace(/^./,x=>x.toUpperCase());
function GoogleReports({kind,clients,currentUser}){
  const isAds=kind==="ads";
  const iso=(d)=>d.toISOString().slice(0,10);
  const [st,setSt]=useState(null);const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
  const [cid,setCid]=useState("");const [from,setFrom]=useState(iso(new Date(Date.now()-7*86400000)));const [to,setTo]=useState(iso(new Date(Date.now()-86400000)));
  const [data,setData]=useState(null);const [err,setErr]=useState("");const [tab,setTab]=useState("overview_by_day");
  const loadStatus=async()=>{try{const r=await wmAuthFetch(`${GOOGLE_URL}?mode=status`);if(r.ok)setSt(await r.json());}catch(e){}};
  useEffect(()=>{loadStatus();const p=new URLSearchParams(location.search).get("google");if(p){setMsg(p==="connected"?"Google connected. Press Find accounts.":p==="denied"?"Google sign-in was cancelled.":p==="no_refresh"?"Google did not return a long-lived token. Try Connect again.":"Could not verify the sign-in. Try again.");history.replaceState(null,"",location.pathname);}},[]);
  const connect=async()=>{setMsg("Opening Google...");try{const r=await wmAuthFetch(`${GOOGLE_URL}?mode=start`);const j=await r.json();if(j.url)location.href=j.url;else setMsg("Could not start the connection");}catch(e){setMsg("Could not start the connection");}};
  const discover=async()=>{setMsg("Finding accounts...");setBusy(true);try{const r=await wmAuthFetch(`${GOOGLE_URL}?mode=discover`,{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});const j=await r.json();if(!r.ok)setMsg(j.error==="expired"?"The Google connection expired. Press Connect Google again.":j.error==="not_connected"?"Connect Google first.":"Could not fetch accounts");else setMsg(`Found ${j.ads_accounts} Google Ads accounts and ${j.ga_properties} Analytics properties${j.errors?.length?` (${j.errors.length} issues)`:""}`);await loadStatus();}catch(e){setMsg("Could not fetch accounts");}setBusy(false);};
  const link=async(k,id,clientId)=>{try{await wmAuthFetch(`${GOOGLE_URL}?mode=link`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:k,id,clientId:clientId||null})});await loadStatus();}catch(e){}};
  const load=async()=>{
    if(!cid)return;setBusy(true);setErr("");setData(null);
    try{const r=await wmAuthFetch(`${GOOGLE_URL}?mode=${isAds?"ads-report":"ga-report"}&clientId=${cid}&from=${from}&to=${to}`);const j=await r.json();
      if(!r.ok)setErr(j.error==="expired"?"The Google connection expired. Press Connect Google again.":j.error==="not_connected"?"Connect Google first.":"Could not load the report");else setData(j);}catch(e){setErr("Could not load the report");}
    setBusy(false);
  };
  useEffect(()=>{load();},[cid,from,to]);
  const preset=(n)=>{setTo(iso(new Date(Date.now()-86400000)));setFrom(iso(new Date(Date.now()-n*86400000)));};
  const conn=st?.connection;const items=isAds?(st?.ads||[]):(st?.ga||[]);
  const linkedClientIds=new Set(items.map(x=>x.client_id).filter(Boolean));
  const opts=(clients||[]).filter(c=>c.status!=="cancelled"&&(linkedClientIds.size===0||linkedClientIds.has(c.id))).map(c=>({v:c.id,l:c.name}));
  const th={textAlign:"left",padding:"8px 10px",color:C.textS,fontSize:11,borderBottom:`1px solid ${C.border}`,whiteSpace:"nowrap"};
  const td={padding:"8px 10px",fontSize:12,color:C.text,borderBottom:`1px solid ${C.border}22`};
  const Stat=({l,v})=>(<div style={{background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:12,padding:"12px 14px"}}><div style={{color:C.textS,fontSize:11}}>{l}</div><div style={{color:C.text,fontSize:20,fontWeight:800,marginTop:4}}>{v}</div></div>);
  const adsView=()=>(data?.accounts||[]).map((a,i)=>{
    const rows=a.rows||[];const cur=a.account?.currency||"";
    const tot=rows.reduce((s,r)=>({cost:s.cost+r.cost,imp:s.imp+r.impressions,clk:s.clk+r.clicks,conv:s.conv+r.conversions,val:s.val+r.value}),{cost:0,imp:0,clk:0,conv:0,val:0});
    const byC={};rows.forEach(r=>{const k=r.id;const x=byC[k]||(byC[k]={name:r.name,status:r.status,cost:0,imp:0,clk:0,conv:0,val:0});x.cost+=r.cost;x.imp+=r.impressions;x.clk+=r.clicks;x.conv+=r.conversions;x.val+=r.value;});
    const camps=Object.values(byC).sort((x,y)=>y.cost-x.cost);
    const byD={};rows.forEach(r=>{const x=byD[r.date]||(byD[r.date]={cost:0,imp:0,clk:0,conv:0});x.cost+=r.cost;x.imp+=r.impressions;x.clk+=r.clicks;x.conv+=r.conversions;});
    const days=Object.keys(byD).sort();
    return(<Card key={i} s={{marginBottom:16}}>
      <div style={{color:C.text,fontWeight:800,fontSize:15,marginBottom:10,direction:"ltr"}}>{a.account?.name||a.account?.customer_id} <span style={{color:C.textS,fontSize:12,fontWeight:400}}>({a.account?.customer_id} {cur})</span></div>
      {a.error?<div style={{color:C.orange,fontSize:12}}>Could not read this account: {a.error}</div>:<div style={{direction:"ltr"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10,marginBottom:14}}>
          <Stat l={`Spend (${cur})`} v={gNum(tot.cost,2)}/><Stat l="Impressions" v={gNum(tot.imp)}/><Stat l="Clicks" v={gNum(tot.clk)}/><Stat l="CTR" v={tot.imp?gNum(tot.clk/tot.imp*100,2)+"%":"-"}/><Stat l="Avg. CPC" v={tot.clk?gNum(tot.cost/tot.clk,2):"-"}/><Stat l="Conversions" v={gNum(tot.conv,1)}/><Stat l="Cost / conv." v={tot.conv?gNum(tot.cost/tot.conv,2):"-"}/><Stat l="Conv. value" v={gNum(tot.val,2)}/>
        </div>
        <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse"}}><thead><tr>{["Campaign","Status","Spend","Impr.","Clicks","CTR","Conv.","Cost/conv."].map(h=><th key={h} style={th}>{h}</th>)}</tr></thead><tbody>
          {camps.map((c,j)=><tr key={j}><td style={td}>{c.name}</td><td style={td}>{c.status}</td><td style={td}>{gNum(c.cost,2)}</td><td style={td}>{gNum(c.imp)}</td><td style={td}>{gNum(c.clk)}</td><td style={td}>{c.imp?gNum(c.clk/c.imp*100,2)+"%":"-"}</td><td style={td}>{gNum(c.conv,1)}</td><td style={td}>{c.conv?gNum(c.cost/c.conv,2):"-"}</td></tr>)}
          {!camps.length&&<tr><td style={td} colSpan={8}>No campaign data in this period</td></tr>}</tbody></table></div>
        {days.length>0&&<div style={{overflowX:"auto",marginTop:14}}><table style={{width:"100%",borderCollapse:"collapse"}}><thead><tr>{["Date","Spend","Impr.","Clicks","Conv."].map(h=><th key={h} style={th}>{h}</th>)}</tr></thead><tbody>{days.map(dd=><tr key={dd}><td style={td}>{dd}</td><td style={td}>{gNum(byD[dd].cost,2)}</td><td style={td}>{gNum(byD[dd].imp)}</td><td style={td}>{gNum(byD[dd].clk)}</td><td style={td}>{gNum(byD[dd].conv,1)}</td></tr>)}</tbody></table></div>}
      </div>}
    </Card>);});
  const gaView=()=>(data?.properties||[]).map((p,i)=>{
    const rep=p.reports?.[tab];const ov=p.reports?.overview_by_day;
    const sum=(name)=>{if(!ov?.rows?.length)return null;const ix=ov.metrics.indexOf(name);if(ix<0)return null;return ov.rows.reduce((s,r)=>s+(r.m[ix]||0),0);};
    const S=(l,name,d=0)=>{const v=sum(name);return <Stat key={name} l={l} v={v===null?"-":gNum(v,d)}/>};
    return(<Card key={i} s={{marginBottom:16}}>
      <div style={{color:C.text,fontWeight:800,fontSize:15,marginBottom:10,direction:"ltr"}}>{p.property.display_name} <span style={{color:C.textS,fontSize:12,fontWeight:400}}>(property {p.property.property_id})</span></div>
      <div style={{direction:"ltr"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10,marginBottom:14}}>{S("Active users","activeUsers")}{S("New users","newUsers")}{S("Sessions","sessions")}{S("Engaged sessions","engagedSessions")}{S("Views","screenPageViews")}{S("Events","eventCount")}{S("Key events","keyEvents")}{S("Revenue","totalRevenue",2)}</div>
        <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>{GA_TABS.map(([k,l])=><button key={k} onClick={()=>setTab(k)} style={{padding:"6px 12px",borderRadius:9,border:`1px solid ${tab===k?C.purple:C.border}`,background:tab===k?`${C.purple}33`:"transparent",color:tab===k?C.text:C.textS,fontSize:12,fontFamily:"Cairo",cursor:"pointer"}}>{l}</button>)}</div>
        {rep?.error?<div style={{color:C.orange,fontSize:12}}>{rep.error}</div>:<div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse"}}><thead><tr>{[...(rep?.dims||[]),...(rep?.metrics||[])].map(h=><th key={h} style={th}>{gLabel(h)}</th>)}</tr></thead><tbody>
          {(rep?.rows||[]).map((r,j)=><tr key={j}>{r.d.map((x,k)=><td key={"d"+k} style={td}>{x||"(not set)"}</td>)}{r.m.map((x,k)=><td key={"m"+k} style={td}>{gNum(x,Number.isInteger(x)?0:2)}</td>)}</tr>)}
          {!(rep?.rows||[]).length&&<tr><td style={td}>No data in this period</td></tr>}</tbody></table></div>}
      </div>
    </Card>);});
  return(
    <div>
      <TB title={isAds?"Google Ads 🔎":"Analytics 📈"} sub={isAds?"Read-only Google Ads numbers per client. Nothing here can change a campaign or a budget.":"Google Analytics (GA4) reports per client, read-only."}/>
      <div className="wm-page" style={{padding:"0 32px 40px"}}>
      {msg&&<div style={{color:C.orange,fontSize:12,marginBottom:10}}>{msg}</div>}
      <Card s={{marginBottom:16}}>
        <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap",direction:"ltr"}}>
          <span style={{color:C.text,fontSize:13}}>Google connection: {!conn?"not connected":conn.status==="active"?`connected as ${conn.email}`:`expired (${conn.email})`}</span>
          <Btn onClick={connect}>{conn?"🔁 Reconnect Google":"🔗 Connect Google"}</Btn>
          {conn?.status==="active"&&<Btn onClick={discover} disabled={busy}>🔄 Find accounts</Btn>}
        </div>
        {conn?.status==="expired"&&<div style={{color:C.orange,fontSize:12,marginTop:8,direction:"ltr"}}>Google asks to sign in again about every 7 days until the app is verified. Press Reconnect Google.</div>}
        {conn&&items.length>0&&<div style={{marginTop:14,direction:"ltr"}}>
          <div style={{color:C.textS,fontSize:12,marginBottom:6}}>{isAds?"Google Ads accounts":"Analytics properties"}: link each one to a client</div>
          <div style={{maxHeight:260,overflowY:"auto"}}>{items.map(x=>{const id=isAds?x.customer_id:x.property_id;const nm=isAds?x.name:x.display_name;return(
            <div key={id} style={{display:"flex",gap:10,alignItems:"center",padding:"6px 0",borderBottom:`1px solid ${C.border}22`,flexWrap:"wrap"}}>
              <span style={{color:C.text,fontSize:12,minWidth:220}}>{nm||"(no name)"} <span style={{color:C.textS}}>{id}{isAds&&x.manager?" manager":""}{isAds&&x.status&&x.status!=="ENABLED"?" "+x.status.toLowerCase():""}</span></span>
              <select value={x.client_id||""} onChange={e=>link(isAds?"ads":"ga",id,e.target.value)} style={{padding:"6px 10px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:9,color:C.text,fontSize:12,fontFamily:"Cairo",maxWidth:260}}>
                <option value="">Not linked</option>{(clients||[]).filter(c=>c.status!=="cancelled").map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select></div>);})}</div></div>}
      </Card>
      <Card s={{marginBottom:16}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12,direction:"ltr"}}>
          <Sel label="Client" value={cid} onChange={setCid} opts={opts} ph="Select a client" mb={0}/>
          <Inp label="From" value={from} onChange={setFrom} type="date" mb={0}/>
          <Inp label="To" value={to} onChange={setTo} type="date" mb={0}/>
        </div>
        <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap",direction:"ltr"}}><Btn onClick={()=>preset(1)}>Yesterday</Btn><Btn onClick={()=>preset(7)}>Last 7 days</Btn><Btn onClick={()=>preset(30)}>Last 30 days</Btn></div>
      </Card>
      {busy&&cid&&<div style={{color:C.textS,fontSize:13}}>Loading...</div>}
      {err&&<div style={{color:C.red||"#ff6b6b",fontSize:13,marginBottom:10}}>{err}</div>}
      {data&&!(isAds?data.accounts:data.properties)?.length&&<div style={{color:C.textS,fontSize:13}}>{isAds?"No Google Ads account is linked to this client yet.":"No Analytics property is linked to this client yet."}</div>}
      {data&&(isAds?adsView():gaView())}
      </div>
    </div>);
}

function DailyReport({clients,currentUser}){
  const isAdmin=currentUser?.role==="admin";
  const mine=(clients||[]).filter(c=>c.status!=="cancelled"&&(isAdmin||[c.mb,c.sm,c.am].includes(currentUser?.id)));
  const iso=(d)=>d.toISOString().slice(0,10);
  const [cid,setCid]=useState("");
  const [from,setFrom]=useState(iso(new Date(Date.now()-3*86400000)));
  const [to,setTo]=useState(iso(new Date(Date.now()-86400000)));
  const [data,setData]=useState(null);const [tdata,setTdata]=useState(null);const [mdata,setMdata]=useState(null);const [err,setErr]=useState("");const [busy,setBusy]=useState(false);
  const [msg,setMsg]=useState("");
  const ref=useRef(null);
  const load=async()=>{
    if(!cid)return;setBusy(true);setErr("");setData(null);setTdata(null);setMdata(null);
    try{
      const trP=wmAuthFetch(`${TIKTOK_URL}?mode=report&clientId=${cid}&from=${from}&to=${to}`).then(async r=>r.ok?await r.json():null).catch(()=>null);
      const mrP=wmAuthFetch(`${META_DAILY_URL}?mode=report&clientId=${cid}&from=${from}&to=${to}`).then(async r=>r.ok?await r.json():null).catch(()=>null);
      const r=await wmAuthFetch(`${SNAP_DAILY_URL}?mode=report&clientId=${cid}&from=${from}&to=${to}`);
      const j=await r.json();
      if(!r.ok)setErr(r.status===403?"You do not have access to this client":"Could not load the report");else setData(j);
      setTdata(await trP);setMdata(await mrP);
    }catch(e){setErr("Could not load the report");}
    setBusy(false);
  };
  useEffect(()=>{load();},[cid,from,to]);
  const refresh=async()=>{
    setMsg("Refreshing...");
    try{const r=await wmAuthFetch(`${SNAP_DAILY_URL}?mode=refresh-accounts`,{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});const j=await r.json();
      setMsg(r.ok?`Done: ${j.accounts_seen} accounts, ${j.new_accounts} new${j.errors?.length?`, ${j.errors.length} errors`:""}`:"Refresh failed");}catch(e){setMsg("Refresh failed");}
  };
  const exportPng=async()=>{
    if(!ref.current)return;setMsg("Exporting...");
    try{
      const {default:h2c}=await import(/* @vite-ignore */ "https://esm.sh/html2canvas@1.4.1");
      const cv=await h2c(ref.current,{backgroundColor:null,scale:2});
      const a=document.createElement("a");a.download=`report-${data?.client?.name||"client"}-${to}.png`;a.href=cv.toDataURL("image/png");a.click();setMsg("");
    }catch(e){setMsg("Export failed");}
  };
  const company=data?.client?.company||null;
  const B=company?BRANDS[company]:null;
  const spanDays=Math.round((new Date(to)-new Date(from))/86400000)+1;
  const periodLabel=spanDays>=28?"Monthly report":spanDays>=6?"Weekly report":"Daily report";
  const fetchPeriod=async(full)=>{
    if(!data?.accounts?.length){setMsg("No Snapchat account is linked to this client");return;}
    let ok=0,bad=0,rows=0;
    for(let i=0;i<data.accounts.length;i++){
      let endAgo=0,created=null;
      for(let k=0;k<130;k++){
        setMsg(`Fetching from Snapchat... account ${i+1} of ${data.accounts.length}, ${endAgo} days back`);
        let j=null;
        try{const r=await wmAuthFetch(`${SNAP_DAILY_URL}?mode=sync&accountId=${data.accounts[i].id}&days=31&endAgo=${endAgo}`,{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});if(r.ok)j=await r.json();}catch(e){}
        if(!j||j.ok===false){bad++;break;}
        if(j.skipped){await new Promise(r=>setTimeout(r,4000));continue;}
        rows+=j.rows||0;if(j.created_at)created=String(j.created_at).slice(0,10);
        const chunkFrom=j.from;
        if(!chunkFrom){ok++;break;}
        if(!full&&chunkFrom<=from){ok++;break;}
        if(full&&created&&chunkFrom<=created){ok++;break;}
        if(full&&!created&&chunkFrom<="2013-01-01"){ok++;break;}
        endAgo+=31;
      }
    }
    setMsg(bad?`Fetched ${ok} account(s), ${bad} failed (${rows} rows saved)`:`Done: ${ok} account(s), ${rows} daily rows saved.`);
    load();
  };
  const preset=(n)=>{setTo(iso(new Date(Date.now()-86400000)));setFrom(iso(new Date(Date.now()-n*86400000)));};
  const accounts=data?.accounts||[];
  const byCur={};
  accounts.forEach(a=>{const c=a.currency||"Unknown currency";(byCur[c]=byCur[c]||[]).push(...a.rows);});
  const allRows=accounts.flatMap(a=>a.rows);
  const fetched=allRows.map(r=>r.fetched_at).filter(Boolean).sort().pop();
  const anyPrelim=allRows.some(r=>!r.final);
  const days=[...new Set(allRows.map(r=>r.stat_date))].sort();
  const campaignsFor=(rows)=>{const m={};rows.forEach(r=>{const k=r.campaign_id||r.campaign_name;(m[k]=m[k]||{name:r.campaign_name||r.campaign_id,rows:[]}).rows.push(r);});
    return Object.values(m).map(c=>({name:c.name,days:new Set(c.rows.map(r=>r.stat_date)).size,m:metricGroups(c.rows).flatMap(g=>g.items).reduce((o,i)=>(o[i.l]=i,o),{})})).sort((a,b)=>(b.m["Spend"].v||0)-(a.m["Spend"].v||0));};
  const cell=(i,d)=>i?fmtN(i.v,i.d)+(i.v!==null&&i.suf?i.suf:""):"—";
  const tAccounts=tdata?.accounts||[];
  const tByCur={};
  tAccounts.forEach(a=>{const c=a.currency||"Unknown currency";(tByCur[c]=tByCur[c]||[]).push(...a.rows);});
  const tAgg=(rows)=>{const m=k=>rows.reduce((t,r)=>t+(num(r.metrics,k)||0),0);const sp=m("spend"),im=m("impressions"),cl=m("clicks"),pu=m("conversion_purchases"),pv=m("conversion_purchases_value");
    return [["Spend",sp,2],["Impressions",im],["Clicks",cl],["CTR",im>0?cl/im*100:null,2,"%"],["Purchases",pu],["Revenue",pv,2],["ROAS",sp>0?pv/sp:null,2],["Cost / purchase",pu>0?sp/pu:null,2]];};
  const tCampaigns=(rows)=>{const m={};rows.forEach(r=>{const k=r.campaign_id||r.campaign_name;(m[k]=m[k]||{name:r.campaign_name||r.campaign_id,rows:[]}).rows.push(r);});
    return Object.values(m).map(c=>({name:c.name,days:new Set(c.rows.map(r=>r.stat_date)).size,rows:c.rows})).sort((a,b)=>tAgg(b.rows)[0][1]-tAgg(a.rows)[0][1]);};
  const tCell=(v,d,suf)=>v===null||v===undefined?"—":fmtN(v,d)+(suf||"");
  const mAccounts=mdata?.accounts||[];
  const mByCur={};
  mAccounts.forEach(a=>{const c=a.currency||"Unknown currency";(mByCur[c]=mByCur[c]||[]).push(...a.rows);});
  const mAgg=(rows)=>{const base=tAgg(rows);const ms=rows.reduce((t,r)=>t+(num(r.metrics,"conversion_messages")||0),0);const sp=rows.reduce((t,r)=>t+(num(r.metrics,"spend")||0),0);
    if(ms>0)base.push(["Messages",ms],["Cost / message",sp>0?sp/ms:null,2]);return base;};
  const exportPptx=async()=>{
    if(!data)return;setMsg("Preparing PowerPoint...");
    try{
      const {default:Pptx}=await import(/* @vite-ignore */ "https://esm.sh/pptxgenjs@3.12.0");
      const pp=new Pptx();pp.layout="LAYOUT_WIDE";
      const hex=(x,d)=>{const m=/#([0-9A-Fa-f]{6})/.exec(x||"");return m?m[1].toUpperCase():d;};
      const Bk=data.client.company?BRANDS[data.client.company]:null;
      const bg=hex(Bk?.bg,"1F2937"),ac=hex(Bk?.accent,"9CA3AF"),fg=hex(Bk?.fg,"F3F4F6");
      const nm=data.client.name;const per=`${from} to ${to}`;
      const s1=pp.addSlide();s1.background={color:bg};
      if(Bk?.logo)s1.addImage({data:Bk.logo,x:0.6,y:0.5,w:2.2,h:1.4,sizing:{type:"contain",w:2.2,h:1.4}});
      s1.addText(nm,{x:0.6,y:2.6,w:12,h:1,fontSize:40,bold:true,color:fg});
      s1.addText(periodLabel+" | "+per,{x:0.6,y:3.7,w:12,h:0.6,fontSize:20,color:ac});
      Object.entries(byCur).forEach(([cur,rows])=>{
        metricGroups(rows).forEach(gr=>{
          const sl=pp.addSlide();sl.background={color:bg};
          sl.addText(gr.t+" ("+cur+")",{x:0.6,y:0.4,w:12,h:0.7,fontSize:26,bold:true,color:ac});
          gr.items.forEach((it,i)=>{const x=0.6+(i%4)*3.1,y=1.5+Math.floor(i/4)*1.9;
            sl.addShape(pp.ShapeType.roundRect,{x,y,w:2.9,h:1.6,fill:{color:ac,transparency:85},line:{color:ac,width:1}});
            sl.addText(it.l,{x,y:y+0.1,w:2.9,h:0.5,fontSize:13,color:fg,align:"center"});
            sl.addText(cell(it),{x,y:y+0.7,w:2.9,h:0.7,fontSize:24,bold:true,color:fg,align:"center"});});
        });
        const cs=campaignsFor(rows).slice(0,12);
        if(cs.length){const sl=pp.addSlide();sl.background={color:bg};
          sl.addText("Campaigns ("+cur+")",{x:0.6,y:0.3,w:12,h:0.6,fontSize:22,bold:true,color:ac});
          const cols=["Spend","Impressions","Swipes","CTR (swipe rate)","Purchases","Revenue","ROAS"];
          const hd=["Campaign",...cols].map(t=>({text:t,options:{bold:true,color:bg,fill:{color:ac}}}));
          const body=cs.map(c=>[c.name,...cols.map(k=>cell(c.m[k]))].map(t=>({text:String(t),options:{color:fg}})));
          sl.addTable([hd,...body],{x:0.6,y:1.1,w:12,fontSize:10,border:{type:"solid",color:ac,pt:0.5}});}
      });
      Object.entries(mByCur).forEach(([cur,rows])=>{
        const agg=mAgg(rows);const slM=pp.addSlide();slM.background={color:bg};
        slM.addText("Meta totals ("+cur+")",{x:0.6,y:0.4,w:12,h:0.7,fontSize:26,bold:true,color:ac});
        agg.forEach((it,i)=>{const x=0.6+(i%4)*3.1,y=1.5+Math.floor(i/4)*1.9;
          slM.addShape(pp.ShapeType.roundRect,{x,y,w:2.9,h:1.6,fill:{color:ac,transparency:85},line:{color:ac,width:1}});
          slM.addText(it[0],{x,y:y+0.1,w:2.9,h:0.5,fontSize:13,color:fg,align:"center"});
          slM.addText(tCell(it[1],it[2],it[3]),{x,y:y+0.7,w:2.9,h:0.7,fontSize:24,bold:true,color:fg,align:"center"});});
        const cs=tCampaigns(rows).slice(0,12);
        if(cs.length){const anyMsg=cs.some(c=>c.rows.reduce((t,r)=>t+(num(r.metrics,"conversion_messages")||0),0)>0);const slC=pp.addSlide();slC.background={color:bg};
          slC.addText("Meta campaigns ("+cur+")",{x:0.6,y:0.3,w:12,h:0.6,fontSize:22,bold:true,color:ac});
          const hd=["Campaign","Spend","Impressions","Clicks","CTR","Purchases","Revenue","ROAS","Cost / purchase",...(anyMsg?["Messages","Cost / message"]:[])].map(t=>({text:t,options:{bold:true,color:bg,fill:{color:ac}}}));
          const body=cs.map(c=>{const ms=c.rows.reduce((t,r)=>t+(num(r.metrics,"conversion_messages")||0),0);const sp2=c.rows.reduce((t,r)=>t+(num(r.metrics,"spend")||0),0);return [c.name,...tAgg(c.rows).map(([l,v,d,suf])=>tCell(v,d,suf)),...(anyMsg?[ms>0?tCell(ms):"—",ms>0?tCell(sp2/ms,2):"—"]:[])].map(t=>({text:String(t),options:{color:fg}}));});
          slC.addTable([hd,...body],{x:0.6,y:1.1,w:12,fontSize:10,border:{type:"solid",color:ac,pt:0.5}});}
      });
      const sp=pp.addSlide();sp.background={color:bg};
      sp.addText("Platform connection status",{x:0.6,y:0.4,w:12,h:0.7,fontSize:26,bold:true,color:ac});
      [["Snapchat",accounts.length?"Connected: real numbers from Snapchat":"No account linked"],["Meta",mAccounts.length?"Connected: real numbers from Meta":"No account linked"],["TikTok",tAccounts.length?"Connected: numbers from TikTok Ads Manager email reports":"No account linked"]].forEach(([a,b],i)=>sp.addText(a+": "+b,{x:0.6,y:1.5+i*0.9,w:12,h:0.7,fontSize:20,color:fg}));
      await pp.writeFile({fileName:`report-${nm}-${to}.pptx`});setMsg("");
    }catch(e){setMsg("PowerPoint export failed");}
  };
  const th={padding:"8px 10px",textAlign:"left",fontSize:10,letterSpacing:0.6,textTransform:"uppercase",color:"rgba(255,255,255,0.6)",whiteSpace:"nowrap",borderBottom:`1px solid ${C.border}`};
  const td={padding:"8px 10px",textAlign:"left",fontSize:12,whiteSpace:"nowrap",borderBottom:"1px solid rgba(255,255,255,0.04)"};
  return(
    <div>
      <TB title="Client Reports 🗓️" sub="Daily Snapchat, Meta and TikTok numbers per client. Snapchat refreshes automatically at 8:30 AM Cairo time; Meta syncs automatically twice a day; TikTok arrives from TikTok Ads Manager's scheduled email report. Use the period buttons for weekly and monthly views."/>
      <div className="wm-page" style={{padding:"0 32px 40px"}}>
      {isAdmin&&<div style={{marginBottom:12}}><button onClick={refresh} style={{padding:"8px 14px",background:`${C.purple}22`,border:`1px solid ${C.purple}44`,borderRadius:10,color:C.purple,fontFamily:"Cairo",fontSize:12,cursor:"pointer"}}>🔄 Refresh accounts from Snapchat</button></div>}
      {msg&&<div style={{color:C.orange,fontSize:12,marginBottom:10}}>{msg}</div>}
      <Card s={{marginBottom:16}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12,direction:"ltr"}}>
          <Sel label="Client" value={cid} onChange={setCid} opts={mine.map(c=>({v:c.id,l:c.name}))} ph="Select a client" mb={0}/>
          <Inp label="From" value={from} onChange={setFrom} type="date" mb={0}/>
          <Inp label="To" value={to} onChange={setTo} type="date" mb={0}/>
        </div>
        {isAdmin&&cid&&<div style={{display:"flex",alignItems:"center",gap:10,marginTop:12,direction:"ltr",flexWrap:"wrap"}}>
          <span style={{color:C.textS,fontSize:12}}>Company branding for this client:</span>
          <select value={data?.client?.company||""} onChange={async(e)=>{const v=e.target.value;setMsg("Saving company...");try{const r=await wmAuthFetch(`${SNAP_DAILY_URL}?mode=set-company`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({clientId:cid,company:v||null})});setMsg(r.ok?"Company saved":"Could not save the company");if(r.ok)load();}catch(err){setMsg("Could not save the company");}}} style={{padding:"7px 12px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,fontFamily:"Cairo"}}>
            <option value="">Not set (neutral report)</option>{COMPANIES.map(o=><option key={o.v} value={o.v}>{o.v==="wameed"?"Wameed":o.v==="alfaisal"?"Al-Faisal":o.v==="imdad"?"Imdad":o.l}</option>)}
          </select>
        </div>}
        <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap",direction:"ltr"}}><Btn onClick={()=>preset(1)}>Yesterday</Btn><Btn onClick={()=>preset(7)}>Last 7 days (weekly)</Btn><Btn onClick={()=>preset(30)}>Last 30 days (monthly)</Btn>{isAdmin&&cid&&<Btn onClick={()=>fetchPeriod(false)}>⬇ Fetch this period from Snapchat</Btn>}{isAdmin&&cid&&<Btn onClick={()=>{if(window.confirm("Fetch the full history since the ad account was created? This can take a few minutes."))fetchPeriod(true);}}>⏪ Fetch full history</Btn>}</div>
      </Card>
      {busy&&<div style={{color:C.textS,fontSize:13}}>Loading...</div>}
      {err&&<div style={{color:C.red,fontSize:13}}>{err}</div>}
      {data&&(
        <div>
          <div ref={ref} style={{borderRadius:16,overflow:"hidden",border:`1px solid ${C.border}`,background:C.bgCard,direction:"ltr",textAlign:"left"}}>
            <div style={{background:B?B.bg:"#1F2937",padding:"22px 26px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap"}}>
              <div style={{display:"flex",alignItems:"center",gap:16}}>
                {B?.logo&&<img src={B.logo} alt="" style={{height:56,width:"auto"}}/>}
                <div>
                  <div style={{color:B?B.accent:"#9CA3AF",fontSize:11,letterSpacing:4,fontWeight:700}}>{B?B.en:"NO COMPANY SET"}</div>
                  <div style={{color:B?B.fg:"#F3F4F6",fontSize:24,fontWeight:900,marginTop:2}}>{data.client.name}</div>
                  {B?.draft&&<div style={{color:"#FDE68A",fontSize:11,marginTop:4}}>Draft: Imdad branding is not final yet</div>}
                  {!B&&<div style={{color:"#FDE68A",fontSize:11,marginTop:4}}>No company is set for this client. Choose one in the Company branding selector above.</div>}
                </div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{color:B?B.fg:"#F3F4F6",fontSize:16,fontWeight:800}}>{periodLabel}</div>
                <div style={{color:B?B.accent:"#9CA3AF",fontSize:12,marginTop:2}}>{days.length?`${days[0]} to ${days[days.length-1]}`:`${from} to ${to}`}</div>
              </div>
            </div>
            <div style={{padding:"20px 26px"}}>
              {accounts.length===0&&<div style={{color:C.textS,fontSize:13}}>No Snapchat accounts are linked to this client yet (link them in Campaigns, Businesses).</div>}
              {accounts.length>0&&allRows.length===0&&<div style={{color:C.textS,fontSize:13}}>No saved numbers for this period yet.</div>}
              {Object.entries(byCur).map(([cur,rows])=>{const cs=campaignsFor(rows);return(
                <div key={cur} style={{marginBottom:26}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}><div style={{color:C.text,fontSize:15,fontWeight:800}}>Totals in {cur}</div><span style={{fontSize:10,padding:"2px 8px",borderRadius:20,background:"rgba(255,255,255,0.07)",color:C.textS}}>{cs.length} campaigns</span></div>
                  {metricGroups(rows).map(gr=>(
                    <div key={gr.t} style={{marginBottom:14}}>
                      <div style={{color:B?B.accent:C.textS,fontSize:11,letterSpacing:1.5,textTransform:"uppercase",fontWeight:700,marginBottom:8}}>{gr.t}</div>
                      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:8}}>
                        {gr.items.map(i=>(
                          <div key={i.l} style={{background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 12px"}}>
                            <div style={{color:C.textS,fontSize:11}}>{i.l}</div>
                            <div style={{color:C.text,fontSize:18,fontWeight:800,marginTop:2}}>{cell(i)}</div>
                            {i.n&&<div style={{color:C.orange,fontSize:10,marginTop:2}}>partial {i.n}</div>}
                          </div>))}
                      </div>
                    </div>
                  ))}
                  {cs.length>0&&<div style={{marginTop:16}}>
                    <div style={{color:B?B.accent:C.textS,fontSize:11,letterSpacing:1.5,textTransform:"uppercase",fontWeight:700,marginBottom:8}}>By campaign (period total)</div>
                    <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse"}}>
                      <thead><tr>{["Campaign","Days","Spend","Impressions","Swipes","CTR","Video views","Add to cart","Purchases","Revenue","ROAS","Cost / purchase"].map(h=><th key={h} style={th}>{h}</th>)}</tr></thead>
                      <tbody>{cs.map((c,i)=><tr key={i} style={{color:C.text}}>
                        <td style={{...td,maxWidth:260,overflow:"hidden",textOverflow:"ellipsis"}}>{c.name}</td><td style={td}>{c.days}</td>
                        {["Spend","Impressions","Swipes","CTR (swipe rate)","Video views","Add to cart","Purchases","Revenue","ROAS","Cost per purchase"].map(k=><td key={k} style={td}>{cell(c.m[k])}</td>)}
                      </tr>)}</tbody>
                    </table></div>
                  </div>}
                </div>);})}
              {accounts.filter(a=>a.rows.length).map(a=>(
                <div key={a.id} style={{marginBottom:16}}>
                  <div style={{color:B?B.accent:C.textS,fontSize:11,letterSpacing:1.5,textTransform:"uppercase",fontWeight:700,marginBottom:6}}>Daily detail: {a.name} ({a.currency||"unknown currency"}, {a.timezone||"unknown timezone"})</div>
                  <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse"}}>
                    <thead><tr>{["Date","Campaign","Spend","Impressions","Swipes","CTR","Video views","Add to cart","Purchases","Revenue","ROAS","Status"].map(h=><th key={h} style={th}>{h}</th>)}</tr></thead>
                    <tbody>{a.rows.slice().sort((x,y)=>x.stat_date<y.stat_date?1:-1).map((r,i)=>{
                      const sp=num(r.metrics,"spend"),im=num(r.metrics,"impressions"),sw=num(r.metrics,"swipes"),vv=num(r.metrics,"video_views"),ac=num(r.metrics,"conversion_add_cart"),pu=num(r.metrics,"conversion_purchases"),pv=num(r.metrics,"conversion_purchases_value");
                      return <tr key={i} style={{color:C.text}}>
                        <td style={td}>{r.stat_date}</td><td style={{...td,maxWidth:240,overflow:"hidden",textOverflow:"ellipsis"}}>{r.campaign_name||r.campaign_id}</td>
                        <td style={td}>{fmtN(sp,2)}</td><td style={td}>{fmtN(im)}</td><td style={td}>{fmtN(sw)}</td><td style={td}>{ratio(sw,im,100)===null?"—":fmtN(ratio(sw,im,100),2)+"%"}</td>
                        <td style={td}>{fmtN(vv)}</td><td style={td}>{fmtN(ac)}</td><td style={td}>{fmtN(pu)}</td><td style={td}>{fmtN(pv,2)}</td><td style={td}>{fmtN(ratio(pv,sp),2)}</td>
                        <td style={{...td,color:r.final?C.green:C.orange}}>{r.final?"Final":"Preliminary"}</td></tr>;})}</tbody>
                  </table></div>
                </div>
              ))}
              <div style={{color:"rgba(255,255,255,0.7)",fontSize:12,lineHeight:1.8,marginTop:10,borderTop:`1px solid ${C.border}`,paddingTop:10}}>
                {anyPrelim?"Preliminary numbers: Snapchat finalizes figures about 48 hours after the end of each day. ":""}
                Last fetched: {fetched?new Date(fetched).toLocaleString("en-GB",{timeZone:"Africa/Cairo"}):"—"} (Cairo time). Totals are kept separate per currency. A dash means Snapchat did not return that number. "Partial" means some campaigns are missing that number, so no total is shown.
              </div>
            </div>
          </div>
          {tAccounts.length>0&&(
          <div style={{marginTop:16,borderRadius:16,overflow:"hidden",border:`1px solid ${C.border}`,background:C.bgCard,direction:"ltr",textAlign:"left"}}>
            <div style={{background:"#111827",padding:"18px 26px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap"}}>
              <div style={{color:"#F3F4F6",fontSize:20,fontWeight:900}}>TikTok</div>
              <div style={{color:"#9CA3AF",fontSize:12}}>{from} to {to} · source: TikTok Ads Manager daily email report</div>
            </div>
            <div style={{padding:"20px 26px"}}>
              {Object.entries(tByCur).map(([cur,rows])=>{const tcs=tCampaigns(rows);return(
                <div key={cur} style={{marginBottom:26}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}><div style={{color:C.text,fontSize:15,fontWeight:800}}>Totals in {cur}</div><span style={{fontSize:10,padding:"2px 8px",borderRadius:20,background:"rgba(255,255,255,0.07)",color:C.textS}}>{tcs.length} campaigns</span></div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:8}}>
                    {tAgg(rows).map(([l,v,d,suf])=>(
                      <div key={l} style={{background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 12px"}}>
                        <div style={{color:C.textS,fontSize:11}}>{l}</div>
                        <div style={{color:C.text,fontSize:18,fontWeight:800,marginTop:2}}>{tCell(v,d,suf)}</div>
                      </div>))}
                  </div>
                  {tcs.length>0&&<div style={{marginTop:16}}>
                    <div style={{color:C.textS,fontSize:11,letterSpacing:1.5,textTransform:"uppercase",fontWeight:700,marginBottom:8}}>By campaign (period total)</div>
                    <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse"}}>
                      <thead><tr>{["Campaign","Days","Spend","Impressions","Clicks","CTR","Purchases","Revenue","ROAS","Cost / purchase"].map(h=><th key={h} style={th}>{h}</th>)}</tr></thead>
                      <tbody>{tcs.map((c,i)=>{const a=tAgg(c.rows);return <tr key={i} style={{color:C.text}}>
                        <td style={{...td,maxWidth:260,overflow:"hidden",textOverflow:"ellipsis"}}>{c.name}</td><td style={td}>{c.days}</td>
                        {a.map(([l,v,d,suf])=><td key={l} style={td}>{tCell(v,d,suf)}</td>)}
                      </tr>;})}</tbody>
                    </table></div>
                  </div>}
                </div>);})}
              {tAccounts.filter(a=>a.rows.length).map(a=>(
                <div key={a.id} style={{marginBottom:16}}>
                  <div style={{color:C.textS,fontSize:11,letterSpacing:1.5,textTransform:"uppercase",fontWeight:700,marginBottom:6}}>Daily detail: {a.name} ({a.currency||"unknown currency"})</div>
                  <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse"}}>
                    <thead><tr>{["Date","Campaign","Spend","Impressions","Clicks","CTR","Purchases","Revenue","ROAS"].map(h=><th key={h} style={th}>{h}</th>)}</tr></thead>
                    <tbody>{a.rows.slice().sort((x,y)=>x.stat_date<y.stat_date?1:-1).map((r,i)=>{
                      const sp=num(r.metrics,"spend"),im=num(r.metrics,"impressions"),cl=num(r.metrics,"clicks"),pu=num(r.metrics,"conversion_purchases"),pv=num(r.metrics,"conversion_purchases_value");
                      return <tr key={i} style={{color:C.text}}>
                        <td style={td}>{r.stat_date}</td><td style={{...td,maxWidth:240,overflow:"hidden",textOverflow:"ellipsis"}}>{r.campaign_name||r.campaign_id}</td>
                        <td style={td}>{fmtN(sp,2)}</td><td style={td}>{fmtN(im)}</td><td style={td}>{fmtN(cl)}</td><td style={td}>{ratio(cl,im,100)===null?"—":fmtN(ratio(cl,im,100),2)+"%"}</td>
                        <td style={td}>{fmtN(pu)}</td><td style={td}>{fmtN(pv,2)}</td><td style={td}>{fmtN(ratio(pv,sp),2)}</td></tr>;})}</tbody>
                  </table></div>
                </div>
              ))}
              <div style={{color:"rgba(255,255,255,0.7)",fontSize:12,lineHeight:1.8,marginTop:10,borderTop:`1px solid ${C.border}`,paddingTop:10}}>
                Numbers come from TikTok Ads Manager's scheduled daily email report and are updated when the email arrives.{tdata?.fetched?` Last updated: ${new Date(tdata.fetched).toLocaleString("en-GB",{timeZone:"Africa/Cairo"})} (Cairo time).`:""}
              </div>
            </div>
          </div>
          )}
          {mAccounts.length>0&&(
          <div style={{marginTop:16,borderRadius:16,overflow:"hidden",border:`1px solid ${C.border}`,background:C.bgCard,direction:"ltr",textAlign:"left"}}>
            <div style={{background:"#0B1B44",padding:"18px 26px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap"}}>
              <div style={{color:"#F3F4F6",fontSize:20,fontWeight:900}}>📘 Meta</div>
              <div style={{color:"#9CA3AF",fontSize:12}}>{from} to {to} · source: Meta daily sync</div>
            </div>
            <div style={{padding:"20px 26px"}}>
              {Object.entries(mByCur).map(([cur,rows])=>{const tcs=tCampaigns(rows);const anyMsg=tcs.some(c=>c.rows.reduce((t,r)=>t+(num(r.metrics,"conversion_messages")||0),0)>0);return(
                <div key={cur} style={{marginBottom:26}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}><div style={{color:C.text,fontSize:15,fontWeight:800}}>Totals in {cur}</div><span style={{fontSize:10,padding:"2px 8px",borderRadius:20,background:"rgba(255,255,255,0.07)",color:C.textS}}>{tcs.length} campaigns</span></div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:8}}>
                    {mAgg(rows).map(([l,v,d,suf])=>(
                      <div key={l} style={{background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 12px"}}>
                        <div style={{color:C.textS,fontSize:11}}>{l}</div>
                        <div style={{color:C.text,fontSize:18,fontWeight:800,marginTop:2}}>{tCell(v,d,suf)}</div>
                      </div>))}
                  </div>
                  {tcs.length>0&&<div style={{marginTop:16}}>
                    <div style={{color:C.textS,fontSize:11,letterSpacing:1.5,textTransform:"uppercase",fontWeight:700,marginBottom:8}}>By campaign (period total)</div>
                    <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse"}}>
                      <thead><tr>{["Campaign","Days","Spend","Impressions","Clicks","CTR","Purchases","Revenue","ROAS","Cost / purchase",...(anyMsg?["Messages","Cost / message"]:[])].map(h=><th key={h} style={th}>{h}</th>)}</tr></thead>
                      <tbody>{tcs.map((c,i)=>{const ag=tAgg(c.rows);const ms=c.rows.reduce((t,r)=>t+(num(r.metrics,"conversion_messages")||0),0);const sp2=c.rows.reduce((t,r)=>t+(num(r.metrics,"spend")||0),0);return <tr key={i} style={{color:C.text}}>
                        <td style={{...td,maxWidth:260,overflow:"hidden",textOverflow:"ellipsis"}}>{c.name}</td><td style={td}>{c.days}</td>
                        {ag.map(([l,v,d,suf])=><td key={l} style={td}>{tCell(v,d,suf)}</td>)}
                        {anyMsg&&<><td style={td}>{ms>0?tCell(ms):"—"}</td><td style={td}>{ms>0?tCell(sp2/ms,2):"—"}</td></>}
                      </tr>;})}</tbody>
                    </table></div>
                  </div>}
                </div>);})}
              {mAccounts.filter(a=>a.rows.length).map(a=>(
                <div key={a.id} style={{marginBottom:16}}>
                  <div style={{color:C.textS,fontSize:11,letterSpacing:1.5,textTransform:"uppercase",fontWeight:700,marginBottom:6}}>Daily detail: {a.name} ({a.currency||"unknown currency"})</div>
                  <div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse"}}>
                    <thead><tr>{["Date","Campaign","Spend","Impressions","Clicks","CTR","Purchases","Revenue","ROAS","Messages"].map(h=><th key={h} style={th}>{h}</th>)}</tr></thead>
                    <tbody>{a.rows.slice().sort((x,y)=>x.stat_date<y.stat_date?1:-1).map((r,i)=>{
                      const sp=num(r.metrics,"spend"),im=num(r.metrics,"impressions"),cl=num(r.metrics,"clicks"),pu=num(r.metrics,"conversion_purchases"),pv=num(r.metrics,"conversion_purchases_value"),ms=num(r.metrics,"conversion_messages");
                      return <tr key={i} style={{color:C.text}}>
                        <td style={td}>{r.stat_date}</td><td style={{...td,maxWidth:240,overflow:"hidden",textOverflow:"ellipsis"}}>{r.campaign_name||r.campaign_id}</td>
                        <td style={td}>{fmtN(sp,2)}</td><td style={td}>{fmtN(im)}</td><td style={td}>{fmtN(cl)}</td><td style={td}>{ratio(cl,im,100)===null?"—":fmtN(ratio(cl,im,100),2)+"%"}</td>
                        <td style={td}>{fmtN(pu)}</td><td style={td}>{fmtN(pv,2)}</td><td style={td}>{fmtN(ratio(pv,sp),2)}</td>
                        <td style={td}>{ms>0?fmtN(ms):"—"}</td></tr>;})}</tbody>
                  </table></div>
                </div>
              ))}
              <div style={{color:"rgba(255,255,255,0.7)",fontSize:12,lineHeight:1.8,marginTop:10,borderTop:`1px solid ${C.border}`,paddingTop:10}}>
                Numbers come from Meta (Facebook/Instagram) through the automatic daily sync.{mdata?.fetched?` Last synced: ${new Date(mdata.fetched).toLocaleString("en-GB",{timeZone:"Africa/Cairo"})} (Cairo time).`:""}
              </div>
            </div>
          </div>
          )}
          <div style={{marginTop:12,display:"flex",gap:8,flexWrap:"wrap",direction:"ltr"}}><Btn onClick={exportPng}>⬇️ Export image</Btn><Btn onClick={exportPptx}>⬇️ Export PowerPoint</Btn></div>
          <div style={{marginTop:14,display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:10,direction:"ltr",textAlign:"left"}}>
            {[...(mAccounts.length?[]:[["Meta","No Meta ad account is linked to this client yet. Once linked, Meta numbers from the daily sync appear above."]]),...(tAccounts.length?[]:[["TikTok","No TikTok ad account is linked to this client yet. Once linked, numbers from TikTok Ads Manager's daily email report appear above."]])].map(([n,t])=>(
              <div key={n} style={{background:"rgba(255,255,255,0.03)",border:`1px dashed ${C.border}`,borderRadius:10,padding:"12px 14px"}}><div style={{color:C.text,fontWeight:800,fontSize:13}}>{n}</div><div style={{color:C.textS,fontSize:12,marginTop:4}}>{t}</div></div>))}
          </div>
        </div>
      )}
    </div>
      </div>
  );
}

function DelBtn({onConfirm,title="حذف",label="🗑",armedLabel="تأكيد الحذف",style={}}){
  const [armed,setArmed]=useState(false);
  useEffect(()=>{if(!armed)return;const t=setTimeout(()=>setArmed(false),5000);return()=>clearTimeout(t);},[armed]);
  const base={padding:"6px 10px",borderRadius:8,background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.35)",color:C.red,fontSize:11,cursor:"pointer",fontFamily:"Cairo",whiteSpace:"nowrap"};
  const armedStyle={background:"rgba(248,113,113,0.25)",border:"1px solid rgba(248,113,113,0.8)",fontWeight:700};
  return <button type="button" title={title} onClick={(e)=>{e.stopPropagation();e.preventDefault();if(!armed){setArmed(true);return;}setArmed(false);onConfirm();}} style={{...base,...(armed?armedStyle:{}),...style}}>{armed?armedLabel:label}</button>;
}
function Clients({clients,setClients,users,notes,setNotes,satisfaction,campaigns,currentUser,adAccounts=[],clientPlats={}}){
  const [filter,setFilter]=useState("all");
  const [search,setSearch]=useState("");
  const [mbFilter,setMbFilter]=useState("all");
  const [addOpen,setAddOpen]=useState(false);
  const [sel,setSel]=useState(null);
  const openClient=(c)=>{try{window.history.pushState({wmClient:c.id},"");}catch(e){}setSel(c);};
  const goBack=()=>{if(window.history.state&&window.history.state.wmClient)window.history.back();else setSel(null);};
  useEffect(()=>{const h=()=>setSel(null);window.addEventListener("popstate",h);return()=>window.removeEventListener("popstate",h);},[]);

  // sync selected client when clients array changes
  useEffect(()=>{
    if(sel)setSel(clients.find(c=>c.id===sel.id)||null);
  },[clients]);

  const mbOptions=(()=>{const m=new Map();clients.forEach(c=>{if(c.mb)m.set(c.mb,(m.get(c.mb)||0)+1);});return [...m.entries()].map(([id,n])=>({id,name:(users.find(u=>u.id===id)?.name)||"—",n})).sort((a,b)=>String(a.name).localeCompare(String(b.name),"ar"));})();
  const filtered=clients.filter(c=>{
    if(filter!=="all"&&c.status!==filter)return false;
    if(mbFilter!=="all"&&c.mb!==mbFilter)return false;
    const mb=users.find(u=>u.id===c.mb);
    if(search&&!c.name?.includes(search)&&!(mb?.name||"").includes(search))return false;
    return true;
  });

  if(sel) return(
    <ClientDetail clients={clients}
      currentUser={currentUser}
      c={sel}
      users={users||[]}
      onBack={goBack}
      notes={notes||[]}
      setNotes={setNotes}
      satisfaction={satisfaction||[]}
      campaigns={campaigns||[]}
      setClients={setClients}
      adAccounts={adAccounts}
      clientPlats={clientPlats}
    />
  );

  return(
    <div>
      <AddClientModal open={addOpen} onClose={()=>setAddOpen(false)} onAdd={cl=>setClients(p=>[...p,cl])} users={users} clients={clients}/>
      <TB title="العملاء 👥" sub={`${filtered.filter(c=>c.status==="active").length} اكتف · ${filtered.filter(c=>c.status==="hold").length} هولد · ${filtered.filter(c=>c.status==="cancelled").length} فاقد`}>
        {currentUser?.role==="admin"&&<Btn onClick={()=>setAddOpen(true)}>+ إضافة عميل</Btn>}
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"flex",gap:10,marginBottom:18,flexWrap:"wrap",alignItems:"center"}}>
          <div style={{position:"relative",flex:1,maxWidth:300}}>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث بالاسم أو MB..." style={{width:"100%",padding:"10px 16px 10px 36px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:12,color:C.text,fontSize:13,fontFamily:"Cairo",outline:"none",boxSizing:"border-box"}}/>
            <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:C.textM}}>🔍</span>
          </div>
          <select value={mbFilter} onChange={e=>setMbFilter(e.target.value)} title="فلتر الميديا باير" style={{padding:"9px 14px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:12,color:mbFilter==="all"?C.textS:C.pink,fontSize:12.5,fontFamily:"Cairo",outline:"none",minWidth:170,cursor:"pointer"}}>
            <option value="all">كل الميديا باير ({clients.length})</option>
            {mbOptions.map(o=><option key={o.id} value={o.id}>{o.name} ({o.n})</option>)}
          </select>
          {["all","active","hold","pending","cancelled"].map(s=>(
            <button key={s} onClick={()=>setFilter(s)} style={{padding:"9px 16px",borderRadius:20,fontFamily:"Cairo",fontSize:12,fontWeight:500,cursor:"pointer",border:"1px solid",background:filter===s?`${C.pink}18`:C.bgCard,color:filter===s?C.pink:C.textS,borderColor:filter===s?`${C.pink}44`:C.border}}>
              {s==="all"?"الكل":SL[s]}
            </button>
          ))}
        </div>

        <Card s={{padding:0,overflow:"hidden"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontFamily:"Cairo"}}>
            <thead>
              <tr style={{borderBottom:`1px solid ${C.border}`}}>
                {["العميل","الحالة","الباقة","المنصات","Media Buyer","ROAS","تنتهي في","البوابة",""].map((h,i)=>(
                  <th key={i} style={{padding:"12px 14px",color:C.textM,fontSize:11,fontWeight:500,textAlign:"right",whiteSpace:"nowrap"}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length===0
                ? <tr><td colSpan={9} style={{padding:"40px",textAlign:"center",color:C.textM,fontSize:13}}>لا توجد نتائج</td></tr>
                : filtered.map(c=>{
                    const d=c.end?dl(c.end):0;
                    const mb=users.find(u=>u.id===c.mb);
                    return(
                      <tr key={c.id} style={{borderBottom:`1px solid ${C.border}`,transition:"background .15s"}}
                        onMouseEnter={e=>e.currentTarget.style.background=C.bgHover}
                        onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                        <td style={{padding:"12px 14px"}}><div style={{color:C.text,fontSize:13,fontWeight:600}}>{c.name}</div></td>
                        <td style={{padding:"12px 14px"}}><Bdg label={SL[c.status]||"—"} color={SC[c.status]||C.textM}/></td>
                        <td style={{padding:"12px 14px",color:C.textS,fontSize:13}}>{c.pkg?`${c.pkg.toLocaleString()} SAR`:"—"}</td>
                        <td style={{padding:"12px 14px"}}><div style={{display:"flex",gap:4,flexWrap:"wrap"}}>{platsOf(clientPlats,c.id).length?platsOf(clientPlats,c.id).map(p=><PT key={p} name={p}/>):<span style={{color:C.textM,fontSize:11}}>—</span>}</div></td>
                        <td style={{padding:"12px 14px",color:C.textS,fontSize:12}}>{mb?.name||"—"}</td>
                        <td style={{padding:"12px 14px"}}><span style={{color:(c.roas||0)>=3?C.green:C.orange,fontWeight:700,fontSize:14}}>{c.roas||"—"}</span></td>
                        <td style={{padding:"12px 14px"}}><span style={{color:!c.end?C.textM:d<=7?C.red:d<=14?C.orange:C.textS,fontSize:12,fontWeight:600}}>{!c.end?"—":d>0?`${d} يوم`:"انتهى"}</span></td>
                        <td style={{padding:"12px 14px"}}>{c.email?<Bdg label="✓ مفعّلة" color={C.green}/>:<span style={{color:C.textM,fontSize:11}}>—</span>}</td>
                        <td style={{padding:"12px 14px"}}>
                          <div style={{display:"flex",gap:6}}>
                            <button onClick={()=>openClient(c)} style={{padding:"5px 12px",borderRadius:8,background:`${C.purple}18`,border:`1px solid ${C.purple}33`,color:C.purple,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>عرض</button>
                            <button onClick={()=>{
                              const next=["active","hold","pending","cancelled"];
                              const cur=next.indexOf(c.status);
                              const newStatus=next[(cur+1)%next.length];
                              setClients(p=>p.map(x=>x.id===c.id?{...x,status:newStatus}:x));
                            }} style={{padding:"5px 10px",borderRadius:8,background:`${C.orange}18`,border:`1px solid ${C.orange}33`,color:C.orange,fontSize:11,cursor:"pointer",fontFamily:"Cairo"}} title="تغيير الحالة">⟳</button>
                            {currentUser?.role==="admin"&&<DelBtn title="حذف" label="🗑" style={{padding:"5px 10px",borderRadius:8,background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.2)",color:C.red,fontSize:11,cursor:"pointer",fontFamily:"Cairo"}} onConfirm={()=>{setClients(p=>p.filter(x=>x.id!==c.id));}}/>}
                          </div>
                        </td>
                      </tr>
                    );
                  })
              }
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}

// ═══ CAPACITY ════════════════════════════════════════════════════════════════
function Capacity({clients,users}){
  const mbs=users.filter(u=>u.role==="media_buyer");const MAX={media_buyer:10,social_media:15,account_manager:12};const pctRaw=(a,b)=>b?Math.round((a/b)*100):0;
  const avgP=mbs.length?Math.round(mbs.reduce((s,m)=>s+pctRaw(clients.filter(c=>c.mb===m.id&&c.status==="active").length,MAX.media_buyer),0)/mbs.length):0;
  return(
    <div>
      <TB title="Team Capacity ⚡" sub="Client distribution and workload per media buyer"/>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14,marginBottom:22}}>
          <StC label="Media Buyers" value={mbs.length} icon="📊" color={C.purple}/>
          <StC label="Average capacity" value={`${avgP}%`} icon="⚡" color={C.orange}/>
          <StC label="Open for new clients" value={mbs.filter(m=>pct(clients.filter(c=>c.mb===m.id&&c.status==="active").length,10)<90).length} icon="✅" color={C.green}/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))",gap:14,marginBottom:22,direction:"ltr",textAlign:"left"}}>
          {mbs.map(m=>{const ac=clients.filter(c=>c.mb===m.id&&c.status==="active").length;const hold=clients.filter(c=>c.mb===m.id&&c.status==="hold").length;const lost=clients.filter(c=>c.mb===m.id&&c.status==="cancelled").length;const p=pctRaw(ac,10);const cp=capC(p);const myC=clients.filter(c=>c.mb===m.id&&c.status==="active");
            return(<Card key={m.id}>
              <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}><Av text={m.avatar} img={m.avatarUrl} color={RC.media_buyer} size={44}/><div style={{flex:1,minWidth:0}}><div style={{color:C.text,fontSize:14,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}} title={m.name}>{m.name}</div><Bdg label="Media Buyer" color={RC.media_buyer}/></div><div style={{textAlign:"center",flexShrink:0,minWidth:52}}><div style={{color:cp,fontSize:22,fontWeight:800,lineHeight:1}}>{p}%</div><div style={{color:C.textM,fontSize:10}}>{ac}/10</div></div></div>
              <div style={{height:10,background:"rgba(255,255,255,0.07)",borderRadius:5,overflow:"hidden",marginBottom:12}}><div style={{height:"100%",width:`${Math.min(100,p)}%`,background:cp,borderRadius:5}}/></div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:12}}>{[["اكتف",ac,C.green],["هولد",hold,C.orange],["فاقد",lost,C.red]].map(([l,v,co])=><div key={l} style={{textAlign:"center",padding:"8px 4px",background:"rgba(255,255,255,0.03)",borderRadius:8}}><div style={{color:co,fontSize:18,fontWeight:800}}>{v}</div><div style={{color:C.textM,fontSize:10}}>{l}</div></div>)}</div>
              <div style={{borderTop:`1px solid ${C.border}`,paddingTop:10}}><div style={{color:C.textM,fontSize:11,marginBottom:6}}>Current clients</div>{myC.slice(0,3).map(c=><div key={c.id} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:`1px solid rgba(255,255,255,0.04)`}}><span style={{color:C.textS,fontSize:11}}>{c.name}</span><span style={{color:c.roas>=3?C.green:C.orange,fontSize:11,fontWeight:700}}>ROAS {c.roas}</span></div>)}{myC.length===0&&<div style={{color:C.textM,fontSize:11}}>No clients assigned yet</div>}</div>
            </Card>);
          })}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:14}}>
          {[["SOCIAL MEDIA",users.filter(u=>u.role==="social_media"),"social_media"],["ACCOUNT MANAGER",users.filter(u=>u.role==="account_manager"),"account_manager"]].map(([title,list,role])=>(
            <div key={role}>
              <div style={{color:C.textS,fontSize:11,fontWeight:600,marginBottom:10,textTransform:"uppercase",letterSpacing:".06em"}}>{title}</div>
              {list.map(m=>{const ac=clients.filter(c=>c.sm===m.id||c.am===m.id).length;const p=pctRaw(ac,MAX[role]);return(
                <Card key={m.id} s={{marginBottom:10}}><div style={{display:"flex",alignItems:"center",gap:12}}><Av text={m.avatar} img={m.avatarUrl} color={RC[m.role]} size={40}/><div style={{flex:1}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}><span style={{color:C.text,fontSize:13,fontWeight:600}}>{m.name}</span><span style={{color:capC(p),fontSize:13,fontWeight:700}}>{ac}/{MAX[role]}</span></div><div style={{height:6,background:"rgba(255,255,255,0.07)",borderRadius:3}}><div style={{height:"100%",width:`${Math.min(100,p)}%`,background:capC(p),borderRadius:3}}/></div></div></div></Card>
              );})}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══ FOLLOW-UP ════════════════════════════════════════════════════════════════
function FollowUp({clients,users,followups,setFollowups,addNotif,currentUser}){
  const [selClient,setSelClient]=useState(null);
  const [filterMb,setFilterMb]=useState("all");
  const activeClients=clients.filter(c=>c.status==="active");
  const mbs=users.filter(u=>u.role==="media_buyer");
  const getLatest=(cid)=>followups.filter(f=>f.clientId===cid).sort((a,b)=>b.date.localeCompare(a.date))[0];
  const getDays=(cid)=>{const f=getLatest(cid);if(!f)return 999;return Math.floor((new Date()-new Date(f.date))/86400000);};
  const lc=(d)=>d===0?C.green:d===1?C.orange:C.red;
  const ll=(d)=>d===0?"اليوم ✓":d===1?"أمس":d===999?"لم يبدأ":`منذ ${d} أيام`;
  const filtered=activeClients.filter(c=>filterMb==="all"||c.mb===filterMb);
  if(selClient)return <ClientFU client={selClient} users={users} followups={followups} setFollowups={setFollowups} addNotif={addNotif} currentUser={currentUser} onBack={()=>setSelClient(null)}/>;
  return(
    <div>
      <TB title="المتابعات اليومية 📌" sub="فولو أب يومي للعملاء الاكتف بس">
        <select value={filterMb} onChange={e=>setFilterMb(e.target.value)} style={{padding:"9px 14px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:12,fontFamily:"Cairo",outline:"none"}}>
          <option value="all">كل الفريق</option>
          {mbs.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14,marginBottom:22}}>
          <StC label="متابَعين اليوم" value={filtered.filter(c=>getDays(c.id)===0).length} icon="✅" color={C.green}/>
          <StC label="أمس (تأخر يوم)" value={filtered.filter(c=>getDays(c.id)===1).length} icon="⏰" color={C.orange}/>
          <StC label="متأخر أكثر من يوم" value={filtered.filter(c=>wmFuLateDays(getLatest(c.id)?.date)>1).length} icon="🚨" color={C.red}/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:14}}>
          {filtered.map(c=>{
            const mb=users.find(u=>u.id===c.mb);const sm=users.find(u=>u.id===c.sm);const days=getDays(c.id);const latest=getLatest(c.id);
            const todayFUs=followups.filter(f=>f.clientId===c.id&&f.date===todayStr());const monthFUs=followups.filter(f=>f.clientId===c.id);
            return(<Card key={c.id} onClick={()=>setSelClient(c)}>
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:12}}>
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <div style={{width:42,height:42,borderRadius:11,background:`${C.purple}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🏪</div>
                  <div><div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:4}}>{c.name}</div><div style={{display:"flex",gap:4,flexWrap:"wrap"}}>{c.platforms.slice(0,3).map(p=><PT key={p} name={p}/>)}</div></div>
                </div>
                <div style={{textAlign:"center",background:`${lc(days)}15`,border:`1px solid ${lc(days)}33`,borderRadius:10,padding:"6px 10px"}}><div style={{color:lc(days),fontSize:12,fontWeight:800}}>{ll(days)}</div></div>
              </div>
              <div style={{display:"flex",gap:8,marginBottom:10}}>
                {mb&&<div style={{display:"flex",alignItems:"center",gap:5,background:"rgba(255,255,255,0.03)",borderRadius:7,padding:"4px 8px"}}><Av text={mb.avatar} img={mb.avatarUrl} color={RC.media_buyer} size={20}/><span style={{color:C.textS,fontSize:10}}>{mb.name}</span></div>}
                {sm&&<div style={{display:"flex",alignItems:"center",gap:5,background:"rgba(255,255,255,0.03)",borderRadius:7,padding:"4px 8px"}}><Av text={sm.avatar} img={sm.avatarUrl} color={RC.social_media} size={20}/><span style={{color:C.textS,fontSize:10}}>{sm.name}</span></div>}
              </div>
              {latest&&<div style={{background:"rgba(255,255,255,0.03)",borderRadius:9,padding:"8px 10px",marginBottom:8}}><div style={{color:C.textS,fontSize:11,overflow:"hidden",display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",lineHeight:1.4}}>{latest.text}</div></div>}
              <div style={{display:"flex",justifyContent:"space-between"}}><span style={{color:todayFUs.length>0?C.green:C.textM,fontSize:11}}>{todayFUs.length} اليوم · {monthFUs.length} الشهر</span><span style={{color:C.purple,fontSize:12,fontWeight:600}}>فتح ←</span></div>
            </Card>);
          })}
        </div>
      </div>
    </div>
  );
}
function wmCompressImg(file){return new Promise((res,rej)=>{const url=URL.createObjectURL(file);const im=new Image();im.onload=()=>{const M=1100;let w=im.naturalWidth,h=im.naturalHeight;const k=Math.min(1,M/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",0.72));};im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("img"));};im.src=url;});}
function ClientFU({client,users,followups,setFollowups,addNotif,currentUser,onBack}){
  const [addOpen,setAddOpen]=useState(false);const [text,setText]=useState("");const [images,setImages]=useState([]);const [err,setErr]=useState("");const [addDate,setAddDate]=useState(todayStr());const fileRef=useRef();
  const mb=users.find(u=>u.id===client.mb);const sm=users.find(u=>u.id===client.sm);const am=users.find(u=>u.id===client.am);
  const now=new Date();const year=now.getFullYear(),month=now.getMonth();const daysInMonth=new Date(year,month+1,0).getDate();
  const days=Array.from({length:daysInMonth},(_,i)=>{const d=new Date(year,month,i+1);const ds=d.toISOString().split("T")[0];const fus=followups.filter(f=>f.clientId===client.id&&f.date===ds);return{day:i+1,date:ds,fus};});
  const clientFUs=followups.filter(f=>f.clientId===client.id).sort((a,b)=>b.date.localeCompare(a.date));
  const addImgFiles=(files)=>{files.filter(f=>f&&f.type&&f.type.startsWith("image/")).forEach(async(file,n)=>{try{const data=await wmCompressImg(file);setImages(prev=>prev.length>=8?prev:[...prev,{name:(file.name&&file.name!=="image.png"?file.name:"screenshot-"+Date.now()+"-"+n+".jpg"),data}]);}catch(e){setErr("تعذر قراءة الصورة");}});};
  const handleImgs=(e)=>{addImgFiles(Array.from(e.target.files));e.target.value="";};
  const [ed,setEd]=useState(null);const [edErr,setEdErr]=useState("");const [edBusy,setEdBusy]=useState(false);const edFileRef=useRef();
  const canEdit=fu=>fu.userId===currentUser.id||["admin","head_account"].includes(currentUser.role);
  const edAdd=files=>files.filter(f=>f&&f.type&&f.type.startsWith("image/")).forEach(async(file,n)=>{try{const data=await wmCompressImg(file);setEd(p=>p&&(p.images.length>=8?p:{...p,images:[...p.images,{name:"screenshot-"+Date.now()+"-"+n+".jpg",data}]}));}catch(e){setEdErr("تعذر قراءة الصورة");}});
  useEffect(()=>{if(!ed)return;const h=(e)=>{const it=Array.from(e.clipboardData?.items||[]).filter(i=>i.kind==="file"&&i.type.startsWith("image/")).map(i=>i.getAsFile());if(it.length){e.preventDefault();edAdd(it);}};document.addEventListener("paste",h);return()=>document.removeEventListener("paste",h);},[!!ed]);
  const edSave=async()=>{
    if(!ed||edBusy)return;
    if(!ed.text.trim()&&ed.images.length===0){setEdErr("أكتب ملاحظة أو أضف صورة");return;}
    if(typeof ed.id!=="string"||ed.id.length<20){setEdErr("الفولو أب لسه بيتحفظ، حدّث الصفحة وجرب تاني");return;}
    setEdBusy(true);
    const imgs=ed.images.map(i=>(i.data&&String(i.data).startsWith("data:image/"))?i.data:i.name);
    try{const r=await window.__SB.from("follow_ups").update({text:ed.text.trim(),images:imgs}).eq("id",ed.id).select("id");
      if(r.error||!r.data||!r.data.length){setEdErr("تعذر حفظ التعديل (قد لا تملك صلاحية تعديله)");setEdBusy(false);return;}
    }catch(e){setEdErr("تعذر حفظ التعديل");setEdBusy(false);return;}
    setFollowups(p=>p.map(f=>f.id===ed.id?{...f,text:ed.text.trim(),images:ed.images}:f));setEd(null);setEdErr("");setEdBusy(false);wmRebuildWeek(ed.date||todayStr());
  };
  useEffect(()=>{if(!addOpen)return;const h=(e)=>{const it=Array.from(e.clipboardData?.items||[]).filter(i=>i.kind==="file"&&i.type.startsWith("image/")).map(i=>i.getAsFile());if(it.length){e.preventDefault();addImgFiles(it);}};document.addEventListener("paste",h);return()=>document.removeEventListener("paste",h);},[addOpen]);
  const submit=()=>{
    if(!text.trim()&&images.length===0){setErr("أكتب ملاحظة أو أضف صورة");return;}
    const nf={id:Date.now(),clientId:client.id,userId:currentUser.id,date:addDate,text:text.trim(),images,createdAt:new Date().toISOString()};
    setFollowups(p=>[...p,nf]);
    const poster=users.find(u=>u.id===currentUser.id);
    addNotif({type:"followup",title:"فولو أب جديد",body:`${poster?.name} أضاف فولو أب لـ ${client.name}${images.length>0?" مع صور":""}`,userId:am?.id||1});
    if(images.length>0)addNotif({type:"image",title:"📸 صورة جديدة",body:`${poster?.name} أضاف صورة — ${client.name}`,userId:1});
    setText("");setImages([]);setErr("");setAddOpen(false);setAddDate(todayStr());
    wmRebuildWeek(nf.date);
  };
  return(
    <div>
      <div style={{padding:"24px 32px 0"}}>
        <button onClick={onBack} style={{display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.06)",border:`1px solid ${C.border}`,borderRadius:10,padding:"7px 14px",color:C.text,cursor:"pointer",fontFamily:"Cairo",fontSize:13,fontWeight:700,marginBottom:14}}>← المتابعات</button>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:22}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:48,height:48,borderRadius:12,background:`${C.teal}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>📌</div>
            <div><h1 style={{color:C.text,fontSize:19,fontWeight:800,margin:0}}>متابعات — {client.name}</h1><div style={{display:"flex",gap:8,marginTop:5}}>{mb&&<Bdg label={mb.name} color={RC.media_buyer}/>}{sm&&<Bdg label={sm.name} color={RC.social_media}/>}</div></div>
          </div>
          <Btn onClick={()=>setAddOpen(true)}>+ إضافة فولو أب</Btn>
        </div>
      </div>
      <Mdl open={addOpen} onClose={()=>{setAddOpen(false);setText("");setImages([]);setErr("");setAddDate(todayStr())}} title={`📌 فولو أب — ${client.name}`} width={500}>
        <div style={{marginBottom:12,padding:"8px 12px",background:"rgba(255,255,255,0.03)",borderRadius:10,display:"flex",alignItems:"center",gap:8}}><Av text={currentUser.avatar} img={currentUser.avatarUrl} color={RC[currentUser.role]} size={28}/><div><div style={{color:C.text,fontSize:12,fontWeight:600}}>{currentUser.name}</div><div style={{color:C.textM,fontSize:10}}>{addDate}</div></div></div>
        <div style={{marginBottom:14}}><label style={{display:"block",fontSize:12,fontWeight:600,color:C.textS,marginBottom:6}}>تاريخ المتابعة</label><input type="date" value={addDate} min={wmFuOldestOpen()} max={todayStr()} onChange={e=>setAddDate(e.target.value)} style={{width:"100%",padding:"10px 12px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,outline:"none",fontFamily:"Cairo",boxSizing:"border-box"}}/><div style={{color:C.textM,fontSize:10,marginTop:5}}>ينفع تسجّل متابعة ليوم فات في الأسبوع اللي لسه مفتوح</div></div>
        <div style={{marginBottom:14}}><label style={{display:"block",fontSize:12,fontWeight:600,color:C.textS,marginBottom:6}}>الملاحظة</label><textarea value={text} onChange={e=>setText(e.target.value)} placeholder="اكتب تحديث اليوم..." style={{width:"100%",padding:"12px 14px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,outline:"none",fontFamily:"Cairo",boxSizing:"border-box",resize:"vertical",minHeight:90,direction:"rtl"}}/></div>
        <div style={{marginBottom:14}}><label style={{display:"block",fontSize:12,fontWeight:600,color:C.textS,marginBottom:6}}>صور (اختياري)</label>
          <div onClick={()=>fileRef.current?.click()} style={{border:`2px dashed ${C.border}`,borderRadius:12,padding:"16px",textAlign:"center",cursor:"pointer"}}><div style={{fontSize:20,marginBottom:4}}>📎</div><div style={{color:C.textS,fontSize:12}}>اضغط لإضافة صور أو الصق صورة (Ctrl+V)</div></div>
          <input ref={fileRef} type="file" accept="image/*" multiple onChange={handleImgs} style={{display:"none"}}/>
          {images.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:10}}>{images.map((img,i)=><div key={i} style={{position:"relative"}}><img src={img.data} style={{width:70,height:70,objectFit:"cover",borderRadius:8,border:`1px solid ${C.border}`}} alt=""/><button onClick={()=>setImages(p=>p.filter((_,j)=>j!==i))} style={{position:"absolute",top:-5,right:-5,background:C.red,border:"none",borderRadius:"50%",width:16,height:16,color:"white",fontSize:9,cursor:"pointer"}}>✕</button></div>)}</div>}
        </div>
        {err&&<div style={{background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:10,padding:"10px 14px",marginBottom:14,color:"#FCA5A5",fontSize:12}}>⚠️ {err}</div>}
        <div style={{display:"flex",gap:10}}><Btn onClick={submit} style={{flex:1,padding:13}}>✓ حفظ</Btn><button onClick={()=>{setAddOpen(false);setText("");setImages([]);setErr("");setAddDate(todayStr())}} style={{padding:"12px 20px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:12,color:C.textS,fontSize:14,fontFamily:"Cairo",cursor:"pointer"}}>إلغاء</button></div>
      </Mdl>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div className="wm-split-200" style={{display:"grid",gridTemplateColumns:"200px 1fr",gap:20}}>
          <div>
            <div style={{color:C.textS,fontSize:11,fontWeight:600,marginBottom:8,textTransform:"uppercase",letterSpacing:".05em"}}>تقويم الشهر</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2}}>
              {["ح","ن","ث","ر","خ","ج","س"].map(d=><div key={d} style={{textAlign:"center",color:C.textM,fontSize:9,padding:"3px 0"}}>{d}</div>)}
              {Array(new Date(year,month,1).getDay()).fill(null).map((_,i)=><div key={"e"+i}/>)}
              {days.map(({day,date,fus})=>{const isT=date===todayStr();const has=fus.length>0;const past=new Date(date)<new Date()&&!isT;
                return(<div key={day} style={{aspectRatio:"1",borderRadius:5,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:600,background:isT?C.pink:has?`${C.green}22`:"rgba(255,255,255,0.03)",color:isT?"white":has?C.green:past&&!has?C.red:C.textM,border:`1px solid ${isT?C.pink:has?`${C.green}44`:past&&!has?`${C.red}22`:"transparent"}`}}>{day}</div>);
              })}
            </div>
            <div style={{marginTop:10,display:"flex",flexDirection:"column",gap:3}}>{[[C.green,"تم"],[C.red,"لم يتم"],[C.pink,"اليوم"]].map(([c,l])=><div key={l} style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:8,height:8,borderRadius:2,background:c}}/><span style={{color:C.textM,fontSize:10}}>{l}</span></div>)}</div>
          </div>
          <div>
            <div style={{color:C.textS,fontSize:11,fontWeight:600,marginBottom:10,textTransform:"uppercase",letterSpacing:".05em"}}>سجل الفولو أب ({clientFUs.length})</div>
            {clientFUs.length===0&&<Card s={{textAlign:"center",padding:"40px"}}><div style={{fontSize:28,marginBottom:8}}>📝</div><div style={{color:C.textS,fontSize:13}}>لا يوجد فولو أب بعد</div></Card>}
            {clientFUs.map(fu=>{const poster=users.find(u=>u.id===fu.userId);return(
              <Card key={fu.id} s={{marginBottom:10}}>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}><Av text={poster?.avatar||"؟"} img={poster?.avatarUrl} color={RC[poster?.role]||C.purple} size={30}/><div style={{flex:1}}><div style={{color:C.text,fontSize:12,fontWeight:600}}>{poster?.name}</div><div style={{color:C.textM,fontSize:10}}>{fmtDate(fu.date)}</div></div><Bdg label={RL[poster?.role]||"فريق"} color={RC[poster?.role]||C.purple}/></div>
                {!(ed&&ed.id===fu.id)&&fu.text&&<div style={{color:C.textS,fontSize:12,lineHeight:1.6,marginBottom:fu.images?.length>0?10:0}}>{fu.text}</div>}
                {!(ed&&ed.id===fu.id)&&fu.images?.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:6}}>{fu.images.filter(i=>i&&i.data).map((img,i)=><img key={i} src={img.data} style={{width:80,height:80,objectFit:"cover",borderRadius:8,border:`1px solid ${C.border}`,cursor:"pointer"}} onClick={()=>window.open(img.data,"_blank")} alt=""/>)}</div>}
                {ed&&ed.id===fu.id?(<div style={{marginTop:6}}>
                  <textarea value={ed.text} onChange={e=>setEd(p=>({...p,text:e.target.value}))} style={{width:"100%",minHeight:80,padding:"10px 12px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,outline:"none",fontFamily:"Cairo",resize:"vertical",boxSizing:"border-box"}}/>
                  <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:8,alignItems:"center"}}>
                    {ed.images.filter(i=>i&&i.data).map((img,i)=>(<div key={i} style={{position:"relative"}}><img src={img.data} style={{width:70,height:70,objectFit:"cover",borderRadius:8,border:`1px solid ${C.border}`}} alt=""/><button onClick={()=>setEd(p=>({...p,images:p.images.filter(x=>x!==img)}))} style={{position:"absolute",top:-5,right:-5,background:C.red,border:"none",borderRadius:"50%",width:18,height:18,color:"white",cursor:"pointer",fontSize:11,lineHeight:"18px",padding:0}}>×</button></div>))}
                    <button onClick={()=>edFileRef.current?.click()} style={{padding:"8px 12px",background:"rgba(255,255,255,0.05)",border:`1px dashed ${C.border}`,borderRadius:10,color:C.textS,fontSize:12,fontFamily:"Cairo",cursor:"pointer"}}>📎 إضافة صورة</button>
                    <input ref={edFileRef} type="file" accept="image/*" multiple onChange={e=>{edAdd(Array.from(e.target.files));e.target.value="";}} style={{display:"none"}}/>
                  </div>
                  {edErr&&<div style={{color:"#FCA5A5",fontSize:12,marginTop:8}}>⚠️ {edErr}</div>}
                  <div style={{display:"flex",gap:8,marginTop:10}}><Btn onClick={edSave} style={{padding:"8px 18px"}}>{edBusy?"...":"✓ حفظ التعديل"}</Btn><button onClick={()=>{setEd(null);setEdErr("");}} style={{padding:"8px 16px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:10,color:C.textS,fontSize:12,fontFamily:"Cairo",cursor:"pointer"}}>إلغاء</button></div>
                </div>):(canEdit(fu)&&(wmFuOpen(fu.date)?<div style={{marginTop:8}}><button onClick={()=>{setEd({id:fu.id,date:fu.date,text:fu.text||"",images:(fu.images||[]).slice()});setEdErr("");}} style={{padding:"4px 12px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:8,color:C.textS,fontSize:11,fontFamily:"Cairo",cursor:"pointer"}}>✏️ تعديل</button></div>:<div style={{marginTop:8,color:C.textM,fontSize:11}}>🔒 أسبوع مقفول — التعديل متاح لحد نهاية يوم بناء التقرير</div>))}
              </Card>);
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══ CREATIVE ═════════════════════════════════════════════════════════════════
const FORUMS=["From-Scratch","Template","Edit","Re-use"];
const CSTATUS={pending:"لسه ماتبدأش",in_progress:"جاري",review:"مراجعة",done:"تم",late:"متأخر"};
const CSTATUS_C={pending:C.textS,in_progress:C.blue,review:C.orange,done:C.green,late:C.red};
const dlDate=(taskDate)=>{if(!taskDate)return "";const d=wmIsSerial(taskDate)?wmSerialDate(taskDate):new Date(taskDate);if(isNaN(d))return "";d.setUTCDate(d.getUTCDate()+4);return d.toISOString().split("T")[0];};

function AddCreativeModal({open,onClose,onAdd,onSave,edit,clients,users}){
  const designers=users.filter(u=>u.role==="designer");
  const E={agency:"",department:"",strategyLink:"",clientId:"",clientName:"",websiteLink:"",taskDate:todayStr(),notes:"",deadLine:"",designerId:"",designerName:"",forum:"From-Scratch",noOfSizes:"",size:"",status:"pending",uploadFolder:"",uploadDate:"",done:false,directorApproved:false,timeNote:""};
  const [f,setF]=useState(edit||E);const [err,setErr]=useState("");
  useEffect(()=>{setF(edit?{...E,...edit}:E)},[edit,open]);
  const s=(k,v)=>setF(p=>{const n={...p,[k]:v};if(k==="taskDate"&&!edit)n.deadLine=dlDate(v);return n;});
  const sub=()=>{
    if(!f.agency.trim()||!f.taskDate){setErr("أكمل الحقول المطلوبة (الأجنسي + تاريخ التاسك)");return;}
    const payload={...f,deadLine:f.deadLine||dlDate(f.taskDate),clientId:f.clientId||null,designerId:f.designerId||null};
    if(edit)onSave({...payload,id:edit.id});else onAdd({...payload,id:Date.now()});
    setErr("");onClose();
  };
  return(
    <Mdl open={open} onClose={onClose} title={edit?"✏️ تعديل تاسك كريتيف":"🎨 إضافة تاسك كريتيف"} width={620}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>
        <Inp label="الأجنسي / Agency" value={f.agency} onChange={v=>s("agency",v)} req mb={0} placeholder="Ataa"/>
        <Inp label="الديبارتمنت" value={f.department} onChange={v=>s("department",v)} mb={0} placeholder="Social"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Sel label="العميل" value={f.clientId} onChange={v=>{s("clientId",v);const c=clients.find(x=>x.id===v);if(c)s("clientName",c.name);}} opts={clients.map(c=>({v:c.id,l:c.name}))} ph="اختياري" mb={0}/>
        <Inp label="اسم العميل (لو مش موجود بالنظام)" value={f.clientName} onChange={v=>s("clientName",v)} mb={0}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Inp label="Strategy Link" value={f.strategyLink} onChange={v=>s("strategyLink",v)} mb={0} placeholder="https://..."/>
        <Inp label="Website Link" value={f.websiteLink} onChange={v=>s("websiteLink",v)} mb={0} placeholder="https://..."/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Inp label="تاريخ التاسك" value={f.taskDate} onChange={v=>s("taskDate",v)} type="date" req mb={0}/>
        <div>
          <Inp label="الديدلاين (تلقائي: +4 أيام)" value={f.deadLine} onChange={v=>s("deadLine",v)} type="date" mb={0}/>
        </div>
      </div>
      <div style={{marginTop:12}}>
        <label style={{display:"block",fontSize:12,fontWeight:600,color:C.textS,marginBottom:6}}>Notes / Data</label>
        <textarea value={f.notes} onChange={e=>s("notes",e.target.value)} style={{width:"100%",padding:"10px 14px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,outline:"none",fontFamily:"Cairo",boxSizing:"border-box",resize:"vertical",minHeight:60,direction:"rtl"}}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Sel label="المصمم" value={f.designerId} onChange={v=>{s("designerId",v);const d=designers.find(x=>x.id===v);if(d)s("designerName",d.name);}} opts={designers.map(d=>({v:d.id,l:d.name}))} ph="اختر مصمم" mb={0}/>
        <Sel label="Forum" value={f.forum} onChange={v=>s("forum",v)} opts={FORUMS.map(x=>({v:x,l:x}))} mb={0}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Inp label="No of Sizes" value={f.noOfSizes} onChange={v=>s("noOfSizes",v)} mb={0} placeholder="2 Platforms"/>
        <Inp label="Size" value={f.size} onChange={v=>s("size",v)} mb={0} placeholder="Snap+Insta"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Sel label="الحالة" value={f.status} onChange={v=>s("status",v)} opts={Object.entries(CSTATUS).map(([v,l])=>({v,l}))} mb={0}/>
        <Inp label="Upload Folder" value={f.uploadFolder} onChange={v=>s("uploadFolder",v)} mb={0} placeholder="رابط الفولدر"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Inp label="Upload Date" value={f.uploadDate} onChange={v=>s("uploadDate",v)} type="date" mb={0}/>
        <Inp label="Time" value={f.timeNote} onChange={v=>s("timeNote",v)} mb={0} placeholder="Same"/>
      </div>
      <div style={{display:"flex",gap:20,marginTop:16}}>
        <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer"}}><input type="checkbox" checked={f.done} onChange={e=>s("done",e.target.checked)}/><span style={{color:C.textS,fontSize:12}}>Done</span></label>
        <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer"}}><input type="checkbox" checked={f.directorApproved} onChange={e=>s("directorApproved",e.target.checked)}/><span style={{color:C.textS,fontSize:12}}>Director Approved</span></label>
      </div>
      {err&&<div style={{background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:10,padding:"10px 14px",marginTop:14,color:"#FCA5A5",fontSize:12}}>⚠️ {err}</div>}
      <div style={{display:"flex",gap:10,marginTop:16}}>
        <Btn onClick={sub} style={{flex:1,padding:13}}>✓ حفظ</Btn>
        <button onClick={onClose} style={{padding:"12px 20px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:12,color:C.textS,fontSize:14,fontFamily:"Cairo",cursor:"pointer"}}>إلغاء</button>
      </div>
    </Mdl>
  );
}

function CreativeTasks({tasks,setTasks,clients,users,currentUser}){
  const [addOpen,setAddOpen]=useState(false);const [edit,setEdit]=useState(null);
  const [filter,setFilter]=useState("all");const [filterDesigner,setFilterDesigner]=useState("all");
  const designers=users.filter(u=>u.role==="designer");
  const isLate=(t)=>!t.done&&t.deadLine&&wmDeadLate(t.deadLine);
  const filtered=tasks.filter(t=>{
    if(filter==="late"&&!isLate(t))return false;
    if(filter!=="all"&&filter!=="late"&&t.status!==filter)return false;
    if(filterDesigner!=="all"&&t.designerId!==filterDesigner)return false;
    return true;
  });
  const lateCount=tasks.filter(isLate).length;
  return(
    <div>
      <AddCreativeModal open={addOpen||!!edit} onClose={()=>{setAddOpen(false);setEdit(null)}}
        onAdd={t=>setTasks(p=>[...p,t])} onSave={t=>setTasks(p=>p.map(x=>x.id===t.id?{...x,...t}:x))}
        edit={edit} clients={clients} users={users}/>
      <TB title="الكريتيف 🎨" sub={`${tasks.length} تاسك · ${lateCount} متأخر · متزامن مع Google Sheet`}>
        <Btn onClick={()=>setAddOpen(true)}>+ تاسك جديد</Btn>
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:14,marginBottom:22}}>
          <StC label="إجمالي التاسكات" value={tasks.length} icon="🎨" color={C.purple}/>
          <StC label="جاري" value={tasks.filter(t=>t.status==="in_progress").length} icon="🔄" color={C.blue}/>
          <StC label="تم" value={tasks.filter(t=>t.done).length} icon="✅" color={C.green}/>
          <StC label="متأخر (بعد 4 أيام)" value={lateCount} icon="🚨" color={C.red}/>
        </div>
        <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
          {["all","pending","in_progress","review","done","late"].map(s=>(
            <button key={s} onClick={()=>setFilter(s)} style={{padding:"8px 14px",borderRadius:20,fontFamily:"Cairo",fontSize:12,cursor:"pointer",border:"1px solid",background:filter===s?`${C.pink}18`:C.bgCard,color:filter===s?C.pink:C.textS,borderColor:filter===s?`${C.pink}44`:C.border}}>
              {s==="all"?"الكل":s==="late"?"⚠️ متأخر":CSTATUS[s]}
            </button>
          ))}
          <select value={filterDesigner} onChange={e=>setFilterDesigner(e.target.value)} style={{padding:"8px 14px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:12,fontFamily:"Cairo",outline:"none"}}>
            <option value="all">كل المصممين</option>
            {designers.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
        {filtered.length===0
          ?<Card s={{textAlign:"center",padding:"60px"}}><div style={{fontSize:40,marginBottom:12}}>🎨</div><div style={{color:C.textS,fontSize:14}}>لا توجد تاسكات بهذا الفلتر</div></Card>
          :filtered.map(t=>{
            const client=clients.find(c=>c.id===t.clientId);
            const designer=users.find(u=>u.id===t.designerId);
            const late=isLate(t);
            return(<Card key={t.id} s={{marginBottom:10,padding:"14px 16px"}}>
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:10}}>
                <div style={{flex:1}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6,flexWrap:"wrap"}}>
                    <span style={{color:C.text,fontSize:13,fontWeight:700}}>{t.agency}</span>
                    {t.department&&<Bdg label={t.department} color={C.purple} dot={false}/>}
                    <Bdg label={CSTATUS[t.status]||t.status} color={CSTATUS_C[t.status]||C.textS}/>
                    {late&&<Bdg label="متأخر ⚠️" color={C.red}/>}
                    {t.directorApproved&&<Bdg label="✓ Director" color={C.green} dot={false}/>}
                  </div>
                  <div style={{color:C.textS,fontSize:12,marginBottom:6}}>{client?.name||t.clientName||"—"} · {t.forum} {t.noOfSizes?`· ${t.noOfSizes}`:""} {t.size?`· ${t.size}`:""}</div>
                  <div style={{display:"flex",gap:14,alignItems:"center",flexWrap:"wrap"}}>
                    {designer&&<div style={{display:"flex",alignItems:"center",gap:5}}><Av text={designer.avatar} img={designer.avatarUrl} color={RC.designer} size={20}/><span style={{color:C.textS,fontSize:11}}>{designer.name}</span></div>}
                    <span style={{color:C.textM,fontSize:11}}>🗓 نزل: {fmtDate(t.taskDate)}</span>
                    <span style={{color:late?C.red:C.textM,fontSize:11,fontWeight:late?700:400}}>⏰ ديدلاين: {fmtDate(t.deadLine)}</span>
                    {t.strategyLink&&<a href={t.strategyLink} target="_blank" rel="noreferrer" style={{color:C.blue,fontSize:11}}>Strategy ↗</a>}
                    {t.uploadFolder&&<a href={t.uploadFolder} target="_blank" rel="noreferrer" style={{color:C.green,fontSize:11}}>Upload ↗</a>}
                  </div>
                </div>
                <div style={{display:"flex",gap:6,flexShrink:0}}>
                  {!t.done&&<button onClick={()=>setTasks(p=>p.map(x=>x.id===t.id?{...x,done:true,status:"done"}:x))} style={{padding:"6px 12px",borderRadius:8,background:`${C.green}18`,border:`1px solid ${C.green}33`,color:C.green,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>✓ تم</button>}
                  <button onClick={()=>setEdit(t)} style={{padding:"6px 10px",borderRadius:8,background:`${C.purple}18`,border:`1px solid ${C.purple}33`,color:C.purple,fontSize:11,cursor:"pointer",fontFamily:"Cairo"}}>✏️</button>
                  <DelBtn title="حذف" label="🗑" style={{padding:"6px 10px",borderRadius:8,background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.2)",color:C.red,fontSize:11,cursor:"pointer",fontFamily:"Cairo"}} onConfirm={()=>{setTasks(p=>p.filter(x=>x.id!==t.id));}}/>
                </div>
              </div>
            </Card>);
          })
        }
      </div>
    </div>
  );
}

// ═══ MOTION ═══════════════════════════════════════════════════════════════════
const MAGENCIES=["Wameed","Al-Faisal","Imdad","In House"];
const MDEPTS=["Ads","Social","Creative","SEO","Account"];
const MFORUMS=["video montage","Cartoon 15sec","create Template","Cartoon 30sec","psd-logo Animation","Reasize","Edit","3d","Template","Episode"];
const MSIZES=["Instagram","SnapChat","Twitter","Google","Snap + Insta","Snap + Google","Insta + Google","Insta + Snap + Twitter","Cover Highlight","Hightlight","Cover","Insta + Twitter","snap + tiktok","Insta + Snap + tiktok","Insta - Snap - Google","insta + snap + story","insta + tiktok","tiktok","tiktok + google","banner","Linkedin","Linkedin - X","Insta + Linkedin","meta + snap","LOGO","Branding","wbsite product","Paper"];
const MSTATUS={Rejected:"مرفوض",Hold:"معلّق",Assigned:"متعين",["In Progress"]:"جاري",["In Review"]:"مراجعة",Done:"تم"};
const MSTATUS_C={Rejected:C.red,Hold:C.orange,Assigned:C.textS,["In Progress"]:C.blue,["In Review"]:C.orange,Done:C.green};

function AddMotionModal({open,onClose,onAdd,onSave,edit,clients,users}){
  const E={taskOwner:"",agency:"",department:"",strategyLink:"",clientId:"",clientName:"",websiteLink:"",taskDate:todayStr(),notes:"",deadLine:"",nO:"",member:"",forum:MFORUMS[0],size:MSIZES[0],status:"Assigned",uploadFolder:"",done:false,director:false,time:""};
  const [f,setF]=useState(edit||E);const [err,setErr]=useState("");
  useEffect(()=>{setF(edit?{...E,...edit}:E)},[edit,open]);
  const s=(k,v)=>setF(p=>{const n={...p,[k]:v};if(k==="taskDate"&&!edit)n.deadLine=dlDate(v);return n;});
  const sub=()=>{
    if(!f.taskOwner||!f.agency.trim()||!f.taskDate){setErr("أكمل الحقول المطلوبة (Task Owner + الأجنسي + تاريخ التاسك)");return;}
    const payload={...f,deadLine:f.deadLine||dlDate(f.taskDate),clientId:f.clientId||null};
    if(edit)onSave({...payload,id:edit.id});else onAdd({...payload,id:Date.now()});
    setErr("");onClose();
  };
  return(
    <Mdl open={open} onClose={onClose} title={edit?"✏️ تعديل تاسك موشن":"🎬 إضافة تاسك موشن"} width={620}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>
        <Sel label="Task Owner" value={f.taskOwner} onChange={v=>s("taskOwner",v)} opts={users.map(u=>({v:u.name,l:u.name}))} req mb={0} ph="اختر من المستخدمين"/>
        <Inp label="Member" value={f.member} onChange={v=>s("member",v)} mb={0} placeholder="اسم العضو (اختياري)"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Sel label="الأجنسي / Agency" value={f.agency} onChange={v=>s("agency",v)} opts={MAGENCIES.map(x=>({v:x,l:x}))} req mb={0}/>
        <Sel label="الديبارتمنت" value={f.department} onChange={v=>s("department",v)} opts={MDEPTS.map(x=>({v:x,l:x}))} mb={0}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Sel label="العميل" value={f.clientId} onChange={v=>{s("clientId",v);const c=clients.find(x=>x.id===v);if(c)s("clientName",c.name);}} opts={clients.map(c=>({v:c.id,l:c.name}))} ph="اختياري" mb={0}/>
        <Inp label="اسم العميل (لو مش موجود بالنظام)" value={f.clientName} onChange={v=>s("clientName",v)} mb={0}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Inp label="Strategy Link" value={f.strategyLink} onChange={v=>s("strategyLink",v)} mb={0} placeholder="https://..."/>
        <Inp label="Website Link" value={f.websiteLink} onChange={v=>s("websiteLink",v)} mb={0} placeholder="https://..."/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Inp label="تاريخ التاسك" value={f.taskDate} onChange={v=>s("taskDate",v)} type="date" req mb={0}/>
        <Inp label="الديدلاين (تلقائي: +4 أيام)" value={f.deadLine} onChange={v=>s("deadLine",v)} type="date" mb={0}/>
      </div>
      <div style={{marginTop:12}}>
        <label style={{display:"block",fontSize:12,fontWeight:600,color:C.textS,marginBottom:6}}>Notes / Data</label>
        <textarea value={f.notes} onChange={e=>s("notes",e.target.value)} style={{width:"100%",padding:"10px 14px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,outline:"none",fontFamily:"Cairo",boxSizing:"border-box",resize:"vertical",minHeight:60,direction:"rtl"}}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Sel label="Forum" value={f.forum} onChange={v=>s("forum",v)} opts={MFORUMS.map(x=>({v:x,l:x}))} mb={0}/>
        <Sel label="Size" value={f.size} onChange={v=>s("size",v)} opts={MSIZES.map(x=>({v:x,l:x}))} mb={0}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Sel label="الحالة" value={f.status} onChange={v=>s("status",v)} opts={Object.entries(MSTATUS).map(([v,l])=>({v,l}))} mb={0}/>
        <Inp label="N.O" value={f.nO} onChange={v=>s("nO",v)} mb={0}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,marginTop:12}}>
        <Inp label="Upload Folder" value={f.uploadFolder} onChange={v=>s("uploadFolder",v)} mb={0} placeholder="رابط الفولدر"/>
        <Inp label="Time" value={f.time} onChange={v=>s("time",v)} mb={0} placeholder="Same"/>
      </div>
      <div style={{display:"flex",gap:20,marginTop:16}}>
        <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer"}}><input type="checkbox" checked={f.done} onChange={e=>s("done",e.target.checked)}/><span style={{color:C.textS,fontSize:12}}>Done</span></label>
        <label style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer"}}><input type="checkbox" checked={f.director} onChange={e=>s("director",e.target.checked)}/><span style={{color:C.textS,fontSize:12}}>Director</span></label>
      </div>
      {err&&<div style={{background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:10,padding:"10px 14px",marginTop:14,color:"#FCA5A5",fontSize:12}}>⚠️ {err}</div>}
      <div style={{display:"flex",gap:10,marginTop:16}}>
        <Btn onClick={sub} style={{flex:1,padding:13}}>✓ حفظ</Btn>
        <button onClick={onClose} style={{padding:"12px 20px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:12,color:C.textS,fontSize:14,fontFamily:"Cairo",cursor:"pointer"}}>إلغاء</button>
      </div>
    </Mdl>
  );
}

function MotionTasks({tasks,setTasks,clients,users,currentUser}){
  const [addOpen,setAddOpen]=useState(false);const [edit,setEdit]=useState(null);
  const [filter,setFilter]=useState("all");const [filterOwner,setFilterOwner]=useState("all");
  const isLate=(t)=>!t.done&&t.deadLine&&wmDeadLate(t.deadLine);
  const filtered=tasks.filter(t=>{
    if(filter==="late"&&!isLate(t))return false;
    if(filter!=="all"&&filter!=="late"&&t.status!==filter)return false;
    if(filterOwner!=="all"&&t.taskOwner!==filterOwner)return false;
    return true;
  });
  const lateCount=tasks.filter(isLate).length;
  return(
    <div>
      <AddMotionModal open={addOpen||!!edit} onClose={()=>{setAddOpen(false);setEdit(null)}}
        onAdd={t=>setTasks(p=>[...p,t])} onSave={t=>setTasks(p=>p.map(x=>x.id===t.id?{...x,...t}:x))}
        edit={edit} clients={clients} users={users}/>
      <TB title="الموشن 🎬" sub={`${tasks.length} تاسك · ${lateCount} متأخر · متزامن مع Google Sheet`}>
        <Btn onClick={()=>setAddOpen(true)}>+ تاسك جديد</Btn>
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:14,marginBottom:22}}>
          <StC label="إجمالي التاسكات" value={tasks.length} icon="🎬" color={C.purple}/>
          <StC label="جاري" value={tasks.filter(t=>t.status==="In Progress").length} icon="🔄" color={C.blue}/>
          <StC label="تم" value={tasks.filter(t=>t.done).length} icon="✅" color={C.green}/>
          <StC label="متأخر (بعد 4 أيام)" value={lateCount} icon="🚨" color={C.red}/>
        </div>
        <div style={{display:"flex",gap:8,marginBottom:16,flexWrap:"wrap"}}>
          {["all","Assigned","In Progress","In Review","Hold","Rejected","Done","late"].map(s=>(
            <button key={s} onClick={()=>setFilter(s)} style={{padding:"8px 14px",borderRadius:20,fontFamily:"Cairo",fontSize:12,cursor:"pointer",border:"1px solid",background:filter===s?`${C.pink}18`:C.bgCard,color:filter===s?C.pink:C.textS,borderColor:filter===s?`${C.pink}44`:C.border}}>
              {s==="all"?"الكل":s==="late"?"⚠️ متأخر":MSTATUS[s]}
            </button>
          ))}
          <select value={filterOwner} onChange={e=>setFilterOwner(e.target.value)} style={{padding:"8px 14px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:12,fontFamily:"Cairo",outline:"none"}}>
            <option value="all">كل الـ Task Owners</option>
            {users.map(u=><option key={u.id} value={u.name}>{u.name}</option>)}
          </select>
        </div>
        {filtered.length===0
          ?<Card s={{textAlign:"center",padding:"60px"}}><div style={{fontSize:40,marginBottom:12}}>🎬</div><div style={{color:C.textS,fontSize:14}}>لا توجد تاسكات بهذا الفلتر</div></Card>
          :filtered.map(t=>{
            const client=clients.find(c=>c.id===t.clientId);
            const late=isLate(t);
            return(<Card key={t.id} s={{marginBottom:10,padding:"14px 16px"}}>
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:10}}>
                <div style={{flex:1}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6,flexWrap:"wrap"}}>
                    <span style={{color:C.text,fontSize:13,fontWeight:700}}>{t.agency}</span>
                    {t.department&&<Bdg label={t.department} color={C.purple} dot={false}/>}
                    <Bdg label={MSTATUS[t.status]||t.status} color={MSTATUS_C[t.status]||C.textS}/>
                    {late&&<Bdg label="متأخر ⚠️" color={C.red}/>}
                    {t.director&&<Bdg label="✓ Director" color={C.green} dot={false}/>}
                  </div>
                  <div style={{color:C.textS,fontSize:12,marginBottom:6}}>{client?.name||t.clientName||"—"} · {t.forum} {t.size?`· ${t.size}`:""}</div>
                  <div style={{display:"flex",gap:14,alignItems:"center",flexWrap:"wrap"}}>
                    {t.taskOwner&&<span style={{color:C.textS,fontSize:11}}>👤 {t.taskOwner}</span>}
                    {t.member&&<span style={{color:C.textM,fontSize:11}}>· {t.member}</span>}
                    <span style={{color:C.textM,fontSize:11}}>🗓 نزل: {fmtDate(t.taskDate)}</span>
                    <span style={{color:late?C.red:C.textM,fontSize:11,fontWeight:late?700:400}}>⏰ ديدلاين: {fmtDate(t.deadLine)}</span>
                    {t.strategyLink&&<a href={t.strategyLink} target="_blank" rel="noreferrer" style={{color:C.blue,fontSize:11}}>Strategy ↗</a>}
                    {t.uploadFolder&&<a href={t.uploadFolder} target="_blank" rel="noreferrer" style={{color:C.green,fontSize:11}}>Upload ↗</a>}
                  </div>
                </div>
                <div style={{display:"flex",gap:6,flexShrink:0}}>
                  {!t.done&&<button onClick={()=>setTasks(p=>p.map(x=>x.id===t.id?{...x,done:true,status:"Done"}:x))} style={{padding:"6px 12px",borderRadius:8,background:`${C.green}18`,border:`1px solid ${C.green}33`,color:C.green,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>✓ تم</button>}
                  <button onClick={()=>setEdit(t)} style={{padding:"6px 10px",borderRadius:8,background:`${C.purple}18`,border:`1px solid ${C.purple}33`,color:C.purple,fontSize:11,cursor:"pointer",fontFamily:"Cairo"}}>✏️</button>
                  <DelBtn title="حذف" label="🗑" style={{padding:"6px 10px",borderRadius:8,background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.2)",color:C.red,fontSize:11,cursor:"pointer",fontFamily:"Cairo"}} onConfirm={()=>{setTasks(p=>p.filter(x=>x.id!==t.id));}}/>
                </div>
              </div>
            </Card>);
          })
        }
      </div>
    </div>
  );
}

// ═══ MEDIA RENEWALS ═══════════════════════════════════════════════════════════
const RSTATUS_OPTS=["مجدد","جدد","هولد","جدد سوشيال","جدد سيو"];
const RSTATUS_C={"مجدد":C.green,"جدد":C.blue,"هولد":C.orange,"جدد سوشيال":C.purple,"جدد سيو":C.teal};
const RPACKAGE_OPTS=["Full","Ads","SEO","Social"];
const RENEWED_SET=new Set(["مجدد","جدد","جدد سوشيال","جدد سيو"]);

function currentMonthTab(){ return new Date().toLocaleString("en-US",{month:"long",year:"numeric"}); }

function AddRenewalRowModal({open,onClose,onAdd,users}){
  const E={projectName:"",endDate:"",meetingDone:false,status:"",mediaBuyer:"",package:"Ads"};
  const [f,setF]=useState(E);const [err,setErr]=useState("");
  useEffect(()=>{ if(open) setF(E); },[open]);
  const s=(k,v)=>setF(p=>({...p,[k]:v}));
  const mbs=users.filter(u=>u.role==="media_buyer");
  const sub=()=>{
    if(!f.projectName.trim()||!f.endDate){setErr("محتاج اسم العميل وتاريخ الانتهاء على الأقل");return;}
    onAdd({...f,id:crypto.randomUUID?crypto.randomUUID():String(Date.now())});
    onClose();
  };
  return(
    <Mdl open={open} onClose={onClose} title="➕ إضافة عميل يدوي لشهر التجديد" width={480}>
      <Inp label="اسم العميل" value={f.projectName} onChange={v=>s("projectName",v)} req/>
      <Inp label="تاريخ الانتهاء" value={f.endDate} onChange={v=>s("endDate",v)} type="date" req/>
      <Sel label="Media Buyer" value={f.mediaBuyer} onChange={v=>s("mediaBuyer",v)} opts={mbs.map(u=>({v:u.name,l:u.name}))}/>
      <Sel label="Package" value={f.package} onChange={v=>s("package",v)} opts={RPACKAGE_OPTS.map(x=>({v:x,l:x}))}/>
      {err&&<div style={{background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:10,padding:"10px 14px",marginTop:6,color:"#FCA5A5",fontSize:12}}>⚠️ {err}</div>}
      <Btn onClick={sub} style={{width:"100%",padding:13,marginTop:10}}>✓ إضافة</Btn>
    </Mdl>
  );
}

function MediaRenewals({tasks,setTasks,tabInfo,onRollover,rollingOver,clients,users,currentUser}){
  const isTeam=currentUser.role==="admin"||currentUser.isHeadOf==="media";
  const [addOpen,setAddOpen]=useState(false);
  const mine=isTeam?tasks:tasks.filter(t=>t.mediaBuyer===currentUser.name);

  const byBuyer=useMemo(()=>{
    const map={};
    tasks.forEach(t=>{
      const key=t.mediaBuyer||"—";
      if(!map[key])map[key]={name:key,clients:0,renewed:0,lost:0};
      map[key].clients++;
      if(RENEWED_SET.has(t.status))map[key].renewed++;
      const c=clients.find(x=>x.id===t.id);
      if(c?.status==="cancelled")map[key].lost++;
    });
    return Object.values(map).map(b=>({...b,remain:b.clients-b.renewed-b.lost,pct:b.clients?Math.round(b.renewed/b.clients*100):0}));
  },[tasks,clients]);

  const upd=(t,patch)=>setTasks(p=>p.map(x=>x.id===t.id?{...x,...patch}:x));
  const days=(t)=>{ const n=parseFloat(t.daysRemaining); return isNaN(n)?null:Math.round(n); };

  return(
    <div>
      <AddRenewalRowModal open={addOpen} onClose={()=>setAddOpen(false)} onAdd={t=>setTasks(p=>[...p,t])} users={users}/>
      <TB title="تجديدات الميديا 🔁" sub={`${tabInfo?.tab||currentMonthTab()} · ${tasks.length} عميل${tabInfo?.exists===false?" · لسه الشهر ده متعملوش":""}`}>
        {isTeam&&<div style={{display:"flex",gap:8}}>
          <Btn onClick={onRollover} style={{padding:"10px 16px"}}>{rollingOver?"...جاري":"🔄 ابدأ/حدّث شهر"}</Btn>
          <button onClick={()=>setAddOpen(true)} style={{padding:"10px 16px",borderRadius:10,background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,color:C.textS,fontSize:13,fontFamily:"Cairo",cursor:"pointer"}}>+ إضافة يدوي</button>
        </div>}
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        {tabInfo?.exists===false&&(
          <Card s={{textAlign:"center",padding:"40px",marginBottom:20}}>
            <div style={{fontSize:34,marginBottom:10}}>📅</div>
            <div style={{color:C.textS,fontSize:14,marginBottom:6}}>شهر {tabInfo.tab} لسه معملوش تاب في الشيت</div>
            {isTeam
              ?<div style={{color:C.textM,fontSize:12}}>اضغط "🔄 ابدأ/حدّث شهر" فوق عشان تجيب عملاء الشهر ده تلقائي</div>
              :<div style={{color:C.textM,fontSize:12}}>كلم المدير يشغّل الشهر الجديد</div>}
          </Card>
        )}

        {isTeam&&byBuyer.length>0&&(
          <Card s={{marginBottom:20,padding:0,overflow:"hidden"}}>
            <table style={{width:"100%",borderCollapse:"collapse",fontSize:12}}>
              <thead><tr style={{background:"rgba(255,255,255,0.03)"}}>
                {["Media Buyer","العملاء","تجديد","متبقي","فقد","النسبة"].map(h=><th key={h} style={{padding:"10px 14px",textAlign:"center",color:C.textS,fontWeight:700}}>{h}</th>)}
              </tr></thead>
              <tbody>
                {byBuyer.map(b=>(
                  <tr key={b.name} style={{borderTop:`1px solid ${C.border}`}}>
                    <td style={{padding:"10px 14px",color:C.text,fontWeight:600}}>{b.name}</td>
                    <td style={{padding:"10px 14px",textAlign:"center",color:C.textS}}>{b.clients}</td>
                    <td style={{padding:"10px 14px",textAlign:"center",color:C.green}}>{b.renewed}</td>
                    <td style={{padding:"10px 14px",textAlign:"center",color:C.orange}}>{b.remain}</td>
                    <td style={{padding:"10px 14px",textAlign:"center",color:C.red}}>{b.lost}</td>
                    <td style={{padding:"10px 14px",textAlign:"center",color:C.text,fontWeight:700}}>{b.pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {mine.length===0
          ?<Card s={{textAlign:"center",padding:"50px"}}><div style={{fontSize:36,marginBottom:10}}>🔁</div><div style={{color:C.textS,fontSize:13}}>مفيش عملاء للتجديد {isTeam?"":"عندك"} الشهر ده</div></Card>
          :mine.slice().sort((a,b)=>(days(a)??999)-(days(b)??999)).map(t=>{
            const d=days(t);
            const urgent=d!==null&&d<=3;const rLate=d!==null&&d<0&&t.endDate&&wmWorkdays(wmYMD(t.endDate)||WM_LATE_CUT)>0;
            return(
              <Card key={t.id} s={{marginBottom:10,padding:"12px 16px"}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
                  <div style={{minWidth:160}}>
                    <div style={{color:C.text,fontSize:13,fontWeight:700}}>{t.projectName}</div>
                    <div style={{color:rLate?C.red:urgent?C.orange:C.textM,fontSize:11,fontWeight:rLate?700:400}}>
                      {d===null?"—":d<0?(rLate?`متأخر ${wmWorkdays(wmYMD(t.endDate))} يوم`:"—"):`باقي ${d} يوم`} · {fmtDate(t.endDate)}
                    </div>
                  </div>
                  <label style={{display:"flex",alignItems:"center",gap:6,cursor:"pointer"}}>
                    <input type="checkbox" checked={t.meetingDone} onChange={e=>upd(t,{meetingDone:e.target.checked})}/>
                    <span style={{color:C.textS,fontSize:11}}>Meeting</span>
                  </label>
                  <select value={t.status} onChange={e=>upd(t,{status:e.target.value})} style={{padding:"7px 10px",borderRadius:8,background:C.bgCard,border:`1px solid ${RSTATUS_C[t.status]||C.border}`,color:RSTATUS_C[t.status]||C.textS,fontSize:11,fontFamily:"Cairo",outline:"none"}}>
                    <option value="">— الحالة —</option>
                    {RSTATUS_OPTS.map(s=><option key={s} value={s}>{s}</option>)}
                  </select>
                  <select value={t.package} onChange={e=>upd(t,{package:e.target.value})} style={{padding:"7px 10px",borderRadius:8,background:C.bgCard,border:`1px solid ${C.border}`,color:C.textS,fontSize:11,fontFamily:"Cairo",outline:"none"}}>
                    {RPACKAGE_OPTS.map(s=><option key={s} value={s}>{s}</option>)}
                  </select>
                  {isTeam
                    ?<select value={t.mediaBuyer} onChange={e=>upd(t,{mediaBuyer:e.target.value})} style={{padding:"7px 10px",borderRadius:8,background:C.bgCard,border:`1px solid ${C.border}`,color:C.textS,fontSize:11,fontFamily:"Cairo",outline:"none"}}>
                      <option value="">— Media Buyer —</option>
                      {users.filter(u=>u.role==="media_buyer").map(u=><option key={u.id} value={u.name}>{u.name}</option>)}
                    </select>
                    :<span style={{color:C.textM,fontSize:11}}>👤 {t.mediaBuyer}</span>}
                  <DelBtn title="حذف" label="🗑" style={{padding:"6px 10px",borderRadius:8,background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.2)",color:C.red,fontSize:11,cursor:"pointer",fontFamily:"Cairo"}} onConfirm={()=>{setTasks(p=>p.filter(x=>x.id!==t.id));}}/>
                </div>
              </Card>
            );
          })
        }
      </div>
    </div>
  );
}

// ═══ MEDIA RENEWALS CRM (month tabs, system is master) ════════════════════════
const MR_API="https://jokdohhukkbrergfauwc.supabase.co/functions/v1/media-renewals-crm";
const MR_STATUSES=[{k:"مجدد",c:"#34D399"},{k:"جدد",c:"#60A5FA"},{k:"فقد",c:"#F87171"},{k:"هولد",c:"#F59E0B"},{k:"",l:"بدون حالة",c:"#94A3B8"}];
let MR_AS="";
const mrCall=async(body0)=>{const body=MR_AS?{...body0,as_name:MR_AS}:body0;const r=await wmAuthFetch(MR_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.detail||j.error||("http "+r.status));return j;};
const mrMonthLabel=m=>{const [y,mm]=m.split("-");return `${parseInt(mm)}/${y}`;};
const mrDays=(r)=>{if(!r.end_date)return null;const e=new Date(r.end_date+"T00:00:00");const t=new Date();t.setHours(0,0,0,0);return Math.round((e-t)/86400000);};
const mrParseDate=s=>{s=(s||"").trim();let m=s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(m)return `${m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`;m=s.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);if(m)return `${m[1]}-${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`;m=s.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(m)return s;return null;};
const mrParseCSV=t=>{const rows=[];let row=[],f="",q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++;}else q=false;}else f+=c;}else if(c==='"')q=true;else if(c===","){row.push(f);f="";}else if(c==="\n"||c==="\r"){if(c==="\r"&&t[i+1]==="\n")i++;row.push(f);rows.push(row);row=[];f="";}else f+=c;}if(f!==""||row.length){row.push(f);rows.push(row);}return rows;};

function MediaRenewalsCRM({users,currentUser}){
  const [months,setMonths]=useState([]);
  const [month,setMonth]=useState(null);
  const [rows,setRows]=useState([]);
  const [admin,setAdmin]=useState(false);
  const [loading,setLoading]=useState(true);
  const [err,setErr]=useState("");
  const [buyerF,setBuyerF]=useState("");
  const [q,setQ]=useState("");
  const [addM,setAddM]=useState(null);
  const [toast,setToast]=useState("");
  const [asUser,setAsUser]=useState("");
  const [allBuyers,setAllBuyers]=useState([]);
  const fileRef=useRef(null);
  const flash=t=>{setToast(t);setTimeout(()=>setToast(""),2500);};
  const load=async(m)=>{
    setLoading(true);setErr("");
    try{
      const j=await mrCall({action:"list",month:m||month||undefined});
      let ms=j.months||[];let cur=m||month;
      if(!cur||!ms.includes(cur)){cur=ms.length?ms[ms.length-1]:null;if(cur&&cur!==(m||month)){const j2=await mrCall({action:"list",month:cur});setMonths(ms);setMonth(cur);setRows(j2.rows||[]);setAdmin(j2.admin);setLoading(false);return;}}
      setMonths(ms);setMonth(cur);setRows(j.rows||[]);setAdmin(j.admin);
    }catch(e){setErr(String(e.message||e));}
    setLoading(false);
  };
  useEffect(()=>{MR_AS="";load();return()=>{MR_AS="";};},[]);

  const save=async(r,patch)=>{
    const next={...r,...patch};
    setRows(p=>p.map(x=>x.id===r.id?next:x));
    try{await mrCall({action:"upsert",row:next});}catch(e){flash("❌ فشل الحفظ: "+(e.message||e));load();}
  };
  const addRow=async()=>{
    const name=window.prompt("اسم العميل / المشروع");if(!name||!name.trim())return;
    try{const j=await mrCall({action:"upsert",row:{month,project_name:name.trim()}});setRows(p=>[...p,j.row]);flash("✅ اتضاف");}catch(e){flash("❌ "+(e.message||e));}
  };
  const del=async(r)=>{if(!window.confirm(`حذف "${r.project_name}"؟`))return;try{await mrCall({action:"delete",id:r.id});setRows(p=>p.filter(x=>x.id!==r.id));}catch(e){flash("❌ "+(e.message||e));}};
  const submitMonth=async()=>{
    if(!/^\d{4}-\d{2}$/.test(addM.month||""))return flash("اختار الشهر");
    try{const j=await mrCall({action:"add_month",month:addM.month,copy_from:addM.copy&&month?month:undefined});setAddM(null);await load(addM.month);flash(j.copied?`✅ شهر جديد + ${j.copied} عميل منقولين`:"✅ شهر جديد");}catch(e){flash("❌ "+(e.message||e));}
  };

  useEffect(()=>{if(admin&&!asUser){const m={};rows.forEach(r=>{const n=(r.media_buyer||"").trim();if(n)m[n]=(m[n]||0)+1;});setAllBuyers(Object.entries(m).map(([name,n])=>({name,n})).sort((a,b)=>b.n-a.n));}},[rows,admin,asUser]);
  const buyerNames=useMemo(()=>{const s=new Set(rows.map(r=>(r.media_buyer||"").trim()).filter(Boolean));(users||[]).filter(u=>u.role==="media_buyer").forEach(u=>s.add(u.name));return [...s];},[rows,users]);
  const stats=useMemo(()=>{
    const total=rows.length;const meet=rows.filter(r=>r.meeting_done).length;const by={};MR_STATUSES.forEach(s=>by[s.k]=0);rows.forEach(r=>{const k=by[r.status]===undefined?"":r.status;by[k]++;});
    const bm={};rows.forEach(r=>{const n=(r.media_buyer||"").trim()||"بدون ميديا";if(!bm[n])bm[n]={name:n,clients:0,meet:0,by:{}};bm[n].clients++;if(r.meeting_done)bm[n].meet++;const k=MR_STATUSES.some(s=>s.k===r.status)?r.status:"";bm[n].by[k]=(bm[n].by[k]||0)+1;});
    const buyers=Object.values(bm).sort((a,b)=>b.clients-a.clients);
    return {total,by,buyers,meet};
  },[rows]);
  const shown=rows.filter(r=>(!buyerF||((r.media_buyer||"").trim()||"بدون ميديا")===buyerF)&&(!q||(r.project_name||"").toLowerCase().includes(q.toLowerCase())));
  const pct=(n,t)=>t?Math.round(n/t*100):0;
  const renewPct=(by,t)=>pct((by["مجدد"]||0)+(by["جدد"]||0),t);

  const header=["#","Project Name","End Date","باقي كام يوم","Meeting Done","Status","Upsell","Notes","SEO","Media Buyer","Package"];
  const exportRows=()=>rows.map((r,i)=>[i+1,r.project_name,r.end_date?`${parseInt(r.end_date.slice(8))}/${parseInt(r.end_date.slice(5,7))}/${r.end_date.slice(0,4)}`:(r.end_raw||""),(()=>{const d=mrDays(r);return d===null?"":-d;})(),r.meeting_done?"TRUE":"FALSE",r.status||"",r.upsell?"TRUE":"FALSE",r.notes||"",r.seo||"",r.media_buyer||"",r.package||""]);
  const exportCSV=()=>{
    const esc=v=>{v=String(v??"");return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};
    const csv="\uFEFF"+[header,...exportRows()].map(r=>r.map(esc).join(",")).join("\r\n");
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download=`media-renewals-${month}.csv`;a.click();flash("⬇️ اتصدّر — افتحه في Google Sheets (File ▸ Import)");
  };
  const copyTSV=async()=>{const tsv=[header,...exportRows()].map(r=>r.map(v=>String(v??"").replace(/[\t\n]/g," ")).join("\t")).join("\n");try{await navigator.clipboard.writeText(tsv);flash("📋 اتنسخ — الصقه في الشيت (Ctrl+V)");}catch(e){flash("❌ المتصفح منع النسخ");}};
  const importCSV=async(file)=>{
    if(!file)return;
    const t=await file.text();const all=mrParseCSV(t.replace(/^\uFEFF/,""));
    const hi=all.findIndex(r=>r.some(c=>/project name/i.test(c)));
    if(hi<0)return flash("❌ مش لاقي عمود Project Name");
    const h=all[hi].map(c=>c.trim().toLowerCase());const ix=n=>h.findIndex(c=>c===n.toLowerCase());
    const col={p:ix("project name"),e:ix("end date"),m:ix("meeting done"),s:ix("status"),u:ix("upsell"),n:ix("notes"),seo:ix("seo"),mb:ix("media buyer"),pk:ix("package")};
    const data=all.slice(hi+1).filter(r=>(r[col.p]||"").trim()).map(r=>({project_name:r[col.p].trim(),end_raw:col.e>=0?(r[col.e]||"").trim():"",end_date:col.e>=0?mrParseDate(r[col.e]):null,meeting_done:col.m>=0&&/true/i.test(r[col.m]),status:col.s>=0?(r[col.s]||"").trim():"",upsell:col.u>=0&&/true/i.test(r[col.u]),notes:col.n>=0?(r[col.n]||"").trim():"",seo:col.seo>=0?(r[col.seo]||"").trim():"",media_buyer:col.mb>=0?(r[col.mb]||"").trim():"",package:col.pk>=0?(r[col.pk]||"").trim():""}));
    if(!data.length)return flash("❌ الملف فاضي");
    const replace=rows.length>0&&window.confirm(`الشهر ${mrMonthLabel(month)} فيه ${rows.length} عميل.\nOK = استبدالهم بـ ${data.length} من الملف\nCancel = إضافة الـ ${data.length} على الموجودين`);
    try{const j=await mrCall({action:"import",month,rows:data,replace});flash(`✅ اتستورد ${j.imported} عميل`);await load(month);}catch(e){flash("❌ "+(e.message||e));}
  };

  const cell={padding:"8px 10px",borderTop:`1px solid ${C.border}`,fontSize:12,color:C.text,verticalAlign:"middle"};
  const inp={background:"transparent",border:`1px solid transparent`,borderRadius:6,color:C.text,fontFamily:"Cairo",fontSize:12,padding:"5px 6px",outline:"none",width:"100%"};
  const sc=k=>(MR_STATUSES.find(s=>s.k===k)||MR_STATUSES[4]).c;
  const BuyerSel=({r})=>admin?(<select value={r.media_buyer||""} onChange={e=>save(r,{media_buyer:e.target.value})} style={{...inp,border:`1px solid ${C.border}`,background:C.bgCard}}>
      <option value="">—</option>{buyerNames.map(n=><option key={n} value={n}>{n}</option>)}{r.media_buyer&&!buyerNames.includes(r.media_buyer)&&<option value={r.media_buyer}>{r.media_buyer}</option>}</select>):<span>{r.media_buyer}</span>;

  return(
    <div>
      <TB title="تجديدات الميديا 🔁" sub={month?`شهر ${mrMonthLabel(month)} · ${stats.total} عميل`:"لسه مفيش شهور"}>
        {currentUser.role==="admin"&&<select value={asUser} onChange={e=>{MR_AS=e.target.value;setAsUser(e.target.value);setBuyerF("");load();}} style={{padding:"10px 12px",borderRadius:10,background:C.bgCard,border:`1px solid ${C.border}`,color:C.textS,fontFamily:"Cairo",fontSize:13}}><option value="">👁 عرض كـ: أنا (المدير)</option>{allBuyers.map(n=><option key={n.name} value={n.name}>{n.name} ({n.n})</option>)}</select>}
        {admin&&<><Btn onClick={()=>setAddM({month:new Date().toISOString().slice(0,7),copy:true})} style={{padding:"10px 16px"}}>+ إضافة شهر</Btn>
        <button onClick={addRow} disabled={!month} style={{padding:"10px 16px",borderRadius:10,background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,color:C.textS,fontSize:13,fontFamily:"Cairo",cursor:"pointer"}}>+ عميل</button></>}
        <button onClick={exportCSV} disabled={!rows.length} style={{padding:"10px 14px",borderRadius:10,background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,color:C.textS,fontSize:13,fontFamily:"Cairo",cursor:"pointer"}}>⬇️ تصدير للشيت</button>
        <button onClick={copyTSV} disabled={!rows.length} style={{padding:"10px 14px",borderRadius:10,background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,color:C.textS,fontSize:13,fontFamily:"Cairo",cursor:"pointer"}}>📋 نسخ</button>
        {admin&&<><button onClick={()=>fileRef.current&&fileRef.current.click()} disabled={!month} style={{padding:"10px 14px",borderRadius:10,background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,color:C.textS,fontSize:13,fontFamily:"Cairo",cursor:"pointer"}}>⬆️ استيراد من الشيت</button>
        <input ref={fileRef} type="file" accept=".csv,text/csv" style={{display:"none"}} onChange={e=>{importCSV(e.target.files[0]);e.target.value="";}}/></>}
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        {toast&&<div style={{position:"fixed",top:20,left:"50%",transform:"translateX(-50%)",background:C.bgModal,border:`1px solid ${C.borderH}`,color:C.text,padding:"10px 18px",borderRadius:12,zIndex:9999,fontSize:13}}>{toast}</div>}
        {err&&<Card s={{marginBottom:16,color:C.red,fontSize:13}}>تعذر تحميل البيانات: {err} <button onClick={()=>load()} style={{marginRight:10,color:C.text,background:"transparent",border:`1px solid ${C.border}`,borderRadius:8,padding:"4px 10px",cursor:"pointer",fontFamily:"Cairo"}}>إعادة</button></Card>}
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:18}}>
          {months.map(m=><button key={m} onClick={()=>{setBuyerF("");load(m);}} style={{padding:"8px 16px",borderRadius:20,border:`1px solid ${m===month?C.pink:C.border}`,background:m===month?"rgba(232,121,160,0.15)":"transparent",color:m===month?C.text:C.textS,fontSize:13,fontFamily:"Cairo",fontWeight:m===month?700:400,cursor:"pointer"}}>{mrMonthLabel(m)}</button>)}
        </div>
        {loading&&<div style={{color:C.textS,fontSize:13,padding:20}}>...جاري التحميل</div>}
        {!loading&&!month&&!err&&<Card s={{textAlign:"center",padding:"50px"}}><div style={{fontSize:36,marginBottom:10}}>📅</div><div style={{color:C.textS,fontSize:13}}>مفيش شهور لسه — {admin?"اضغط \"+ إضافة شهر\"":"كلم المدير"}</div></Card>}
        {month&&<div style={{display:"flex",gap:20,alignItems:"flex-start",flexWrap:"wrap"}}>
          <div style={{flex:"1 1 640px",minWidth:0}}>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:12,marginBottom:16}}>
              <Card s={{padding:"14px 16px"}}><div style={{color:C.textS,fontSize:11}}>إجمالي العملاء</div><div style={{color:C.text,fontSize:26,fontWeight:800}}>{stats.total}</div><div style={{color:C.textM,fontSize:11}}>تجديد {renewPct(stats.by,stats.total)}%</div></Card>
              <Card s={{padding:"14px 16px",borderColor:"#A78BFA55"}}><div style={{color:"#A78BFA",fontSize:11,fontWeight:700}}>📅 اجتماعات تمت</div><div style={{color:C.text,fontSize:26,fontWeight:800}}>{stats.meet}<span style={{color:C.textS,fontSize:15}}>/{stats.total}</span></div><div style={{color:C.textS,fontSize:12}}>{pct(stats.meet,stats.total)}%</div></Card>
              {MR_STATUSES.map(s=><Card key={s.k||"none"} s={{padding:"14px 16px",borderColor:s.c+"55"}}><div style={{color:s.c,fontSize:11,fontWeight:700}}>{s.l||s.k}</div><div style={{color:C.text,fontSize:26,fontWeight:800}}>{stats.by[s.k]||0}</div><div style={{color:C.textS,fontSize:12}}>{pct(stats.by[s.k]||0,stats.total)}%</div></Card>)}
            </div>
            <div style={{display:"flex",gap:10,marginBottom:12,alignItems:"center"}}>
              <input value={q} onChange={e=>setQ(e.target.value)} placeholder="🔍 بحث باسم العميل" style={{flex:1,padding:"9px 12px",borderRadius:10,background:C.bgCard,border:`1px solid ${C.border}`,color:C.text,fontFamily:"Cairo",fontSize:13,outline:"none"}}/>
              {buyerF&&<button onClick={()=>setBuyerF("")} style={{padding:"8px 12px",borderRadius:10,background:"rgba(232,121,160,0.15)",border:`1px solid ${C.pink}`,color:C.text,fontFamily:"Cairo",fontSize:12,cursor:"pointer"}}>👤 {buyerF} ✕</button>}
              <span style={{color:C.textS,fontSize:12}}>{shown.length} صف</span>
            </div>
            <Card s={{padding:0,overflow:"auto"}}>
              <table style={{width:"100%",borderCollapse:"collapse",minWidth:980}}>
                <thead><tr style={{background:"rgba(255,255,255,0.03)"}}>
                  {["#","العميل / المشروع","تاريخ الانتهاء","المدة","Meeting","الحالة","Upsell","ملاحظات","SEO","Media Buyer","Package",""].map((h,i)=><th key={i} style={{padding:"10px",textAlign:"right",color:C.textS,fontSize:11,fontWeight:700,whiteSpace:"nowrap"}}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {shown.map((r,i)=>{const d=mrDays(r);const st=r.status||"";const ro=!admin;return(
                    <tr key={r.id} style={{background:st==="فقد"?"rgba(248,113,113,0.07)":st==="جدد"?"rgba(96,165,250,0.06)":"transparent"}}>
                      <td style={{...cell,color:C.textM}}>{i+1}</td>
                      <td style={{...cell,minWidth:190}}>{ro?r.project_name:<input defaultValue={r.project_name} onBlur={e=>{if(e.target.value!==r.project_name)save(r,{project_name:e.target.value});}} style={{...inp,fontWeight:700}}/>}</td>
                      <td style={cell}>{ro?(r.end_date?r.end_date.split("-").reverse().join("/"):(r.end_raw||"—")):<input type="date" defaultValue={r.end_date||""} onBlur={e=>{if(e.target.value!==(r.end_date||""))save(r,{end_date:e.target.value||null});}} style={{...inp,colorScheme:"dark",width:130}}/>}</td>
                      <td style={{...cell,whiteSpace:"nowrap",color:d===null?C.textM:d<0?C.red:d<=7?C.orange:C.textS}}>{d===null?"—":d<0?`انتهى من ${-d} يوم`:d===0?"النهاردة":`باقي ${d} يوم`}</td>
                      <td style={{...cell,textAlign:"center"}}><input type="checkbox" checked={!!r.meeting_done} onChange={e=>save(r,{meeting_done:e.target.checked})}/></td>
                      <td style={cell}>{ro?<span style={{color:sc(st),fontWeight:700}}>{st||"—"}</span>:<select value={MR_STATUSES.some(s=>s.k===st)?st:""} onChange={e=>save(r,{status:e.target.value})} style={{padding:"5px 8px",borderRadius:8,background:C.bgCard,border:`1px solid ${sc(st)}`,color:sc(st),fontFamily:"Cairo",fontSize:12,outline:"none"}}>
                        <option value="">— الحالة —</option>{MR_STATUSES.filter(s=>s.k).map(s=><option key={s.k} value={s.k}>{s.k}</option>)}</select>}</td>
                      <td style={{...cell,textAlign:"center"}}><input type="checkbox" checked={!!r.upsell} disabled={ro} onChange={e=>save(r,{upsell:e.target.checked})}/></td>
                      <td style={{...cell,minWidth:150}}>{ro?(r.notes||"—"):<input defaultValue={r.notes||""} onBlur={e=>{if(e.target.value!==(r.notes||""))save(r,{notes:e.target.value});}} style={inp} placeholder="—"/>}</td>
                      <td style={{...cell,minWidth:80}}>{ro?r.seo:<input defaultValue={r.seo||""} onBlur={e=>{if(e.target.value!==(r.seo||""))save(r,{seo:e.target.value});}} style={inp} placeholder="—"/>}</td>
                      <td style={{...cell,minWidth:110}}><BuyerSel r={r}/></td>
                      <td style={{...cell,minWidth:80}}>{ro?r.package:<input defaultValue={r.package||""} onBlur={e=>{if(e.target.value!==(r.package||""))save(r,{package:e.target.value});}} style={inp} placeholder="—"/>}</td>
                      <td style={cell}>{admin&&<DelBtn title="حذف" label="🗑" style={{background:"transparent",border:"none",color:C.red,cursor:"pointer",fontSize:14}} onConfirm={()=>del(r)}/>}</td>
                    </tr>);})}
                  {!shown.length&&<tr><td colSpan={12} style={{...cell,textAlign:"center",color:C.textS,padding:30}}>مفيش عملاء</td></tr>}
                </tbody>
              </table>
            </Card>
          </div>
          <div style={{flex:"0 0 290px",width:290,maxWidth:"100%"}}>
            <Card s={{marginBottom:12,background:"linear-gradient(135deg,rgba(232,121,160,0.18),rgba(123,111,224,0.18))",borderColor:"rgba(232,121,160,0.35)"}}>
              <div style={{color:C.textS,fontSize:11,marginBottom:4}}>{admin?"👑 Ahmed Ali (المدير) · الإجمالي":"👤 عملائي · عرض فقط"}</div>
              <div style={{display:"flex",alignItems:"baseline",gap:8}}><span style={{color:C.text,fontSize:34,fontWeight:800}}>{stats.total}</span><span style={{color:C.textS,fontSize:13}}>عميل</span></div>
              <div style={{color:"#A78BFA",fontSize:12,fontWeight:700,marginTop:6}}>📅 اجتماعات تمت {stats.meet}/{stats.total}</div>
              <div style={{display:"flex",height:8,borderRadius:6,overflow:"hidden",margin:"10px 0 8px",background:"rgba(255,255,255,0.08)"}}>{MR_STATUSES.map(s=><div key={s.k||"n"} style={{width:pct(stats.by[s.k]||0,stats.total)+"%",background:s.c}}/>)}</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:"4px 12px",fontSize:11}}>{MR_STATUSES.map(s=><span key={s.k||"n"} style={{color:s.c}}>{s.l||s.k} {stats.by[s.k]||0} ({pct(stats.by[s.k]||0,stats.total)}%)</span>)}</div>
            </Card>
            {admin&&<div style={{color:C.textS,fontSize:12,fontWeight:700,margin:"14px 4px 8px"}}>الميديا بيرز · {stats.buyers.length}</div>}
            {admin&&stats.buyers.map(b=>{const on=buyerF===b.name;return(
              <Card key={b.name} onClick={()=>setBuyerF(on?"":b.name)} s={{marginBottom:10,padding:"12px 14px",borderColor:on?C.pink:C.border}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:30,height:30,borderRadius:"50%",background:C.grad,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:12,fontWeight:800}}>{(b.name[0]||"?").toUpperCase()}</div><span style={{color:C.text,fontSize:13,fontWeight:700}}>{b.name}</span></div>
                  <div style={{textAlign:"left"}}><span style={{color:C.text,fontSize:20,fontWeight:800}}>{b.clients}</span><span style={{color:C.textS,fontSize:11}}> عميل</span></div>
                </div>
                <div style={{display:"flex",height:6,borderRadius:5,overflow:"hidden",background:"rgba(255,255,255,0.08)",marginBottom:6}}>{MR_STATUSES.map(s=><div key={s.k||"n"} style={{width:pct(b.by[s.k]||0,b.clients)+"%",background:s.c}}/>)}</div>
                <div style={{color:"#A78BFA",fontSize:11,fontWeight:700,marginBottom:5}}>📅 اجتماعات تمت {b.meet}/{b.clients}</div>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:C.textS}}>
                  <span><span style={{color:"#34D399"}}>مجدد {b.by["مجدد"]||0}</span> · <span style={{color:"#60A5FA"}}>جدد {b.by["جدد"]||0}</span> · <span style={{color:"#F87171"}}>فقد {b.by["فقد"]||0}</span></span>
                  <span style={{color:C.text,fontWeight:700}}>{renewPct(b.by,b.clients)}%</span>
                </div>
              </Card>);})}
          </div>
        </div>}
      </div>
      {addM&&<div onClick={()=>setAddM(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.6)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9998}}>
        <div onClick={e=>e.stopPropagation()} style={{background:C.bgModal,border:`1px solid ${C.borderH}`,borderRadius:16,padding:24,width:340}}>
          <div style={{color:C.text,fontSize:16,fontWeight:800,marginBottom:14}}>إضافة شهر جديد</div>
          <input type="month" value={addM.month} onChange={e=>setAddM({...addM,month:e.target.value})} style={{width:"100%",padding:"10px",borderRadius:10,background:C.bgCard,border:`1px solid ${C.border}`,color:C.text,fontFamily:"Cairo",colorScheme:"dark",marginBottom:12}}/>
          {month&&<label style={{display:"flex",gap:8,alignItems:"center",color:C.textS,fontSize:12,marginBottom:16,cursor:"pointer"}}><input type="checkbox" checked={addM.copy} onChange={e=>setAddM({...addM,copy:e.target.checked})}/>انقل العملاء من شهر {mrMonthLabel(month)} (من غير حالات)</label>}
          <div style={{display:"flex",gap:10}}><Btn onClick={submitMonth} style={{flex:1}}>إضافة</Btn><button onClick={()=>setAddM(null)} style={{padding:"10px 16px",borderRadius:12,background:"transparent",border:`1px solid ${C.border}`,color:C.textS,fontFamily:"Cairo",cursor:"pointer"}}>إلغاء</button></div>
        </div>
      </div>}
    </div>
  );
}

// ═══ WEEKLY REPORTS (auto every Thursday 12:00 Cairo, Thu-Wed) ═══════════════
const WR_API="https://jokdohhukkbrergfauwc.supabase.co/functions/v1/weekly-reports";
const wrCall=async(body)=>{const r=await wmAuthFetch(WR_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.detail||j.error||("http "+r.status));return j;};
// Rebuild the weekly report that owns a follow-up date, so an edit or a retroactive entry lands without a manual rebuild.
const wmRebuildWeek=async(ds)=>{try{const we=wmWeekEnd(ds);if(!we||we>=todayStr())return;await wrCall({action:"generate",week_end:we});}catch(e){}};
const wrEsc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const wrN=(v,d=0)=>v===null||v===undefined||!isFinite(v)?"—":Number(v).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const wrNf=v=>{const n=+v||0;return wrN(n,n%1===0?0:1)};
const wrDate=s=>s?String(s).slice(0,10).split("-").reverse().join("/"):"";
function wrTotals(rows){const t={installs:0,spend:0,impressions:0,clicks:0,purchases:0,revenue:0,messages:0,leads:0,leadsValue:0,addCart:0,initCheckout:0,lpv:0,videoViews:0,linkClicks:0};rows.forEach(r=>{t.spend+=+r.spend||0;t.impressions+=+r.impressions||0;t.clicks+=+r.clicks||0;t.purchases+=+r.purchases||0;t.revenue+=+r.revenue||0;t.messages+=+r.messages||0;t.leads+=+r.leads||0;t.leadsValue+=+r.leads_value||0;t.addCart+=+r.add_cart||0;t.initCheckout+=+r.init_checkout||0;t.lpv+=+r.lpv||0;t.videoViews+=+r.video_views||0;t.linkClicks+=+r.link_clicks||0;t.installs+=+r.installs||0;});return t;}
function wrObj(rows){const o=(rows||[]).map(r=>String(r.objective||"").toUpperCase());const has=k=>o.some(x=>x.includes(k));if(has("LEAD"))return "leads";if(has("APP_PROMOTION")||has("APP_INSTALL")||has("APP_CONVERSION"))return "app";if(has("MESSAG"))return "messages";if(has("SALES")||has("PURCHASE")||has("CONVERSIONS")||has("CATALOG"))return "sales";if(has("TRAFFIC")||has("ENGAGEMENT")||has("VIDEO")||has("AWARENESS")||has("REACH")||has("LINK_CLICK")||has("PROFILE")||has("STORE"))return "traffic";return "other";}
function wrItems(rows,c){const t=wrTotals(rows);const ob=wrObj(rows);const out=[["الإنفاق",wrN(t.spend,2)+" "+c]];if(t.impressions>0)out.push(["الظهور",wrN(t.impressions)],["النقرات",wrN(t.clicks)],["CTR",wrN(t.clicks/t.impressions*100,2)+"%"]);if(ob==="leads"){out.push(["Leads",wrNf(t.leads)],["تكلفة الـ Lead",t.leads>0?wrN(t.spend/t.leads,2)+" "+c:"—"]);}else if(ob==="messages"){out.push(["الرسائل",wrNf(t.messages)],["تكلفة الرسالة",t.messages>0?wrN(t.spend/t.messages,2)+" "+c:"—"]);}else if(ob==="app"){out.push(["App installs",wrNf(t.installs)],["تكلفة التثبيت",t.installs>0?wrN(t.spend/t.installs,2)+" "+c:"—"]);if(t.revenue>0){out.push(["قيمة مشتريات التطبيق",wrN(t.revenue,2)+" "+c],["ROAS",t.spend>0?wrN(t.revenue/t.spend,2):"—"]);}}if(t.purchases>0||t.revenue>0){if(t.purchases>0)out.push(["Conversions",wrNf(t.purchases)]);if(t.revenue>0){out.push(["قيمة المبيعات",wrN(t.revenue,2)+" "+c],["ROAS",t.spend>0?wrN(t.revenue/t.spend,2):"—"]);if(t.purchases>0)out.push(["Cost per conversion",wrN(t.spend/t.purchases,2)+" "+c]);}}if(ob!=="messages"&&ob!=="app"&&t.messages>0)out.push(["الرسائل",wrNf(t.messages)],["تكلفة الرسالة",t.spend>0?wrN(t.spend/t.messages,2)+" "+c:"—"]);if(t.addCart>0)out.push(["Add to cart",wrNf(t.addCart)]);if(t.initCheckout>0)out.push(["Initiate checkout",wrNf(t.initCheckout)]);if(t.lpv>0)out.push(["Landing page views",wrNf(t.lpv)]);if(t.videoViews>0)out.push(["Video views",wrNf(t.videoViews)]);if(t.linkClicks>0)out.push(["Link clicks",wrNf(t.linkClicks)]);return out;}
function wrCols(rows,base){const objs=[...new Set(rows.map(r=>wrObj([r])))];const hm=rows.some(r=>(+r.messages||0)>0);const cols=base.slice();if(objs.includes("leads")){cols.push(["Leads",r=>wrObj([r])==="leads"?wrNf(r.leads):""],["تكلفة الـ Lead",r=>(wrObj([r])==="leads"&&+r.leads>0)?wrN(r.spend/r.leads,2):""]);}if(objs.includes("app")){cols.push(["App installs",r=>wrObj([r])==="app"?wrNf(r.installs):""],["تكلفة التثبيت",r=>(wrObj([r])==="app"&&+r.installs>0)?wrN(r.spend/r.installs,2):""]);}if(rows.some(r=>(+r.purchases||0)>0))cols.push(["Conversions",r=>((+r.purchases||0)>0?wrNf(r.purchases):"")]);if(rows.some(r=>(+r.revenue||0)>0))cols.push(["القيمة",r=>((+r.revenue||0)>0?wrN(r.revenue,2):"")],["ROAS",r=>((+r.revenue||0)>0?((+r.spend>0)?wrN(r.revenue/r.spend,2):"—"):"")]);if(hm){cols.push(["الرسائل",r=>(+r.messages||0)>0?wrNf(r.messages):""],["تكلفة الرسالة",r=>(+r.messages||0)>0?wrN(r.spend/r.messages,2):""]);}[["add_cart","Add to cart"],["init_checkout","Initiate checkout"],["lpv","Landing page views"],["video_views","Video views"],["link_clicks","Link clicks"]].forEach(([k,l])=>{if(rows.some(r=>(+r[k]||0)>0))cols.push([l,r=>(+r[k]||0)>0?wrNf(r[k]):""]);});return cols;}
function wrSummaryLine(r){const rows=wrActive(r.data.campaigns);const t=wrTotals(rows);const cur=rows[0]?.currency||"";const ob=wrObj(rows);if(ob==="leads")return "Leads: "+wrNf(t.leads)+"\nتكلفة الـ Lead: "+(t.leads>0?wrN(t.spend/t.leads,2)+" "+cur:"—")+"\n";if(ob==="app")return "App installs: "+wrNf(t.installs)+"\nتكلفة التثبيت: "+(t.installs>0?wrN(t.spend/t.installs,2)+" "+cur:"—")+"\n";if(ob==="messages")return "الرسائل: "+wrNf(t.messages)+"\nتكلفة الرسالة: "+(t.messages>0?wrN(t.spend/t.messages,2)+" "+cur:"—")+"\n";return (t.purchases>0?"Conversions: "+wrNf(t.purchases)+"\n":"")+(t.revenue>0?"قيمة المبيعات: "+wrN(t.revenue,2)+" "+cur+"\n":"");}
function wrByCur(list){const m={};list.forEach(r=>{const k=r.currency||"—";(m[k]=m[k]||[]).push(r);});return m;}
const wrActive=rows=>(rows||[]).filter(r=>(+r.spend||0)||(+r.impressions||0)||(+r.clicks||0)||(+r.purchases||0));
const wrLoadScript=(src,key)=>window[key]?Promise.resolve():new Promise((ok,no)=>{const sc=document.createElement("script");sc.src=src;sc.onload=ok;sc.onerror=()=>no(new Error("تعذر تحميل المكتبة"));document.head.appendChild(sc);});
const wrClean=t=>String(t||"").replace(/\s+/g," ").trim();
const wrTitle=n=>wrClean(n).replace(/^[\s\-–—\/|]+|[\s\-–—\/|]+$/g,"")||wrClean(n);
const wrSent=t=>{t=wrClean(t);return t&&!/[.!؟?…:]$/.test(t)?t+".":t;};
const wrNorm=x=>wrClean(x).replace(/[\u064B-\u065F\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[^\p{L}\p{N}\s]/gu," ").split(/\s+/).filter(Boolean).map(w=>w.length>3&&w.startsWith("ال")?w.slice(2):w);
const wrLev1=(a,b)=>{if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;if(a.length===b.length)return a.slice(i+1)===b.slice(i+1);return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i);};
const wrSim=(a,b)=>{let i=0;const used=new Set();a.forEach(x=>{const j=b.findIndex((y,k)=>!used.has(k)&&(x===y||(x.length>=4&&y.length>=4&&wrLev1(x,y))));if(j>=0){used.add(j);i++;}});const u=a.length+b.length-i;return u?i/u:0;};
const WR_PRO_TAB=[
["لسة مشحنتش وانا علي الوضع دة من يوم ما خدتها","لم يتم الشحن حتى الآن، والوضع كما هو منذ الاستلام."],
["هيبقي هولد عشان هيغير المورد","سيتم التوقف مؤقتًا لأنه سيغير المورد."],
["لسه هيعمل فيزا جديدة للحملات","لا يزال سيقوم بعمل بطاقة دفع جديدة للحملات."],
["قال لما يضيف فلوس هيقولما","قال إنه سيبلغنا عند إضافة الرصيد."],
["التصاميم بتاعتة بتتعمل لسة وبضبط افكار الفيديوهات","التصاميم قيد العمل، وجارٍ ضبط أفكار الفيديوهات."],
["لسه مردش بعد فرح ابنه","لم يرد حتى الآن بعد فرح ابنه."],
["قالت نطلع الحملة الحد","قالت إننا سنطلق الحملة يوم الأحد."],
["في مديونية علي الحملات مستينه يدفعها","توجد مديونية على الحملات، وفي انتظار سدادها."],
["مفيش جديد وبعت ومفيش اي رد علية","لا يوجد جديد، وتم الإرسال دون رد."],
["هنلطع حمله","سيتم إطلاق حملة."],
["في اانتظار اطلاق الحملات","في انتظار إطلاق الحملات."],
["مستنيه المنتجات الجديدة تترفع علي المتجر عشان اعمل التصاميم","في انتظار رفع المنتجات الجديدة على المتجر لبدء عمل التصاميم."],
["مستينة المنتجات تترفع","في انتظار رفع المنتجات."],["مستنيه المنتجات تترفع","في انتظار رفع المنتجات."],["مستنية المنتجات تترفع","في انتظار رفع المنتجات."],
["مستنياة يبعت الفيزا عشان الحمله","في انتظار إرسال بطاقة الدفع لبدء الحملة."],
["تم ارسال فيديوهات موشن وفي انتظار الاعتماد لاطلاق حملات","تم إرسال فيديوهات موشن، وفي انتظار الاعتماد لإطلاق حملات."],
["تم ايقاف الحملات بالكريتيف القديمه وتم اطلاق حمله بالكريتيف الجديده","تم إيقاف الحملات بالكريتيف القديم، وتم إطلاق حملة بالكريتيف الجديد."],
["تم ايقاف الحملات وتم اطلاق حملات جديده","تم إيقاف الحملات وإطلاق حملات جديدة."],
["جاري متابعة الحملة +_ طلعت جملة دابلكيت من الوينر القديمة","جارٍ متابعة الحملة، وتم إطلاق نسخة مكررة من الحملة الفائزة القديمة."],
["جاري متابعة حملات جوجل ادز \\\\ رفعت تاسك تصاميم","جارٍ متابعة حملات Google Ads، وتم رفع مهمة التصاميم."],
["بتابع حملة جوجل ادز","جارٍ متابعة حملة Google Ads."],
["جاري متابعة الحملة \\ بعت التصاميم","جارٍ متابعة الحملة، وتم إرسال التصاميم."],
["بعتت فيديو جديد || قسمته لكذا فيديو ومستيناها تعتمده عشان اطلع حملة","تم إرسال فيديو جديد وتقسيمه إلى عدة فيديوهات، وفي انتظار اعتمادها لإطلاق الحملة."],
["مستنية الموقف بتاعها","في انتظار موقفها."],
["عايزه تعدل علي التصاميم بردو \\\\ عملاناها فديوز ai مستنيه يعتمدها","تريد تعديل التصاميم أيضًا، وتم عمل فيديوهات AI وفي انتظار اعتمادها."],
["عدلت تاني وبعتهم ومستنية تعتمد","تم التعديل مرة أخرى وإرسالها، وفي انتظار الاعتماد."],
["مستنيه يعمل الايفنتس علي APPSFLYER عشان ابدأ التراكينج واطلع الحملة","في انتظار إعداد الأحداث (Events) على AppsFlyer لبدء التتبع وإطلاق الحملة."],
["مستنية الايفنتات علي اب فلاير علشان التراكينج","في انتظار إعداد الأحداث على AppsFlyer لبدء التتبع."],
["مستنيه يخلص المطلوب علي apps flyer عشان اعمل التراكينج","في انتظار الانتهاء من المطلوب على AppsFlyer لبدء التتبع."],
["مستنيه رده","في انتظار رده."],["مستيناههههههههههههه","في الانتظار."],
["في انتظار الفيزا و تم العمل على مراجعه المتجر والمنتجات وطرق الدفع","في انتظار بطاقة الدفع، وتم العمل على مراجعة المتجر والمنتجات وطرق الدفع."],
["تاسك الايديت لسه متعملش","مهمة الإيديت لم تتم بعد."],
["بتنا التعديل الاخير ومستنية يعدل اكسيس سناب تانى عشان قفله","تم إرسال التعديل الأخير، وفي انتظار تعديل صلاحية الوصول على سناب مرة أخرى لإغلاقه."],
["دخلت ميتنج ظبط الاكسيس وكنت هطلع الحمله بس الريسايز تعملش قولت لخالد يعمله وهطلع الحملات لما اروح البيت","تم حضور اجتماع لضبط صلاحية الوصول. كان من المقرر إطلاق الحملة، لكن لم يتم تنفيذ الريسايز، وتم الطلب من خالد تنفيذه، وسيتم إطلاق الحملات عند الوصول إلى البيت."],
["جاري العمل علي تاسك موشن","جارٍ العمل على مهمة موشن."],["جاري العمل علي تاسك الموشن","جارٍ العمل على مهمة الموشن."],
["لسه مشتغلتلوش هنعمله تراكنج الاول","لم نعمل عليه بعد، وسنبدأ بالتتبع أولًا."],
["بتفرج علي التراكنج عشان اعمله تراكنج الاول","جارٍ الاطلاع على التتبع لتنفيذه أولًا."],
["هعمله تراكينج بكرا","سيتم عمل التتبع غدًا."],
["طلعت الحملة يومك الخميس ومصرفتش علشان المديونية","تم إطلاق الحملة يوم الخميس ولم تصرف بسبب المديونية."],
["تم العمل على استلام الفيديوهات وسيتم بدء العمل على رفع تاسك لتعديل الفيديوهات","تم استلام الفيديوهات، وسيتم البدء في رفع مهمة لتعديل الفيديوهات."],
["مضافش فلوس فى الفيزا ومردش وعليه مديونية","لم تتم إضافة رصيد في بطاقة الدفع، ولا يوجد رد، وعليه مديونية."],
["اخد الحسابات بتاعتة وعملت حملة في وجل ادز","تم استلام الحسابات الخاصة به، وتم عمل حملة على Google Ads."],
["تراكينح تعبت مننننه وانت هتنزله ونخلصه يوم الحد","التتبع أخذ مجهودًا كبيرًا، وسيتم تنزيله وإنهاؤه يوم الأحد."],
["ظبطت تراكينج ios لسه فى مشكله الاندرويد مش بينشر اى اعلان خالص","تم ضبط التتبع على iOS، ولا تزال هناك مشكلة في الأندرويد حيث لا يتم نشر أي إعلان."],
["كملت تراكينج اندرويد وكدة يبقى خلص خلاص","تم استكمال التتبع على الأندرويد، وبذلك يكون قد اكتمل."],
["تجهيز الحمله وقال على الفلوس عشان اطلعها بكرة","جارٍ تجهيز الحملة، وتم الحديث معه عن الرصيد لإطلاقها غدًا."],
["بعت التصاميم ونزلت محتوي للموشن و الحسابات في حاجات هو هيعملة من عندة لسة مبعتش فيس بوك ومكملش ربط نسخة","تم إرسال التصاميم وتنزيل محتوى للموشن. بخصوص الحسابات: هناك أمور سيقوم بها من جهته، ولم يرسل حساب Facebook بعد ولم يكمل ربط النسخة."],
["مستنية منة باقي الحسابات وربط الاب فلاير والموشن لسة متعملش","في انتظار باقي الحسابات منه وربط AppsFlyer، والموشن لم يتم بعد."],
["عملت اكونت تيك توك بس لسة ربط الابليكشن","تم عمل حساب TikTok، ولم يتم ربط التطبيق بعد."],
["كتبت المحتتوي تصاميم ونزلت التاسك والحسابات هو هيعمل ويديني اكسسيز","تم كتابة محتوى التصاميم وتنزيل المهمة، والحسابات سيقوم بها هو ويعطيني صلاحية الوصول."],
["اخدت اكسسيز ميتا واسماب جوجل هيعملة تاني علشام بيقبل عندي ونزلت محتوي للموشن","تم استلام صلاحية الوصول على Meta. بخصوص جوجل، سيتم إعادة العمل عليه لأنه لا يُقبل، وتم تنزيل محتوى للموشن."],
["فاضل التراتكينج بعت التصاميم ومستنية اكسسيز اعمل تراكسينج","المتبقي هو التتبع. تم إرسال التصاميم، وفي انتظار صلاحية الوصول لعمل التتبع."],
["مستنية اكسسيز تاج مانجير وانالتكس اعمل لي التراكينج والفيديوهات لسة مخلصتش","في انتظار صلاحية الوصول إلى Tag Manager وAnalytics لعمل التتبع، والفيديوهات لم تنتهِ بعد."],
["بعت التعديل بتاعة ولسة بنعمل التراكينج","تم إرسال التعديل الخاص به، ولا يزال التتبع قيد العمل."],
["بعت التصاميم والفيديوهات لسة بتتعمل ولما يشحن هنبقي نطلع","تم إرسال التصاميم، والفيديوهات قيد العمل، وسيتم الإطلاق عند الشحن."],
["بعت الفيديوهات وسحبت الفلوس وطلعت الحملة","تم إرسال الفيديوهات وسحب الرصيد وإطلاق الحملة."],
["انا وقفت الحملة لحد ما يشحن تاني","تم إيقاف الحملة إلى حين الشحن مرة أخرى."],
["مستنياة يوافق على الحمله عشان اطلعها","في انتظار الموافقة على الحملة لإطلاقها."],
["عدلت الفيديوز وبعتها ليها || منصة زد محتاجه تتجدد فا معرفتش اطلع الحملة","تم تعديل الفيديوهات وإرسالها، ومنصة زد تحتاج إلى تجديد، لذلك لم يتم إطلاق الحملة."],
["طلعت حملة جديدة في ميتا انهاردة","تم إطلاق حملة جديدة على Meta اليوم."],
["بتابع الحملة","جارٍ متابعة الحملة."],
["بعمله تاسك تصاميم","جارٍ عمل مهمة تصاميم."],["بعمل تاسك تصاميم جديد","جارٍ عمل مهمة تصاميم جديدة."],
["بعت التصاميم يعتمدها","تم إرسال التصاميم للاعتماد."],
["مردش لسة قال هيربط الحساب بتاع التيك توك ولسه مربطوش","لم يرد حتى الآن؛ قال إنه سيربط حساب TikTok ولم يربطه بعد."],
["حمله جديدة على تيك توك","حملة جديدة على TikTok."],
["وقفت الحمله عشان مشكله الCHECKOUT","تم إيقاف الحملة بسبب مشكلة الـ Checkout."],
["مشكله الCHECKOUT لسه متحتش","مشكلة الـ Checkout لم تُحل بعد."],
["مستني العميله تشحن الفيزا","في انتظار قيام العميلة بشحن بطاقة الدفع."],
["في انتظار الفيزا لاطلاق الحمله","في انتظار بطاقة الدفع لإطلاق الحملة."],
["تم متايعة الحملة الاعلانية وتم عمل محتوي موشن ونزلت التاسك","تم متابعة الحملة الإعلانية، وعمل محتوى موشن، وتنزيل المهمة."],
["تم متابعة الحملة الاعلانيةة","تم متابعة الحملة الإعلانية."],
["حمله على ميتا وفيها مشكلة التاكيد وحمله على تيك توك جديدة","حملة على Meta بها مشكلة في التأكيد، وحملة جديدة على TikTok."],
["متابعه الحلمه على تيك توك ولسه معملتش فيس بوك جديد","متابعة الحملة على TikTok، ولم يتم عمل حساب Facebook جديد بعد."],
["وقفت الحمله امبارح ومستينة اشوف هنعمل ايه فى العروض ولا هنشيلها","تم إيقاف الحملة أمس، وفي انتظار تحديد ما سيتم في العروض أو إزالتها."],
["عملت الماركتنج بلان وبعتها واسكريبت للفيديو الجديد الى بتصورة","تم عمل خطة التسويق وإرسالها، مع سكريبت للفيديو الجديد الذي يتم تصويره."],
["بحاولة اشوف حل لمشكلة الحساب الاعلاني بتاعه","جارٍ محاولة إيجاد حل لمشكلة الحساب الإعلاني الخاص به."],
["دفع وطلعت حمله جديدة على ميتا","تم الدفع وإطلاق حملة جديدة على Meta."],
["متابعه حمله ميتا","متابعة حملة Meta."],["متابعه الحمله على ميتا","متابعة الحملة على Meta."],
["في مديونيه والحملات وقفت وتم الابلاغ بأيقاف الحملات","يوجد مديونية، وتم إيقاف الحملات، وتم الإبلاغ بإيقافها."],
["تم دفع المديونيه وتم ايقاف الحملات","تم دفع المديونية، وتم إيقاف الحملات."],
["مستنيه اشوف هنعمل معاه ايه","في انتظار تحديد ما سيتم عمله معه."],
["العميل لسه مبعتش الاكسيسس","العميل لم يرسل صلاحية الوصول بعد."],
["مستنيه التاصميم تخلص","في انتظار الانتهاء من التصاميم."],
["اعتمدت التصاميم وطلعت حملة جديدة","تم اعتماد التصاميم وإطلاق حملة جديدة."],
["فيه مشكله في الحملة بحاول نحلها","توجد مشكلة في الحملة ويتم العمل على حلها."],
["مجهز الحمله مستنيك","تم تجهيز الحملة، وفي الانتظار."],
["وقفت الحمله اللي كانت شغاله و عدلت على صرف حملة التارجت كوست و عمتلها دابلكيت","تم إيقاف الحملة التي كانت تعمل، وتعديل صرف حملة Target Cost، وعمل نسخة مكررة منها."],
["حملة الكتالوج مبتصرررفش","حملة الكتالوج لا تصرف."],
["شحن الفيزا وسددت المديونية وضبطت الحملة وشغلتها","تم شحن بطاقة الدفع وسداد المديونية وضبط الحملة وتشغيلها."],
["رفعت تاسك موشن","تم رفع مهمة موشن."],["مستني تاسك الموشن","في انتظار مهمة الموشن."],
["بعت التصاميم وفي انتظار اعتمادها","تم إرسال التصاميم وفي انتظار اعتمادها."],
["عدلت التصاميم","تم تعديل التصاميم."],
["طلعنا حملة تيك توك جديدة","تم إطلاق حملة TikTok جديدة."],
["تم العمل على تاسك الجرافيك وتم رفعه للعمل عليه","تم العمل على مهمة الجرافيك ورفعها للعمل عليها."],
["جاري العمل على تاسك الجرافيك","جارٍ العمل على مهمة الجرافيك."],
["في انتظار اضافة الفيزا","في انتظار إضافة بطاقة الدفع."],
["في انتظار موافقه العميله عشان اطلع حمله","في انتظار موافقة العميلة لإطلاق حملة."],
["مستنية المديونية تتدفع","في انتظار سداد المديونية."],["مستنيه مديونية تتدفع","في انتظار سداد المديونية."],["مستنيه المديونية","في انتظار المديونية."],
["مستنية اعتماد التصاميم","في انتظار اعتماد التصاميم."],
["بعت التصاميم ونزلت محتوي للموشن","تم إرسال التصاميم وتنزيل محتوى للموشن."]
];
const wrProN=x=>String(x||"").replace(/[\u0640]/g,"").replace(/\s+/g," ").trim().replace(/[.\s\\|/_+\-]+$/,"").replace(/\s+/g," ");
const WR_PRO_MAP=new Map(WR_PRO_TAB.map(([k,v])=>[wrProN(k),v]));
const wrPro=(t)=>{
  const s0=String(t||"").trim().replace(/[\u0640]/g,"").replace(/\s+/g," ");
  const body=wrProN(t);
  if(!body)return s0;
  if(WR_PRO_MAP.has(body))return WR_PRO_MAP.get(body);
  const end=x=>{x=x.replace(/\s+/g," ").trim();return /[.!؟?…:]$/.test(x)?x:x+".";};
  if(/^(?:ال)?(?:عميل|عميله|عميلة)?\s*(?:لسه |لسة )?(?:مش بيرد|مش بيردش|مبيردش+|مردش|محدش بيرد|مفيش اي رد)(?: لسة| لسه)?$/.test(body)||/^(?:لسه|لسة) مردش$/.test(body)||/^مبيردش+$/.test(body))return "لا يوجد رد من العميل حتى الآن.";
  if(/^(?:لسه|لسة) (?:مشحنش|مشحنتش)(?: الفيزا)?$/.test(body))return /الفيزا/.test(body)?"لم يتم شحن بطاقة الدفع حتى الآن.":"لم يتم الشحن حتى الآن.";
  if(/^(?:لسه|لسة) مضافش فلوس$/.test(body))return "لم تتم إضافة رصيد حتى الآن.";
  if(/^مش بيشحن$/.test(body))return "لا يتم شحن الرصيد حاليًا.";
  if(/^الحمله مش بتصرف$/.test(body))return "الحملة لا تصرف حاليًا.";
  const A="(?<![\\u0621-\\u064A])",Z="(?![\\u0621-\\u064A])";
  const R=(w)=>new RegExp(A+w+Z,"g");
  const subs=[[/جاري /g,"جارٍ "],[R("علي"),"على"],[R("فى"),"في"],[/ارسال/g,"إرسال"],[/اطلاق/g,"إطلاق"],[/ايقاف/g,"إيقاف"],[/الاعلاني/g,"الإعلاني"],[/اعلان/g,"إعلان"],[/الارسال/g,"الإرسال"],[/الابلاغ/g,"الإبلاغ"],
   [/الحمله/g,"الحملة"],[/الحلمه/g,"الحملة"],[/الاعلانيه/g,"الإعلانية"],[/الإعلانيه/g,"الإعلانية"],[/الاعلانى/g,"الإعلاني"],[R("حمله"),"حملة"],[/جديده/g,"جديدة"],[/المديونيه/g,"المديونية"],[R("مديونيه"),"مديونية"],[/موافقه/g,"موافقة"],[/مراجعه/g,"مراجعة"],[/متابعه/g,"متابعة"],[/الخاصه/g,"الخاصة"],[/مشكله/g,"مشكلة"],
   [/الفيزا/g,"بطاقة الدفع"],[R("تاسك"),"مهمة"],[/التاسك/g,"المهمة"],
   [/(?:ال)?تراك[سي]*ين[جح]|(?:ال)?تراكنج|التراتكينج/g,"التتبع"],[/اب ?فلاير|apps ?flyer/gi,"AppsFlyer"],
   [/الفيديوز/g,"الفيديوهات"],[/فديوز/g,"فيديوهات"],[/جوجل ادز|وجل ادز/g,"Google Ads"],[/تيك توك/g,"TikTok"],[R("ميتا"),"Meta"],[/سناب شات/g,"Snapchat"],[/الدرايف/g,"Google Drive"],
   [/تم متايعة/g,"تم متابعة"],[/تم تحمل /g,"تم تحميل "],[/ للتاكد/g," للتأكد"],[R("التاكيد"),"التأكيد"]];
  let s=body;
  for(const [re,rp] of subs)s=s.replace(re,rp);
  s=s.replace(/\s*(?:\\\\|\\|\|\||\+_\+?)\s*/g,"، ");
  return end(s);
};


const WR_CMP_STOP=new Set(["تم","يتم","هيتم","جاري","جار","جارى","في","فى","علي","على","من","عن","مع","الي","الى","و","ثم","لسه","لسة","هو","هي"]);
const wrCmp=tk=>tk.filter(w=>!WR_CMP_STOP.has(w));
const wrTokEq=(a,b)=>{if(a===b)return true;if(a.length>=4&&b.length>=4&&wrLev1(a,b))return true;if(a.length>=4&&a.length===b.length){const s1=[...a].sort().join(""),s2=[...b].sort().join("");if(s1===s2)return true;}return false;};
const WR_AUX=new Set(["تم","يتم","هيتم","جاري","جار","جارى","في","فى","لسه","لسة","مستني","مستنيه","مستنية","و","ثم"]);
const WR_PREVSTOP=new Set(["سير","من","على","علي","في","فى","عن","مع","الى","إلى","او","أو","ثم","و"]);
const WR_START=new Set(["يتم","هيتم","العمل","عمل","متابعه","متابعة","دخول","ارسال","إرسال","تصميم","تصاميم","اطلاق","إطلاق","ايقاف","إيقاف","تحديث","رفع","تنزيل","نشر","تجهيز","تعديل","شحن","دفع","اعتماد","مراجعه","مراجعة","انتظار","دراسه","دراسة","تخطيط"]);
const wrClauses=t=>{
  const w=wrClean(t).replace(/[،,؛;]+/g," ").split(" ").filter(Boolean);
  const parts=[];let cur=[];
  for(let i=0;i<w.length;i++){
    const tok=w[i].replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,"");
    if(cur.length>=2&&WR_START.has(tok)&&!WR_AUX.has(cur[cur.length-1])&&!WR_PREVSTOP.has(cur[cur.length-1])){parts.push(cur.join(" "));cur=[w[i]];}
    else cur.push(w[i]);
  }
  if(cur.length)parts.push(cur.join(" "));
  return parts.length?parts.map(x=>x.trim()).filter(Boolean):[wrClean(t)];
};
const wrCovers=(small,big)=>small.length>=2&&small.every(x=>big.some(y=>wrTokEq(x,y)));
const wrWork=d=>{
  const raw=[];
  (d.follow_ups||[]).forEach(f=>raw.push({t:f.text,imgs:(f.images||[]).filter(x=>/^data:image\//.test(x))}));
  (d.notes||[]).forEach(f=>raw.push({t:(f.title?f.title+" - ":"")+(f.content||""),imgs:[]}));
  (d.tasks||[]).forEach(f=>raw.push({t:f.title,imgs:[]}));
  const notes=[];
  raw.forEach(r=>{
    const t=wrClean(r.t); if(!t)return;
    const curated=WR_PRO_MAP.has(wrProN(t));
    const cl=(curated?[t]:wrClauses(t)).map(c=>({t:c,tk:wrNorm(c),cmp:wrCmp(wrNorm(c))}));
    notes.push({t,imgs:r.imgs,tk:wrNorm(t),cl});
  });
  const out=[];
  const push=(t,imgs)=>{
    t=wrClean(t); if(!t)return;
    const tk=wrNorm(t), cmp=wrCmp(tk); if(!tk.length)return;
    const hasI=imgs&&imgs.length;
    if(!hasI){
      const j=out.findIndex(o=>{
        if(o.images.length)return false;
        if(o.tk.join(" ")===tk.join(" "))return true;
        const a=o.cmp,b=cmp;
        if(wrCovers(a.length<=b.length?a:b,a.length<=b.length?b:a))return true;
        return a.length>=3&&b.length>=3&&wrSim(a,b)>=0.75;
      });
      if(j>=0){
        const bigger=cmp.length>out[j].cmp.length&&out[j].cmp.every(x=>cmp.some(y=>wrTokEq(x,y)));
        if(bigger)out[j]={text:t,images:[],tk,cmp};
        return;
      }
    }
    out.push({text:t,images:imgs||[],tk,cmp});
  };
  notes.forEach(n=>push(n.t,n.imgs));
  return out.map(o=>({...o,text:String(o.text||"").trim()}));
};

const wrFileBase=r=>`${String(r.client_name||"client").replace(/[^\w\u0600-\u06FF]+/g,"_").replace(/^_+|_+$/g,"")}_${r.week_start}_to_${r.week_end}`;
async function wrMakePDF(rep){
  await wrLoadScript("https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js","html2canvas");
  await wrLoadScript("https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js","jspdf");
  const f=document.createElement("iframe");f.style.cssText="position:fixed;left:-10000px;top:0;width:1300px;height:1200px;border:0";document.body.appendChild(f);
  try{
    await new Promise(res=>{f.onload=res;f.srcdoc=wrBuildHTML(rep).replace("</head>",'<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;800&display=swap" rel="stylesheet"></head>');});
    try{await f.contentDocument.fonts.ready;}catch(e){}
    await new Promise(r=>setTimeout(r,800));
    const pgs=[...f.contentDocument.querySelectorAll(".pg")];
    for(const im of f.contentDocument.querySelectorAll(".im img")){try{await im.decode();}catch(e){}const nw=im.naturalWidth||4,nh=im.naturalHeight||3;const pg=im.closest(".pg");if(nw/nh>1.25)pg.classList.add("ls");const k=Math.min((pg.clientWidth-36)/nw,(pg.clientHeight-160)/nh);im.style.width=Math.round(nw*k)+"px";im.style.height=Math.round(nh*k)+"px";}
    if(pgs.length){let dp=null;for(let i=0;i<pgs.length;i++){const cv0=await window.html2canvas(pgs[i],{scale:2,useCORS:true,backgroundColor:"#020F2E",windowWidth:1300});const ls=pgs[i].classList.contains("ls");if(!dp)dp=new window.jspdf.jsPDF({unit:"mm",format:"a4",orientation:ls?"landscape":"portrait"});else dp.addPage("a4",ls?"landscape":"portrait");dp.addImage(cv0.toDataURL("image/jpeg",0.92),"JPEG",0,0,ls?297:210,ls?210:297);}dp.save(wrFileBase(rep)+".pdf");return;}
    const el=f.contentDocument.querySelector(".page")||f.contentDocument.body;
    const pH=900*297/210;const h0=el.scrollHeight;const single=h0<=pH*1.12;el.style.width="900px";el.style.minHeight=(single?Math.max(h0,pH):Math.ceil((h0-6)/pH)*pH)+"px";await new Promise(r=>setTimeout(r,200));
    const cv=await window.html2canvas(el,{scale:2,useCORS:true,backgroundColor:"#ffffff",windowWidth:900});
    const pdf=new window.jspdf.jsPDF({unit:"mm",format:"a4"});const pw=210,ph=297,pxH=Math.floor(cv.width*ph/pw);let n=0;
    if(single){const hh=cv.height*pw/cv.width;const sc=hh>ph?ph/hh:1;pdf.addImage(cv.toDataURL("image/jpeg",0.92),"JPEG",(pw-pw*sc)/2,0,pw*sc,hh*sc);}else for(let y=0;y<cv.height-8;y+=pxH){const h=Math.min(pxH,cv.height-y);const c=document.createElement("canvas");c.width=cv.width;c.height=h;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,h);g.drawImage(cv,0,y,cv.width,h,0,0,cv.width,h);if(n++)pdf.addPage();pdf.addImage(c.toDataURL("image/jpeg",0.92),"JPEG",0,0,pw,h*pw/cv.width);}
    pdf.save(wrFileBase(rep)+".pdf");
  }finally{f.remove();}
}
async function wrMakePPTX(rep){
  await wrLoadScript("https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js","PptxGenJS");
  const B=rep.company?BRANDS[rep.company]:null;const d=rep.data||{};
  const hex=x=>((x||"").match(/#([0-9A-Fa-f]{6})/)||[])[1];
  const bg=(B&&hex(B.bg))||"1F2937",ac=(B&&hex(B.accent))||"9CA3AF",fg=(B&&hex(B.fg))||"FFFFFF";
  const P=new window.PptxGenJS();P.layout="LAYOUT_WIDE";P.rtlMode=true;
  const camps=wrActive(d.campaigns),cur=wrByCur(camps);
  const head=(sl,t)=>{sl.background={color:"FFFFFF"};sl.addShape(P.ShapeType.rect,{x:0,y:0,w:13.33,h:1.1,fill:{color:bg}});sl.addText(t,{x:0.5,y:0.15,w:12.3,h:0.8,fontSize:24,bold:true,color:fg,fontFace:"Arial",align:"right",rtlMode:true});sl.addShape(P.ShapeType.rect,{x:0,y:1.1,w:13.33,h:0.06,fill:{color:ac}});};
  const s1=wrActive(d.campaigns).length?P.addSlide():{addText(){}};s1.background={color:bg};
  s1.addText(wrTitle(rep.client_name),{x:0.6,y:2.2,w:12.1,h:1.2,fontSize:44,bold:true,color:fg,fontFace:"Arial",align:"right",rtlMode:true});
  s1.addText(`Weekly report · ${wrDate(rep.week_start)} - ${wrDate(rep.week_end)}`,{x:0.6,y:3.5,w:12.1,h:0.6,fontSize:20,color:ac,fontFace:"Arial",align:"right"});
  s1.addText(B?B.en:"",{x:0.6,y:6.5,w:12.1,h:0.4,fontSize:12,color:ac,fontFace:"Arial",align:"right",charSpacing:3});
  const cEntries=Object.entries(cur);
    cEntries.forEach(([c,rows])=>{const t=wrTotals(rows);const sl=P.addSlide();head(sl,`Summary (${c})`);
    const items=wrItems(rows,c).slice(0,12);
    items.forEach(([l,v],i)=>{const nR=Math.ceil(items.length/4);const y0=1.2+Math.max(0,(6.05-((nR-1)*1.95+1.8))/2);const x=0.5+(i%4)*3.1,y=y0+Math.floor(i/4)*1.95;sl.addShape(P.ShapeType.roundRect,{x,y,w:2.9,h:1.8,fill:{color:"F9FAFB"},line:{color:"E5E7EB",width:1},rectRadius:0.1});sl.addText(l,{x,y:y+0.2,w:2.9,h:0.4,fontSize:13,color:"6B7280",fontFace:"Arial",align:"center"});sl.addText(v,{x,y:y+0.7,w:2.9,h:0.8,fontSize:22,bold:true,color:"111827",fontFace:"Arial",align:"center"});});
    const per=11;const hmT=rows.some(r=>(+r.messages||0)>0);const pobjs=[...new Set(rows.map(r=>wrObj([r])))];const pcols=[["Campaign",r=>r.name||r.campaign_id],["Platform",r=>r.platform],["Spend",r=>wrN(r.spend,2)]];if(rows.some(r=>(+r.impressions||0)>0))pcols.push(["Impr.",r=>wrN(r.impressions)]);if(rows.some(r=>(+r.clicks||0)>0))pcols.push(["Clicks",r=>wrN(r.clicks)]);if(pobjs.includes("leads")){pcols.push(["Leads",r=>wrObj([r])==="leads"?wrNf(r.leads):""],["Cost/lead",r=>(wrObj([r])==="leads"&&+r.leads>0)?wrN(r.spend/r.leads,2):""]);}if(pobjs.includes("app")){pcols.push(["App installs",r=>wrObj([r])==="app"?wrNf(r.installs):""],["Cost/install",r=>(wrObj([r])==="app"&&+r.installs>0)?wrN(r.spend/r.installs,2):""]);}if(pobjs.includes("sales")||rows.some(r=>(+r.purchases||0)>0||(+r.revenue||0)>0)){pcols.push(["Conversions",r=>(wrObj([r])==="sales"||+r.purchases>0||+r.revenue>0)?wrNf(r.purchases):""],["Conv. value",r=>(wrObj([r])==="sales"||+r.purchases>0||+r.revenue>0)?(r.revenue?wrN(r.revenue,2):"-"):""],["ROAS",r=>(wrObj([r])==="sales"||+r.purchases>0||+r.revenue>0)?((r.spend>0&&r.revenue)?wrN(r.revenue/r.spend,2):"-"):""]);}if(hmT){pcols.push(["Messages",r=>(+r.messages||0)>0?wrNf(r.messages):""],["Cost/msg",r=>(+r.messages||0)>0?wrN(r.spend/r.messages,2):""]);}[["add_cart","Add to cart"],["init_checkout","Initiate checkout"],["lpv","Landing page views"],["video_views","Video views"],["link_clicks","Link clicks"]].forEach(([k,l])=>{if(rows.some(r=>(+r[k]||0)>0))pcols.push([l,r=>(+r[k]||0)>0?wrNf(r[k]):""]);});const hdr=pcols.map(([h])=>({text:h,options:{bold:true,color:fg,fill:{color:bg},fontFace:"Arial",fontSize:pcols.length>11?10:11,align:"center"}}));
    for(let i=0;i<rows.length;i+=per){const sl2=P.addSlide();head(sl2,`Campaigns (${c})${rows.length>per?` ${Math.floor(i/per)+1}/${Math.ceil(rows.length/per)}`:""}`);
      const body=rows.slice(i,i+per).map(r=>pcols.map(([,f])=>f(r)).map((v,k)=>({text:String(v??""),options:{fontFace:"Arial",fontSize:11,color:"111827",align:k===0?"left":"center",border:{type:"solid",pt:0.5,color:"E5E7EB"}}})));
      const ww=(h)=>Math.max(...String(h).split(/\s+/).map(w=>w.length));const need=pcols.map(([h])=>0.26+ww(h)*0.072);const sumN=need.reduce((a,b)=>a+b,0);const extra=Math.max(0,12.5-sumN);const gl=pcols.map(([h])=>String(h).length);const sumG=gl.reduce((a,b)=>a+b,0)||1;const cw=need.map((v,i)=>v+extra*(gl[i]/sumG));sl2.addTable([hdr,...body],{x:0.4,y:1.5,w:12.5,colW:cw,rowH:0.42});}
  });
  const wk=wrWork(d);
  if(!camps.length){await wrDarkSlides(P,rep,B,wk);}else if(wk.length){const lines=wk.map(x=>x.text);
    for(let i=0;i<lines.length;i+=8){const sl=P.addSlide();head(sl,"Work done this week");sl.addText(lines.slice(i,i+8).map(t=>({text:t.slice(0,300),options:{bullet:true,breakLine:true}})),{x:0.6,y:1.5,w:12.1,h:5.5,fontSize:14,color:"111827",fontFace:"Arial",valign:"top",align:"right",rtlMode:true});}}
  await P.writeFile({fileName:wrFileBase(rep)+".pptx"});
}
const wrImgSize=src=>new Promise(r=>{const im=new Image();im.onload=()=>r([im.naturalWidth||4,im.naturalHeight||3]);im.onerror=()=>r([4,3]);im.src=src;});
const wrHex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const wrMix=(h,t,k)=>{const a=wrHex(h),b=wrHex(t);return "#"+a.map((v,i)=>Math.round(v+(b[i]-v)*k).toString(16).padStart(2,"0")).join("").toUpperCase();};
const wrLum=h=>{const c=wrHex(h);return .299*c[0]+.587*c[1]+.114*c[2];};
function wrPal(B){
  if(B===BRANDS.wameed)return {a:"#8B7EC8",b:"#C09BBF",bg:"#020F2E",card:"#0B1B44",bd:"#17306A",tt:"#FFFFFF"};
  if(!B)return {a:"#9CA3AF",b:"#D1D5DB",bg:"#1F2937",card:wrMix("#1F2937","#000000",.3),bd:wrMix("#1F2937","#FFFFFF",.22),tt:"#1F2937"};
  const hx=B.bg.match(/#[0-9A-Fa-f]{6}/g)||[];const bg=hx.length?hx.reduce((p,c)=>wrLum(c)<wrLum(p)?c:p):"#1F2937";
  const ac=(B.accent.match(/#[0-9A-Fa-f]{6}/)||["#FFFFFF"])[0],fg=(B.fg.match(/#[0-9A-Fa-f]{6}/)||["#FFFFFF"])[0];
  return {a:ac,b:fg,bg,card:wrMix(bg,"#000000",.3),bd:wrMix(bg,"#FFFFFF",.22),tt:bg};
}
function wrBuildDark(rep){
  const B=rep.company?BRANDS[rep.company]:null;const d=rep.data||{};const wk=wrWork(d);const P=wrPal(B);
  const logo=B&&B.logo?`<img class="lg" src="${B.logo}" alt="">`:`<div class="lgt">${B?B.en:""}</div>`;
  const top=`<div class="bar"></div><div class="tag">قسم إدارة الحملات الإعلانية</div>${logo}`;
  const per=6;const chunks=[];for(let i=0;i<wk.length;i+=per)chunks.push(wk.slice(i,i+per));if(!chunks.length)chunks.push([]);
  const pages=chunks.map((c,i)=>`<div class="pg">${top}<h1>${i?"ما تم عمله (تابع)":"ما تم عمله"}</h1><div class="ln"></div><div class="sub" dir="auto">${wrEsc(wrTitle(rep.client_name))}</div><div class="wkr">التقرير الأسبوعي · ${wrDate(rep.week_start)} إلى ${wrDate(rep.week_end)}</div><div class="wkr" style="top:366px;font-size:12px;opacity:.7">كل يوم محسوب بتوقيت الحساب الإعلاني</div><div class="wkr" style="top:366px;font-size:12px;opacity:.7">كل يوم محسوب بتوقيت الحساب الإعلاني</div><div class="cards">${c.length?c.map(f=>`<div class="cd"><span class="dm"></span><div class="ct">${wrEsc(f.text)}</div></div>`).join(""):'<div class="cd"><span class="dm"></span><div class="ct" style="color:#9CA3C8">لا توجد متابعات مسجلة لهذا الأسبوع.</div></div>'}</div></div>`);
  const imgs=wk.flatMap(f=>f.images).map(x=>`<div class="pg">${top}<div class="im"><img src="${x}" alt=""></div></div>`);
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير أسبوعي - ${wrEsc(rep.client_name)}</title><style>
*{box-sizing:border-box}body{margin:0;font-family:Cairo,Tahoma,Arial,sans-serif;background:#374151}
.pg{position:relative;width:900px;height:1273px;margin:0 auto 16px;background:${P.bg};color:#fff;overflow:hidden}
.bar{position:absolute;top:0;left:0;right:0;height:8px;background:linear-gradient(90deg,${P.a} 50%,${P.b} 50%)}
.tag{position:absolute;top:8px;right:0;width:340px;height:84px;background:linear-gradient(90deg,${P.a} 55%,${P.b} 55%);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;color:${P.tt}}
.lg{position:absolute;top:16px;left:24px;height:60px;max-width:170px;object-fit:contain}.lgt{position:absolute;top:34px;left:24px;font-weight:800;letter-spacing:2px;font-size:14px}
h1{position:absolute;top:140px;left:0;right:0;margin:0;text-align:center;font-size:58px;font-weight:800}
.ln{position:absolute;top:268px;left:50%;margin-left:-150px;width:300px;height:7px;background:linear-gradient(90deg,${P.a} 50%,${P.b} 50%)}
.sub{position:absolute;top:296px;left:0;right:0;text-align:center;font-size:24px;font-weight:700}
.wkr{position:absolute;top:340px;left:0;right:0;text-align:center;font-size:15px;color:${P.b}}
.cards{position:absolute;top:420px;left:56px;right:56px}
.cd{position:relative;background:${P.card};border:1px solid ${P.bd};border-left:6px solid ${P.b};padding:32px 30px 32px 70px;margin-bottom:22px}
.dm{position:absolute;left:30px;top:50%;margin-top:-6px;width:12px;height:12px;background:${P.b};transform:rotate(45deg)}
.ct{font-size:26px;line-height:1.7;text-align:right}
.pf{position:absolute;bottom:24px;left:0;right:0;text-align:center;font-size:12px;color:#7480A8}
.im{position:absolute;top:136px;bottom:24px;left:18px;right:18px}.pg.ls{width:1273px;height:900px}.im img{display:block;margin:0 auto}
</style></head><body>${pages.join("")}${imgs.join("")}</body></html>`;
}
async function wrDarkSlides(P,rep,B,wk){
  const Q=wrPal(B),PA=Q.a.slice(1),PB=Q.b.slice(1),PBG=Q.bg.slice(1),PCARD=Q.card.slice(1),PBD=Q.bd.slice(1),PT=Q.tt.slice(1);
  const lg=B&&B.logo&&/^data:image/.test(B.logo)?B.logo:null;const ld=lg?await wrImgSize(lg):null;
  const raw=x=>x.replace(/^data:/,"");
  const base=()=>{const sl=P.addSlide();sl.background={color:PBG};
    sl.addShape(P.ShapeType.rect,{x:0,y:0,w:6.665,h:0.08,fill:{color:PA},line:{color:PA,width:0}});
    sl.addShape(P.ShapeType.rect,{x:6.665,y:0,w:6.665,h:0.08,fill:{color:PB},line:{color:PB,width:0}});
    sl.addShape(P.ShapeType.rect,{x:8.1,y:0.08,w:2.9,h:0.95,fill:{color:PA},line:{color:PA,width:0}});
    sl.addShape(P.ShapeType.rect,{x:11,y:0.08,w:2.33,h:0.95,fill:{color:PB},line:{color:PB,width:0}});
    sl.addText("قسم إدارة الحملات الإعلانية",{x:8.1,y:0.08,w:5.23,h:0.95,fontSize:14,bold:true,color:PT,align:"center",valign:"middle",fontFace:"Arial",rtlMode:true});
    if(lg){const h=0.7;const w=Math.min(2,h*ld[0]/ld[1]);sl.addImage({data:raw(lg),x:0.3,y:0.2,w,h:w*ld[1]/ld[0]});}
    else if(B)sl.addText(B.en,{x:0.3,y:0.3,w:3,h:0.5,fontSize:14,bold:true,color:"FFFFFF",fontFace:"Arial",charSpacing:3});
    return sl;};
  const per=4;const chunks=[];for(let i=0;i<wk.length;i+=per)chunks.push(wk.slice(i,i+per));if(!chunks.length)chunks.push([]);
  chunks.forEach((c,i)=>{const sl=base();
    sl.addText(i?"ما تم عمله (تابع)":"ما تم عمله",{x:0,y:1.1,w:13.33,h:0.9,fontSize:40,bold:true,color:"FFFFFF",align:"center",valign:"middle",fontFace:"Arial",rtlMode:true});
    sl.addShape(P.ShapeType.rect,{x:5.07,y:2.02,w:1.6,h:0.07,fill:{color:PA},line:{color:PA,width:0}});
    sl.addShape(P.ShapeType.rect,{x:6.67,y:2.02,w:1.6,h:0.07,fill:{color:PB},line:{color:PB,width:0}});
    const nm=wrTitle(rep.client_name).replace(/\s*\/\/\s*/g,"  \u00B7  ");const nmLat=/^[\x00-\x7F]/.test(nm.trim());sl.addText(nm,{x:0.6,y:2.12,w:12.1,h:0.36,fontSize:16,bold:false,color:"FFFFFF",align:"center",valign:"middle",fontFace:"Arial",rtlMode:!nmLat});sl.addText(`${wrDate(rep.week_start)} - ${wrDate(rep.week_end)}`,{x:0.6,y:2.47,w:12.1,h:0.3,fontSize:12,color:PB,align:"center",valign:"middle",fontFace:"Arial",rtlMode:false});
    (c.length?c.map(f=>f.text):["لا توجد متابعات مسجلة لهذا الأسبوع."]).forEach((t,k)=>{const y=2.85+k*1.05;
      sl.addShape(P.ShapeType.rect,{x:0.6,y,w:12.1,h:0.9,fill:{color:PCARD},line:{color:PBD,width:1}});
      sl.addShape(P.ShapeType.rect,{x:0.6,y,w:0.07,h:0.9,fill:{color:PB},line:{color:PB,width:0}});
      sl.addShape(P.ShapeType.diamond,{x:1.0,y:y+0.34,w:0.22,h:0.22,fill:{color:PB},line:{color:PB,width:0}});
      sl.addText(t.slice(0,260),{x:1.5,y,w:11.0,h:0.9,fontSize:20,color:"FFFFFF",align:"right",valign:"middle",fontFace:"Arial",rtlMode:true});});
  });
  for(const x of wk.flatMap(f=>f.images)){const sl=base();const [iw,ih]=await wrImgSize(x);const bw=12.9,bh=6.15;let w=bw,h=w*ih/iw;if(h>bh){h=bh;w=h*iw/ih;}sl.addImage({data:raw(x),x:(13.33-w)/2,y:1.15+(bh-h)/2,w,h});}
}
function wrBuildHTML(rep){
  const B=rep.company?BRANDS[rep.company]:null;const d=rep.data||{};
  if(!wrActive(d.campaigns).length)return wrBuildDark(rep);
  const bg=B?B.bg:"linear-gradient(135deg,#374151,#1F2937)",ac=B?B.accent:"#9CA3AF",fg=B?B.fg:"#FFFFFF";
  const camps=wrActive(d.campaigns),daily=(d.daily||[]).filter(r=>(+r.spend||0)>0||(+r.impressions||0)>0);
  const cur=wrByCur(camps);
  const kpis=Object.entries(cur).map(([c,rows])=>{const t=wrTotals(rows);
    const items=wrItems(rows,c);
    return `<h3>ملخص الأسبوع (${wrEsc(c)})</h3><div class="grid">${items.map(([l,v])=>`<div class="k"><div class="kl">${l}</div><div class="kv">${v}</div></div>`).join("")}</div>`;}).join("");
  const hasA=k=>camps.some(r=>(+r[k]||0)>0);const ax=[["leads","Leads"],["add_cart","Add to cart"],["init_checkout","Initiate checkout"],["lpv","Landing page views"],["video_views","Video views"],["link_clicks","Link clicks"]].filter(([k])=>hasA(k));
  const campTbl=Object.entries(cur).map(([c,rows])=>{const base=[["الحملة",r=>wrEsc(r.name||r.campaign_id)],["المنصة",r=>wrEsc(r.platform)]];if(rows.some(r=>r.status))base.push(["الحالة",r=>wrEsc(r.status||"")]);base.push(["الإنفاق",r=>wrN(r.spend,2)]);if(rows.some(r=>(+r.impressions||0)>0))base.push(["الظهور",r=>wrN(r.impressions)]);if(rows.some(r=>(+r.clicks||0)>0))base.push(["النقرات",r=>wrN(r.clicks)]);const cols=wrCols(rows,base);return `<h3>الحملات (${wrEsc(c)})</h3><table><tr>${cols.map(([l])=>`<th>${l}</th>`).join("")}</tr>${rows.map(r=>`<tr>${cols.map(([,f])=>`<td>${f(r)}</td>`).join("")}</tr>`).join("")}</table>`;}).join("");
  const dayTbl=(()=>{if(!daily.length)return "";const base=[["اليوم",r=>wrDate(r.date)],["المنصة",r=>wrEsc(r.platform)]];if(daily.some(r=>r.currency))base.push(["العملة",r=>wrEsc(r.currency||"")]);base.push(["الإنفاق",r=>wrN(r.spend,2)]);if(daily.some(r=>(+r.impressions||0)>0))base.push(["الظهور",r=>wrN(r.impressions)]);if(daily.some(r=>(+r.clicks||0)>0))base.push(["النقرات",r=>wrN(r.clicks)]);const cols=wrCols(daily,base);return `<h3>التفصيل اليومي</h3><table><tr>${cols.map(([l])=>`<th>${l}</th>`).join("")}</tr>${daily.map(r=>`<tr>${cols.map(([,f])=>`<td>${f(r)}</td>`).join("")}</tr>`).join("")}</table>`;})();
  const wk=wrWork(d);
  const work=wk.length?`<h3>ما تم للعميل هذا الأسبوع</h3><ul>${wk.map(f=>`<li>${wrEsc(f.text)}${f.images.length?'<div class="imgs">'+f.images.map(x=>'<img src="'+x+'" alt="">').join("")+'</div>':""}</li>`).join("")}</ul>`:`<h3>ما تم للعميل هذا الأسبوع</h3><p class="mut">لا توجد متابعات أو ملاحظات مسجلة لهذا الأسبوع.</p>`;
  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير أسبوعي - ${wrEsc(rep.client_name)}</title><style>
*{box-sizing:border-box}body{margin:0;font-family:Cairo,Tahoma,Arial,sans-serif;background:#F3F4F6;color:#111827}
.page{max-width:900px;margin:0 auto;background:#fff;display:flex;flex-direction:column}.bd{flex:1}.ft{margin-top:auto}.hd{background:${bg};color:${fg};padding:28px 32px;display:flex;align-items:center;justify-content:space-between;gap:16px;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.hd img{height:56px;max-width:180px;object-fit:contain}.hd h1{margin:0;font-size:24px}.hd .s{color:${ac};font-size:13px;margin-top:4px}
.bd{padding:24px 32px}h3{margin:22px 0 10px;font-size:16px;border-right:4px solid ${ac};padding-right:10px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.k{border:1px solid #E5E7EB;border-radius:10px;padding:10px;text-align:center}.kl{font-size:11px;color:#6B7280}.kv{font-size:17px;font-weight:800;margin-top:4px;direction:ltr}
table{width:100%;border-collapse:collapse;font-size:12px}th{background:${ac}33;text-align:right;padding:7px;-webkit-print-color-adjust:exact;print-color-adjust:exact}td{padding:7px;border-bottom:1px solid #E5E7EB}
ul{padding-right:18px;line-height:1.9;font-size:13px}.imgs{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px}.imgs img{max-width:300px;max-height:220px;border:1px solid #E5E7EB;border-radius:6px;break-inside:avoid}.mut{color:#6B7280;font-size:13px}.ft{background:${bg};color:${fg};padding:12px 32px;font-size:11px;text-align:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}
@media print{body{background:#fff}.page{max-width:none}}</style></head><body><div class="page"><div class="hd"><div><h1>${wrEsc(wrTitle(rep.client_name))}</h1><div class="s">التقرير الأسبوعي · ${wrDate(rep.week_start)} إلى ${wrDate(rep.week_end)}</div><div class="s" style="font-size:11px;opacity:.65">كل يوم محسوب بتوقيت الحساب الإعلاني</div><div class="s" style="font-size:11px;opacity:.65">كل يوم محسوب بتوقيت الحساب الإعلاني</div></div>${B&&B.logo?`<img src="${B.logo}" alt="">`:`<div class="s">${B?B.en:""}</div>`}</div><div class="bd">${kpis}${campTbl}${camps.length?dayTbl:""}${work}</div><div class="ft">${B?wrEsc(B.name)+" · "+B.en:"تقرير داخلي"}</div></div></body></html>`;
}

function MetaTab(){
  const [d,setD]=useState(null),[err,setErr]=useState(""),[days,setDays]=useState(14),[open,setOpen]=useState(null);
  useEffect(()=>{let ok=true;setD(null);setErr("");(async()=>{try{const r=await wmAuthFetch("https://jokdohhukkbrergfauwc.supabase.co/functions/v1/meta-daily?mode=overview&days="+days,{method:"POST"});const j=await r.json();if(!ok)return;if(j.error)setErr(j.error);else setD(j);}catch(e){if(ok)setErr("تعذر تحميل البيانات");}})();return()=>{ok=false;};},[days]);
  const n=(x,k=0)=>Number(x||0).toLocaleString("en-US",{maximumFractionDigits:k});
  const rows=d?(d.accounts||[]).map(a=>{const st=(d.stats||[]).filter(s=>s.ad_account_id===a.id);const t=st.reduce((o,s)=>{const m=s.metrics||{};o.spend+=+m.spend||0;o.impressions+=+m.impressions||0;o.clicks+=+m.clicks||0;o.purchases+=+m.conversion_purchases||0;o.revenue+=+m.conversion_purchases_value||0;o.messages+=+m.conversion_messages||0;return o;},{spend:0,impressions:0,clicks:0,purchases:0,revenue:0,messages:0});const camps={};st.forEach(s=>{const k=s.campaign_id;const m=s.metrics||{};const c=camps[k]=camps[k]||{name:s.campaign_name||k,spend:0,impressions:0,clicks:0,purchases:0,messages:0};c.spend+=+m.spend||0;c.impressions+=+m.impressions||0;c.clicks+=+m.clicks||0;c.purchases+=+m.conversion_purchases||0;c.messages+=+m.conversion_messages||0;});return{a,t,days:new Set(st.map(s=>s.stat_date)).size,camps:Object.values(camps).sort((x,y)=>y.spend-x.spend)};}):[];
  const withData=rows.filter(r=>r.days>0);
  const th={padding:"8px 10px",textAlign:"right",color:C.textM,fontSize:11,fontWeight:700,borderBottom:`1px solid ${C.border}`};const td={padding:"8px 10px",fontSize:12,color:C.text,borderBottom:`1px solid ${C.border}`};
  return(<div style={{direction:"rtl"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10,marginBottom:14}}>
      <div><div style={{color:C.text,fontSize:18,fontWeight:800}}>📘 Meta</div><div style={{color:C.textM,fontSize:12}}>للقراءة فقط · الأرقام اليومية من حسابات Meta المربوطة بعملاء · تتحدث تلقائيًا 05:50 و08:50</div></div>
      <div style={{display:"flex",gap:6}}>{[7,14,30].map(x=><button key={x} onClick={()=>setDays(x)} style={{padding:"6px 12px",borderRadius:9,border:`1px solid ${C.border}`,background:days===x?"#1877F2":"transparent",color:days===x?"#fff":C.text,fontFamily:"Cairo",fontSize:12,cursor:"pointer"}}>{x} يوم</button>)}</div>
    </div>
    {err&&<div style={{color:"#F87171",fontSize:13}}>{err}</div>}
    {!d&&!err&&<div style={{color:C.textM,fontSize:13}}>⏳ جارٍ التحميل...</div>}
    {d&&<>
      <div style={{color:C.textS,fontSize:12,marginBottom:10}}>{rows.length} حساب Meta · {rows.filter(r=>r.a.client_id).length} مربوط بعميل · {withData.length} عليه أرقام في آخر {days} يوم</div>
      <div style={{overflowX:"auto",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:14}}>
      <table style={{width:"100%",borderCollapse:"collapse"}}><thead><tr>{["الحساب","العميل","العملة","الإنفاق","الظهور","النقرات","المشتريات","الرسائل","تكلفة الرسالة","آخر تحديث"].map(h=><th key={h} style={th}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(r=><Fragment key={r.a.id}><tr onClick={()=>setOpen(open===r.a.id?null:r.a.id)} style={{cursor:r.camps.length?"pointer":"default"}}>
        <td style={{...td,fontWeight:700}}>{r.a.account_name||r.a.account_id}</td><td style={{...td,color:r.a.client?C.text:C.textM}}>{r.a.client||"غير مربوط"}</td><td style={td}>{r.a.currency||"-"}</td>
        <td style={td}>{r.days?n(r.t.spend,2):"-"}</td><td style={td}>{r.days?n(r.t.impressions):"-"}</td><td style={td}>{r.days?n(r.t.clicks):"-"}</td><td style={td}>{r.days?n(r.t.purchases):"-"}</td><td style={td}>{r.days&&r.t.messages>0?n(r.t.messages):"-"}</td><td style={td}>{r.days&&r.t.messages>0?n(r.t.spend/r.t.messages,2):"-"}</td>
        <td style={{...td,color:C.textM}}>{r.a.last_synced_at?new Date(r.a.last_synced_at).toLocaleString("en-GB",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"-"}</td></tr>
        {open===r.a.id&&r.camps.map(c=><tr key={c.name} style={{background:"rgba(255,255,255,0.03)"}}><td style={{...td,paddingRight:24,color:C.textS}} colSpan={3}>↳ {c.name}</td><td style={td}>{n(c.spend,2)}</td><td style={td}>{n(c.impressions)}</td><td style={td}>{n(c.clicks)}</td><td style={td}>{n(c.purchases)}</td><td style={td}>{c.messages>0?n(c.messages):""}</td><td style={td}>{c.messages>0?n(c.spend/c.messages,2):""}</td><td style={td}></td></tr>)}</Fragment>)}</tbody></table></div>
      <div style={{color:C.textM,fontSize:11,marginTop:8}}>الأيام المحسوبة: آخر {days} يوم منتهي. اضغط على الحساب لرؤية الحملات. الحسابات غير المربوطة لا تُسحب أرقامها.</div>
    </>}
  </div>);
}

function WeeklyReports({currentUser}){
  const [weeks,setWeeks]=useState([]);const [we,setWe]=useState("");const [rows,setRows]=useState([]);const [admin,setAdmin]=useState(false);
  const [loading,setLoading]=useState(true);const [err,setErr]=useState("");const [msg,setMsg]=useState("");const [q,setQ]=useState("");const [staff,setStaff]=useState("");const [view,setView]=useState(null);
  const flash=t=>{setMsg(t);setTimeout(()=>setMsg(""),3000);};
  const loadWeek=async(w)=>{setLoading(true);setErr("");try{const j=await wrCall({action:"list",week_end:w});setRows(j.rows||[]);setAdmin(j.admin);setWe(w);}catch(e){setErr(String(e.message||e));}setLoading(false);};
  const init=async(pick)=>{try{const j=await wrCall({action:"weeks"});setWeeks(j.weeks||[]);setAdmin(j.admin);const w=pick||(j.weeks&&j.weeks[0]&&j.weeks[0].week_end);if(w)await loadWeek(w);else setLoading(false);}catch(e){setErr(String(e.message||e));setLoading(false);}};
  useEffect(()=>{init();},[]);
  const generate=async()=>{setMsg("...جاري التوليد");try{const j=await wrCall({action:"generate"});flash(`✅ اتولّد ${j.generated} تقرير`);await init(j.week_end);}catch(e){flash("❌ "+(e.message||e));}};
  const download=(r)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([wrBuildHTML(r)],{type:"text/html;charset=utf-8"}));a.download=`weekly-${r.client_name.replace(/[^\w\u0600-\u06FF]+/g,"_")}-${r.week_end}.html`;a.click();};
  const printPDF=async(r)=>{flash("...جاري تجهيز الـ PDF");try{await wrMakePDF(r);flash("✅ تم تنزيل الـ PDF");}catch(e){flash("❌ تعذر إنشاء الـ PDF: "+(e.message||e));}};
  const makePPT=async(r)=>{flash("...جاري تجهيز الـ PowerPoint");try{await wrMakePPTX(r);flash("✅ تم تنزيل الـ PowerPoint");}catch(e){flash("❌ تعذر إنشاء الـ PowerPoint: "+(e.message||e));}};
  const waText=(r)=>{const t=wrTotals(wrActive(r.data.campaigns));const cur=wrActive(r.data.campaigns)[0]?.currency||"";return `التقرير الأسبوعي - ${r.client_name}\n${wrDate(r.week_start)} إلى ${wrDate(r.week_end)}\n`+(wrActive(r.data.campaigns).length?`الإنفاق: ${wrN(t.spend,2)} ${cur}\n${wrSummaryLine(r)}`:"")+`التفاصيل في ملف التقرير المرفق.`;};
  const csvAll=()=>{const esc=v=>{v=String(v??"");return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};const h=["العميل","الشركة","Media Buyer","Social","Account Manager","المنصة","الحملة","العملة","الإنفاق","الظهور","النقرات","Conversions","القيمة","عدد المتابعات"];const out=[];shown.forEach(r=>{const cs=wrActive(r.data.campaigns);if(!cs.length)out.push([r.client_name,r.company||"",r.mb||"",r.sm||"",r.am||"","","","","","","","","",(r.data.follow_ups||[]).length]);cs.forEach(c=>out.push([r.client_name,r.company||"",r.mb||"",r.sm||"",r.am||"",c.platform,c.name,c.currency,c.spend,c.impressions,c.clicks,c.purchases,c.revenue,(r.data.follow_ups||[]).length]));});
    const csv="\uFEFF"+[h,...out].map(r=>r.map(esc).join(",")).join("\r\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download=`weekly-reports-${we}.csv`;a.click();};
  const staffNames=useMemo(()=>{const s=new Set();rows.forEach(r=>[r.mb,r.sm,r.am].forEach(n=>n&&s.add(n)));return [...s].sort();},[rows]);
  const shown=rows.filter(r=>(!q||r.client_name.toLowerCase().includes(q.toLowerCase()))&&(!staff||[r.mb,r.sm,r.am].includes(staff)));
  const week=weeks.find(w=>w.week_end===we);
  const btn={padding:"7px 12px",borderRadius:9,background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,color:C.textS,fontSize:12,fontFamily:"Cairo",cursor:"pointer"};
  return(
    <div>
      <TB title="التقارير الأسبوعية 🗓️" sub={week?`الأسبوع ${wrDate(week.week_start)} إلى ${wrDate(week.week_end)} · ${rows.length} عميل · بتتولّد تلقائي كل خميس 9 الصبح`:"بتتولّد تلقائي كل خميس 9 الصبح بتوقيت القاهرة"}>
        {admin&&<Btn onClick={generate} style={{padding:"10px 16px"}}>🔄 توليد الآن</Btn>}
        <button onClick={csvAll} disabled={!shown.length} style={{...btn,padding:"10px 14px",fontSize:13}}>⬇️ تصدير الكل CSV</button>
      </TB>
      <div className="wm-page" style={{padding:"0 32px 40px"}}>
        {msg&&<div style={{position:"fixed",top:20,left:"50%",transform:"translateX(-50%)",background:C.bgModal,border:`1px solid ${C.borderH}`,color:C.text,padding:"10px 18px",borderRadius:12,zIndex:9999,fontSize:13}}>{msg}</div>}
        {err&&<Card s={{marginBottom:14,color:C.red,fontSize:13}}>تعذر التحميل: {err}</Card>}
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>{weeks.map(w=><button key={w.week_end} onClick={()=>loadWeek(w.week_end)} style={{padding:"8px 14px",borderRadius:20,border:`1px solid ${w.week_end===we?C.pink:C.border}`,background:w.week_end===we?"rgba(232,121,160,0.15)":"transparent",color:w.week_end===we?C.text:C.textS,fontFamily:"Cairo",fontSize:12,cursor:"pointer"}}>{wrDate(w.week_start)} ← {wrDate(w.week_end)}</button>)}</div>
        {!loading&&!weeks.length&&!err&&<Card s={{textAlign:"center",padding:"40px",color:C.textS,fontSize:13}}>لسه مفيش تقارير. أول تقرير تلقائي يوم الخميس 9 الصبح.{admin?" أو اضغط \"توليد الآن\".":""}</Card>}
        {loading&&<div style={{color:C.textS,fontSize:13,padding:20}}>...جاري التحميل</div>}
        {weeks.length>0&&<div style={{display:"flex",gap:10,marginBottom:14,alignItems:"center",flexWrap:"wrap"}}>
          <input value={q} onChange={e=>setQ(e.target.value)} placeholder="🔍 بحث باسم العميل" style={{flex:1,minWidth:180,padding:"9px 12px",borderRadius:10,background:C.bgCard,border:`1px solid ${C.border}`,color:C.text,fontFamily:"Cairo",fontSize:13,outline:"none"}}/>
          {admin&&<select value={staff} onChange={e=>setStaff(e.target.value)} style={{padding:"9px 12px",borderRadius:10,background:C.bgCard,border:`1px solid ${C.border}`,color:C.textS,fontFamily:"Cairo",fontSize:13}}><option value="">كل الفريق</option>{staffNames.map(n=><option key={n} value={n}>{n}</option>)}</select>}
          <span style={{color:C.textS,fontSize:12}}>{shown.length} تقرير{!admin?" (عملاءك بس)":""}</span></div>}
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(330px,1fr))",gap:12}}>
          {shown.map(r=>{const B=r.company?BRANDS[r.company]:null;const cs=wrActive(r.data.campaigns);const cur=wrByCur(cs);return(
            <Card key={r.id} s={{padding:0,overflow:"hidden"}}>
              <div style={{background:B?B.bg:"linear-gradient(135deg,#374151,#1F2937)",padding:"10px 14px",display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                <div style={{color:B?B.fg:"#fff",fontWeight:800,fontSize:13}}>{r.client_name}</div>
                <div style={{color:B?B.accent:"#9CA3AF",fontSize:10,letterSpacing:1,fontWeight:700}}>{B?B.en:"بدون شركة"}</div>
              </div>
              <div style={{padding:"12px 14px"}}>
                <div style={{color:C.textS,fontSize:11,marginBottom:8}}>👤 {[r.mb,r.sm,r.am].filter(Boolean).join(" · ")||"—"}</div>
                {cs.length?Object.entries(cur).map(([c,list])=>{const t=wrTotals(list);return <div key={c} style={{display:"flex",gap:14,fontSize:12,color:C.text,marginBottom:4,flexWrap:"wrap"}}><span>💸 {wrN(t.spend,2)} {c}</span>{t.purchases>0&&<span>🛒 {wrNf(t.purchases)}</span>}{t.revenue>0&&<span>💰 {wrN(t.revenue,2)}</span>}{t.messages>0&&<span>💬 {wrNf(t.messages)}</span>}</div>;}):<div style={{color:C.textM,fontSize:12}}>{(r.data.accounts||[]).length?"لا أرقام حملات هذا الأسبوع":"مفيش حساب إعلاني مربوط"}</div>}
                <div style={{color:C.textS,fontSize:11,margin:"6px 0 10px"}}>📝 {(r.data.follow_ups||[]).length} متابعة · {(r.data.notes||[]).length} ملاحظة · {(r.data.tasks||[]).length} مهمة</div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  <button style={btn} onClick={()=>setView(r)}>👁 عرض</button>
                  <button style={btn} onClick={()=>download(r)}>⬇️ تحميل</button>
                  <button style={btn} onClick={()=>printPDF(r)}>🖨 PDF</button>
                  <button style={btn} onClick={()=>makePPT(r)}>📊 PPT</button>
                  <a style={{...btn,textDecoration:"none"}} target="_blank" rel="noreferrer" href={"https://wa.me/?text="+encodeURIComponent(waText(r))}>💬 واتساب</a>
                </div>
              </div>
            </Card>);})}
        </div>
      </div>
      {view&&<div onClick={()=>setView(null)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:9998,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
        <div onClick={e=>e.stopPropagation()} style={{width:"min(940px,100%)",height:"90vh",background:"#fff",borderRadius:14,overflow:"hidden",display:"flex",flexDirection:"column"}}>
          <div style={{display:"flex",gap:8,padding:"8px 12px",background:C.bgModal}}><button style={btn} onClick={()=>download(view)}>⬇️ تحميل</button><button style={btn} onClick={()=>printPDF(view)}>🖨 PDF</button><button style={btn} onClick={()=>makePPT(view)}>📊 PPT</button><button style={{...btn,marginRight:"auto"}} onClick={()=>setView(null)}>✕ إغلاق</button></div>
          <iframe title="report" srcDoc={wrBuildHTML(view)} style={{flex:1,border:"none",width:"100%"}}/>
        </div></div>}
    </div>
  );
}

// ═══ CAMPAIGNS ════════════════════════════════════════════════════════════════
function AddCampaignModal({open,onClose,onAdd,clients,currentUser}){
  const myClients=currentUser?.role==="media_buyer"?clients.filter(c=>c.status==="active"&&c.mb===currentUser.id):clients.filter(c=>c.status==="active");
  const E={clientId:"",platform:"Meta",week:todayStr(),spend:"",clicks:"",impressions:"",purchases:"",purchaseValue:"",roas:"",ctr:"",cpm:"",cpc:"",checkout:"",addToCart:""};
  const [f,setF]=useState(E);const [err,setErr]=useState("");
  const sv=(k,v)=>setF(p=>({...p,[k]:v}));
  const autoRoas=f.spend&&f.purchaseValue?(+f.purchaseValue/+f.spend).toFixed(2):"";
  const sub=()=>{
    if(!f.clientId){setErr("Select client");return;}
    if(!f.spend){setErr("Enter at least the spend");return;}
    onAdd({...f,id:Date.now(),clientId:f.clientId,spend:+f.spend||0,clicks:+f.clicks||0,impressions:+f.impressions||0,purchases:+f.purchases||0,purchaseValue:+f.purchaseValue||0,roas:+(f.roas||autoRoas)||0,ctr:+f.ctr||0,cpm:+f.cpm||0,cpc:+f.cpc||0,checkout:+f.checkout||0,addToCart:+f.addToCart||0});
    setF(E);setErr("");onClose();
  };
  return(
    <Mdl open={open} onClose={()=>{setF(E);setErr("");onClose()}} title="📊 Add campaign data" width={560}>
      <div style={{background:`${C.purple}10`,border:`1px solid ${C.purple}25`,borderRadius:10,padding:"10px 14px",marginBottom:16,fontSize:12,color:C.textS}}>
        Enter the numbers directly from the ad platform dashboards: Meta Ads / TikTok Ads / Snapchat Ads / Google Ads
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12}}>
        <Sel label="Client" value={f.clientId} onChange={v=>sv("clientId",v)} opts={myClients.map(c=>({v:c.id,l:c.name}))} req/>
        <Sel label="Platform" value={f.platform} onChange={v=>sv("platform",v)} opts={PLATS.map(p=>({v:p,l:p}))} req/>
        <Inp label="Week start" value={f.week} onChange={v=>sv("week",v)} type="date" req mb={0}/>
      </div>
      <div style={{margin:"14px 0 10px",fontSize:12,fontWeight:600,color:C.textS,borderBottom:`1px solid ${C.border}`,paddingBottom:6}}>Performance numbers</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:10}}>
        <Inp label="💸 Spend (SAR)" value={f.spend} onChange={v=>sv("spend",v)} type="number" placeholder="5000" req mb={0}/>
        <Inp label="🖱️ Clicks" value={f.clicks} onChange={v=>sv("clicks",v)} type="number" placeholder="3000" mb={0}/>
        <Inp label="👁️ Impressions" value={f.impressions} onChange={v=>sv("impressions",v)} type="number" placeholder="350000" mb={0}/>
        <Inp label="🛒 Purchases" value={f.purchases} onChange={v=>sv("purchases",v)} type="number" placeholder="65" mb={0}/>
        <Inp label="💰 Purchase Value (SAR)" value={f.purchaseValue} onChange={v=>sv("purchaseValue",v)} type="number" placeholder="55000" mb={0}/>
        <Inp label="📈 ROAS (or automatic)" value={f.roas} onChange={v=>sv("roas",v)} type="number" placeholder={autoRoas||"3.5"} mb={0}/>
        <Inp label="CTR %" value={f.ctr} onChange={v=>sv("ctr",v)} type="number" placeholder="0.9" mb={0}/>
        <Inp label="CPM (SAR)" value={f.cpm} onChange={v=>sv("cpm",v)} type="number" placeholder="13" mb={0}/>
        <Inp label="CPC (SAR)" value={f.cpc} onChange={v=>sv("cpc",v)} type="number" placeholder="1.5" mb={0}/>
        <Inp label="Checkout" value={f.checkout} onChange={v=>sv("checkout",v)} type="number" placeholder="160" mb={0}/>
        <Inp label="Add to Cart" value={f.addToCart} onChange={v=>sv("addToCart",v)} type="number" placeholder="80" mb={0}/>
      </div>
      {autoRoas&&<div style={{marginTop:12,padding:"9px 14px",background:`${C.green}10`,border:`1px solid ${C.green}30`,borderRadius:10,display:"flex",justifyContent:"space-between"}}>
        <span style={{color:C.textS,fontSize:12}}>ROAS is calculated automatically from the numbers</span>
        <span style={{color:C.green,fontSize:15,fontWeight:800}}>{autoRoas}</span>
      </div>}
      {err&&<div style={{background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:10,padding:"10px 14px",marginTop:12,color:"#FCA5A5",fontSize:12}}>⚠️ {err}</div>}
      <div style={{display:"flex",gap:10,marginTop:14}}>
        <Btn onClick={sub} style={{flex:1,padding:13}}>✓ Save campaign</Btn>
        <button onClick={()=>{setF(E);setErr("");onClose()}} style={{padding:"12px 20px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:12,color:C.textS,fontSize:14,fontFamily:"Cairo",cursor:"pointer"}}>Cancel</button>
      </div>
    </Mdl>
  );
}

const PLATFORM_STATS_URL = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/platform-stats";
const STAT_METRICS = [["spend","Spend"],["impressions","Impressions"],["swipes","Swipes"],["video_views","Video views"],["conversion_purchases","Purchases"],["conversion_purchases_value","Purchase value"]];
function AccStats({a,auto}){
  const iso=(d)=>d.toISOString().slice(0,10);
  const [open,setOpen]=useState(!!auto);
  const [from,setFrom]=useState(iso(new Date(Date.now()-6*86400000)));
  const [to,setTo]=useState(iso(new Date()));
  const [sel,setSel]=useState(["spend","impressions","swipes"]);
  const [data,setData]=useState(null);
  const [err,setErr]=useState("");
  const [busy,setBusy]=useState(false);
  const load=async()=>{
    if(!sel.length){setErr("Select at least one metric");return;}
    setBusy(true);setErr("");
    try{
      const u=new URL(PLATFORM_STATS_URL);
      u.searchParams.set("accountId",a.id);u.searchParams.set("from",from);u.searchParams.set("to",to);u.searchParams.set("metrics",sel.join(","));
      const r=await wmAuthFetch(u.toString());const j=await r.json();
      if(!r.ok||j.error){setErr(j.error==="needs_reauth"||j.error==="no_connection"?"The account must be reconnected":j.error==="forbidden"?"You do not have access to this account":"Error fetching the numbers");setData(null);}
      else setData(j);
    }catch(e){setErr("Connection error");}
    setBusy(false);
  };
  useEffect(()=>{if(auto)load();},[]);
  const byCamp={};
  (data?.rows||[]).forEach(r=>{const k=r.campaign_id;if(!byCamp[k])byCamp[k]={name:r.campaign_name||k,status:r.campaign_status,m:{}};sel.forEach(x=>{byCamp[k].m[x]=(byCamp[k].m[x]||0)+Number(r.metrics?.[x]||0);});});
  (data?.campaigns||[]).forEach(c=>{if(!byCamp[c.id])byCamp[c.id]={name:c.name||c.id,status:c.status,m:{},noData:true};});const camps=Object.values(byCamp);
  const lbl=Object.fromEntries(STAT_METRICS);
  const inp={padding:"6px 8px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,color:C.text,fontSize:11,fontFamily:"Cairo",outline:"none"};
  return(
    <div style={{marginTop:10}}>
      <button onClick={()=>{const n=!open;setOpen(n);if(n&&!data)load();}} style={{padding:"6px 12px",borderRadius:9,background:`${C.blue}15`,border:`1px solid ${C.blue}35`,color:C.blue,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>{open?"Hide campaigns":"📈 Show campaigns and numbers"}</button>
      {open&&<div style={{marginTop:10}}>
        <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center",marginBottom:8}}>
          <input type="date" value={from} onChange={e=>setFrom(e.target.value)} style={inp}/>
          <input type="date" value={to} onChange={e=>setTo(e.target.value)} style={inp}/>
          {STAT_METRICS.map(([k,l])=><label key={k} style={{color:C.textS,fontSize:11,display:"flex",gap:4,alignItems:"center"}}><input type="checkbox" checked={sel.includes(k)} onChange={e=>setSel(e.target.checked?[...sel,k]:sel.filter(x=>x!==k))}/>{l}</label>)}
          <button onClick={load} disabled={busy} style={{padding:"6px 12px",borderRadius:9,background:C.blue,border:"none",color:"#fff",fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>{busy?"⏳":"Refresh"}</button>
        </div>
        {err&&<div style={{color:C.red,fontSize:11}}>{err}</div>}
        {data&&!camps.length&&<div style={{color:C.textM,fontSize:11}}>No campaigns in this account.</div>}
        {camps.length>0&&<div style={{overflowX:"auto"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:11,color:C.text}}>
          <thead><tr><th style={{textAlign:"right",padding:6}}>Campaign</th>{sel.map(k=><th key={k} style={{textAlign:"right",padding:6}}>{lbl[k]}{(k==="spend"||k==="conversion_purchases_value")?` (${data?.currency||"Unknown currency"})`:""}</th>)}</tr></thead>
          <tbody>{camps.map((c,i)=><tr key={i} style={{borderTop:`1px solid ${C.border}`}}><td style={{padding:6}}>{c.name}{c.status?` · ${c.status}`:""}{c.noData?" · no numbers in the period":""}</td>{sel.map(k=><td key={k} style={{padding:6}}>{c.noData?"—":(c.m[k]||0).toLocaleString("en-US",{maximumFractionDigits:2})}</td>)}</tr>)}</tbody>
        </table></div>}
        {data&&<div style={{color:C.textM,fontSize:10,marginTop:6}}>Last fetched: {new Date(data.fetched_at).toLocaleString("en-GB",{timeZone:"Africa/Cairo"})}{data.cached?" (cached, up to 5 minutes old)":""}</div>}
      </div>}
    </div>
  );
}

function BusinessesTab({adAccounts:adAccountsAll,clients,onLinkAccount,onConnectMeta,onConnectSnap,onSyncNow,onSyncRange,metaSyncing,isAdmin}){
  const [q,setQ]=useState(""),[pf,setPf]=useState("all");
  const adAccounts=adAccountsAll.filter(a=>(pf==="all"||a.platform===pf)&&(!q||(((a.account_name||"")+" "+a.account_id+" "+((clients.find(c=>c.id===a.client_id)||{}).name||"")).toLowerCase().includes(q.toLowerCase()))));
  const [rangeFrom,setRangeFrom]=useState("");
  const [rangeTo,setRangeTo]=useState("");
  const linked=adAccounts.filter(a=>a.client_id);
  const unlinked=adAccounts.filter(a=>!a.client_id);
  const linkedClientIds=new Set(linked.map(a=>a.client_id));
  const platIcon=(p)=>p==="Meta"?"📘":p==="Snapchat"?"👻":p==="TikTok"?"🎵":"📊";
  const AccRow=({a})=>{
    const client=clients.find(c=>c.id===a.client_id);
    const statusColor=a.status==="connected"?C.green:a.status==="error"?C.red:a.status==="paused"?C.orange:C.textM;
    const statusLabel=a.status==="connected"?"Connected":a.status==="error"?"Problem":a.status==="paused"?"Paused":"Not linked";
    return(
      <Card key={a.id} s={{marginBottom:10}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
          <div style={{flex:1,minWidth:180}}>
            <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:3}}>{platIcon(a.platform)} {a.account_name||a.account_id}</div>
            <div style={{color:C.textM,fontSize:11}}>{a.platform} · {a.account_id}</div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6,color:statusColor,fontSize:11,fontWeight:600}}>
            <span style={{width:7,height:7,borderRadius:"50%",background:statusColor,display:"inline-block"}}/>
            {statusLabel}
          </div>
          <input key={a.id+"|"+(a.client_id||"")} list="wm-clients-dl" defaultValue={client?client.name:""} placeholder="🔎 Search client to link..."
            onChange={e=>{const c=clients.find(x=>x.name===e.target.value);if(c&&c.id!==a.client_id)onLinkAccount(a.id,c.id);}}
            style={{padding:"8px 12px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:12,fontFamily:"Cairo",outline:"none",minWidth:200}}/>
          {a.client_id&&<button onClick={()=>onLinkAccount(a.id,null)} title="Unlink" style={{padding:"7px 10px",borderRadius:9,background:"transparent",border:`1px solid ${C.border}`,color:C.textS,fontSize:11,cursor:"pointer",fontFamily:"Cairo"}}>✕ Unlink</button>}
          {isAdmin && a.client_id && (
            <button onClick={()=>onSyncNow(a.id)} disabled={metaSyncing} title="Sync numbers now"
              style={{padding:"7px 12px",borderRadius:9,background:`${C.blue}15`,border:`1px solid ${C.blue}35`,color:C.blue,fontSize:11,fontWeight:600,cursor:metaSyncing?"not-allowed":"pointer",opacity:metaSyncing?0.6:1,fontFamily:"Cairo"}}>🔄 Sync</button>
          )}
        </div>
        {a.last_synced_at && <div style={{color:C.textM,fontSize:10,marginTop:8}}>Last sync: {fmtDate(a.last_synced_at)}</div>}
        {(a.client_id||isAdmin) && a.platform==="Snapchat" && <AccStats a={a}/>}
      </Card>
    );
  };
  return(
    <div>
      <datalist id="wm-clients-dl">{clients.map(c=><option key={c.id} value={c.name}/>)}</datalist>
      <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center",marginBottom:14}}>
        {[["all","All"],["Snapchat","👻 Snapchat"],["TikTok","🎵 TikTok"],["Meta","📘 Meta"]].map(([k,l])=><button key={k} onClick={()=>setPf(k)} style={{padding:"7px 14px",borderRadius:10,border:`1px solid ${C.border}`,background:pf===k?C.grad:"transparent",color:C.text,fontFamily:"Cairo",fontSize:12,cursor:"pointer"}}>{l}{k==="all"?` (${adAccountsAll.length})`:` (${adAccountsAll.filter(a=>a.platform===k).length})`}</button>)}
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="🔎 Search account or client..." style={{flex:1,minWidth:220,padding:"8px 14px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:12,fontFamily:"Cairo",outline:"none"}}/>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18,flexWrap:"wrap",gap:10}}>
        <div style={{color:C.textS,fontSize:12}}>
          {adAccounts.length===0 ? "No ad accounts connected yet." : `${linked.length} Linked · ${unlinked.length} No client`}
        </div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          <Btn onClick={onConnectMeta} disabled={metaSyncing}>{metaSyncing?"⏳ Working...":"📘 Connect Meta account"}</Btn>
          <Btn onClick={onConnectSnap} disabled={metaSyncing} color="linear-gradient(135deg,#FFFC00,#FFE600)" style={{color:"#111"}}>{metaSyncing?"⏳ Working...":"👻 Connect Snapchat account"}</Btn>
          {isAdmin && linked.length>0 && (
            <Btn onClick={()=>onSyncNow()} disabled={metaSyncing} color={`linear-gradient(135deg, ${C.blue}, #6366F1)`}>{metaSyncing?"⏳ Syncing...":"🔄 Sync all now"}</Btn>
          )}
        </div>
      </div>
      {isAdmin && linked.length>0 && (
        <Card s={{marginBottom:20,display:"flex",alignItems:"flex-end",gap:10,flexWrap:"wrap"}}>
          <div>
            <div style={{color:C.textS,fontSize:11,marginBottom:5}}>From date</div>
            <input type="date" value={rangeFrom} onChange={e=>setRangeFrom(e.target.value)}
              style={{padding:"8px 10px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:9,color:C.text,fontSize:12,fontFamily:"Cairo",outline:"none"}}/>
          </div>
          <div>
            <div style={{color:C.textS,fontSize:11,marginBottom:5}}>To date (optional)</div>
            <input type="date" value={rangeTo} onChange={e=>setRangeTo(e.target.value)}
              style={{padding:"8px 10px",background:C.bg,border:`1px solid ${C.border}`,borderRadius:9,color:C.text,fontSize:12,fontFamily:"Cairo",outline:"none"}}/>
          </div>
          <Btn onClick={()=>{ if(!rangeFrom){alert("Pick the start date first");return;} onSyncRange(rangeFrom, rangeTo||null); }} disabled={metaSyncing} color={`linear-gradient(135deg, ${C.orange}, #EA580C)`}>
            {metaSyncing?"⏳ Importing...":"📥 Import this whole period"}
          </Btn>
          <div style={{color:C.textM,fontSize:10,flexBasis:"100%"}}>This pulls every week from that date until now (or until the end date if set). It can take a while.</div>
        </Card>
      )}
      {adAccounts.length===0 && (
        <Card s={{textAlign:"center",padding:"60px"}}>
          <div style={{fontSize:40,marginBottom:12}}>🔗</div>
          <div style={{color:C.textS,fontSize:14,marginBottom:16}}>Connect a Meta or Snapchat account to import all businesses automatically</div>
        </Card>
      )}
      {unlinked.length>0 && <>
        <div style={{color:C.text,fontSize:13,fontWeight:700,marginBottom:10}}>Need a client link ({unlinked.length})</div>
        {unlinked.map(a=><AccRow key={a.id} a={a}/>)}
      </>}
      {linked.length>0 && <>
        <div style={{color:C.text,fontSize:13,fontWeight:700,margin:"18px 0 10px"}}>Linked to clients ({linked.length})</div>
        {linked.map(a=><AccRow key={a.id} a={a}/>)}
      </>}
    </div>
  );
}

const ACTIVE_CAMPAIGNS_URL = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/active-campaigns";
function ActiveCampaignsTab({clients,currentUser}){
  const [rows,setRows]=useState(null);const [err,setErr]=useState("");const [sp,setSp]=useState("all");const [sc,setSc]=useState("all");const [busy,setBusy]=useState("");
  const isAdmin=currentUser?.role==="admin";
  const load=async()=>{
    try{
      for(let i=0;i<60&&!window.__SB;i++)await new Promise(r=>setTimeout(r,100));
      const r=await window.__SB.from("campaign_list").select("campaign_id,name,status,platform,spend_7d,impressions_7d,clicks_7d,conversions_7d,currency,fetched_at,ad_account_id,ad_accounts(account_name,client_id,business_name)").order("spend_7d",{ascending:false,nullsFirst:false}).limit(3000);
      if(r.error)throw r.error;setRows(r.data||[]);setErr("");
    }catch(e){setErr("Could not load the campaigns");setRows([]);}
  };
  useEffect(()=>{load();const h=()=>load();window.addEventListener("wm-refresh",h);return()=>window.removeEventListener("wm-refresh",h);},[]);
  const refresh=async()=>{
    setBusy("Fetching from Snapchat...");
    try{for(const p of ["Snapchat","Meta"]){setBusy("Fetching from "+p+"...");const r=await wmAuthFetch(ACTIVE_CAMPAIGNS_URL+"?platform="+p,{method:"POST"});if(!r.ok)throw new Error("x");const j=await r.json();if(p==="Meta"&&j.errors&&j.errors.no_valid_meta_token){setErr("The Meta connection expired. Reconnect it from the Businesses tab (Connect Meta account).");setBusy("");await load();return;}}setErr("");}catch(e){setErr("Refresh failed or timed out. Try again.");}
    setBusy("");await load();
  };
  const cname=(id)=>(clients||[]).find(c=>String(c.id)===String(id))?.name||"No client";
  const all=rows||[];
  const shown=all.filter(r=>(sp==="all"||r.platform===sp)&&(sc==="all"||(sc==="none"?!r.ad_accounts?.client_id:String(r.ad_accounts?.client_id)===String(sc))));
  const fetched=all.reduce((m,r)=>r.fetched_at&&(!m||r.fetched_at<m)?r.fetched_at:m,null);
  const sel={padding:"9px 14px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:12,fontFamily:"Cairo",outline:"none"};
  const clientIds=[...new Set(all.map(r=>r.ad_accounts?.client_id).filter(Boolean))];
  return(
    <div>
      <div style={{display:"flex",gap:10,marginBottom:14,flexWrap:"wrap",alignItems:"center",direction:"ltr"}}>
        <select value={sp} onChange={e=>setSp(e.target.value)} style={sel}><option value="all">All platforms</option><option value="Snapchat">Snapchat</option><option value="Meta">Meta</option><option value="TikTok">TikTok</option></select>
        <select value={sc} onChange={e=>setSc(e.target.value)} style={sel}><option value="all">All clients</option><option value="none">No client</option>{clientIds.map(id=><option key={id} value={id}>{cname(id)}</option>)}</select>
        <span style={{color:C.textS,fontSize:12}}>{shown.length} active campaigns</span>
        {isAdmin&&<Btn onClick={refresh} disabled={!!busy}>{busy||"⟳ Refresh now"}</Btn>}
      </div>
      <div style={{color:C.textM,fontSize:11,marginBottom:12,direction:"ltr"}}>Only campaigns that are active on the platform. All numbers are the last 7 days, in each account's own currency. TikTok updates hourly, other platforms daily{fetched?` · oldest data: ${new Date(fetched).toLocaleString("en-GB",{timeZone:"Africa/Cairo"})} (Cairo)`:""}.</div>
      {err&&<div style={{color:C.red,fontSize:12,marginBottom:10}}>{err}</div>}
      {["Snapchat","Meta","TikTok"].map(pl=>{const t=all.filter(r=>r.platform===pl).reduce((m,r)=>r.fetched_at&&(!m||r.fetched_at>m)?r.fetched_at:m,null);if(rows===null||!t||Date.now()-new Date(t).getTime()<36*3600*1000)return null;return <div key={pl} style={{padding:"10px 14px",marginBottom:10,borderRadius:10,background:`${C.orange}15`,border:`1px solid ${C.orange}40`,color:C.orange,fontSize:12,direction:"ltr"}}>⚠ {pl} data is out of date (last updated {new Date(t).toLocaleString("en-GB",{timeZone:"Africa/Cairo"})} Cairo).{pl==="Meta"?" The Meta connection probably expired: reconnect it from the Businesses tab (Connect Meta account).":pl==="TikTok"?" TikTok numbers come from the hourly Ads Manager pull.":" Check the Snapchat connection in the Businesses tab."}</div>;})}
      {rows===null?<Card s={{textAlign:"center",padding:"40px",color:C.textS}}>Loading...</Card>
      :shown.length===0?<Card s={{textAlign:"center",padding:"40px",color:C.textS}}>No active campaigns found.</Card>
      :<Card s={{padding:0,overflow:"hidden"}}><div style={{overflowX:"auto",direction:"ltr"}}><table style={{width:"100%",borderCollapse:"collapse",fontSize:12,color:C.text}}>
        <thead><tr style={{color:C.textM,textAlign:"left",fontSize:11}}>{["Platform","Campaign","Ad account","Client","Spend (7d)","Impr. (7d)","Clicks (7d)","CTR","Conv. (7d)","Cost/conv"].map(h=><th key={h} style={{padding:"12px 14px",borderBottom:`1px solid ${C.border}`,fontWeight:700}}>{h}</th>)}</tr></thead>
        <tbody>{shown.map(r=>(<tr key={r.ad_account_id+r.campaign_id}>
          <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`}}><PT name={r.platform}/></td>
          <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,fontWeight:700}}>{r.name||r.campaign_id}</td>
          <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,color:C.textS}}>{r.ad_accounts?.account_name||"—"}</td>
          <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,color:r.ad_accounts?.client_id?C.text:C.textM}}>{r.ad_accounts?.client_id?cname(r.ad_accounts.client_id):"No client"}</td>
          <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,color:C.orange,fontWeight:700}}>{r.spend_7d===null||r.spend_7d===undefined?"—":`${Number(r.spend_7d).toLocaleString("en-US",{maximumFractionDigits:2})} ${r.currency||""}`}</td>
          <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,color:C.text}}>{r.impressions_7d===null||r.impressions_7d===undefined?"—":Number(r.impressions_7d).toLocaleString("en-US")}</td>
          <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,color:C.text}}>{r.clicks_7d===null||r.clicks_7d===undefined?"—":Number(r.clicks_7d).toLocaleString("en-US")}</td>
          <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,color:C.text}}>{r.impressions_7d>0&&r.clicks_7d!=null?`${(r.clicks_7d/r.impressions_7d*100).toFixed(2)}%`:"—"}</td>
          <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,color:C.text}}>{r.conversions_7d===null||r.conversions_7d===undefined?"—":Number(r.conversions_7d).toLocaleString("en-US")}</td>
          <td style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,color:C.text}}>{r.conversions_7d>0&&r.spend_7d!=null?`${(r.spend_7d/r.conversions_7d).toLocaleString("en-US",{maximumFractionDigits:2})} ${r.currency||""}`:"—"}</td>
        </tr>))}</tbody></table></div></Card>}
    </div>
  );
}

function Campaigns({campaigns,setCampaigns,clients,users,currentUser,adAccounts=[],onLinkAccount,onConnectMeta,onConnectSnap,onSyncNow,onSyncRange,metaSyncing,tab,setTab}){
  const [addOpen,setAddOpen]=useState(false);
  const [sc,setSc]=useState("all");const [sp,setSp]=useState("all");
  const myClients=currentUser?.role==="media_buyer"?clients.filter(c=>c.mb===currentUser.id):clients;
  const filtered=campaigns.filter(c=>{
    if(!myClients.find(cl=>cl.id===c.clientId))return false;
    if(sc!=="all"&&String(c.clientId)!==String(sc))return false;
    if(sp!=="all"&&c.platform!==sp)return false;
    return true;
  });
  return(
    <div>
      <AddCampaignModal open={addOpen} onClose={()=>setAddOpen(false)} onAdd={c=>setCampaigns(p=>[...p,c])} clients={clients} currentUser={currentUser}/>
      <TB title="Campaigns & Performance 📊" sub="Campaign numbers across all platforms">
        {tab==="data" && currentUser?.role==="admin" && <Btn onClick={()=>setAddOpen(true)}>+ Add campaign data</Btn>}
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"flex",gap:8,marginBottom:20}}>
          {[["active","🟢 Active campaigns"],["data","📊 Weekly data"],["businesses","🔗 Businesses"]].map(([id,label])=>(
            <button key={id} onClick={()=>setTab(id)} style={{padding:"9px 18px",borderRadius:10,background:tab===id?`${C.pink}18`:"transparent",border:tab===id?`1px solid ${C.pink}33`:`1px solid ${C.border}`,color:tab===id?C.pink:C.textS,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>{label}</button>
          ))}
        </div>
        {tab==="businesses" && <BusinessesTab adAccounts={adAccounts} clients={clients} onLinkAccount={onLinkAccount} onConnectMeta={onConnectMeta} onConnectSnap={onConnectSnap} onSyncNow={onSyncNow} onSyncRange={onSyncRange} metaSyncing={metaSyncing} isAdmin={currentUser?.role==="admin"}/>}
        {tab==="active" && <ActiveCampaignsTab clients={clients} currentUser={currentUser}/>}
        {tab==="data" && <>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:14,marginBottom:22}}>
          <StC label="Total spend" value={`${(filtered.reduce((s,c)=>s+c.spend,0)/1000).toFixed(0)}k SAR`} icon="💸" color={C.orange}/>
          <StC label="Average ROAS" value={(filtered.length?filtered.reduce((s,c)=>s+c.roas,0)/filtered.length:0).toFixed(1)} icon="📈" color={C.green}/>
          <StC label="Total sales" value={`${(filtered.reduce((s,c)=>s+(c.purchaseValue||0),0)/1000).toFixed(0)}k SAR`} icon="🛒" color={C.purple}/>
          <StC label="Total purchases" value={filtered.reduce((s,c)=>s+(c.purchases||0),0)} icon="✅" color={C.blue}/>
        </div>
        <div style={{display:"flex",gap:10,marginBottom:18}}>
          <select value={sc} onChange={e=>setSc(e.target.value)} style={{padding:"9px 14px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:12,fontFamily:"Cairo",outline:"none"}}>
            <option value="all">All clients</option>
            {myClients.filter(c=>c.status==="active").map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={sp} onChange={e=>setSp(e.target.value)} style={{padding:"9px 14px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:12,fontFamily:"Cairo",outline:"none"}}>
            <option value="all">All platforms</option>
            {PLATS.map(p=><option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        {filtered.length===0
          ?<Card s={{textAlign:"center",padding:"60px"}}><div style={{fontSize:40,marginBottom:12}}>📊</div><div style={{color:C.textS,fontSize:14,marginBottom:16}}>No campaigns yet.{currentUser?.role==="admin"?" Add the first one.":""}</div>{currentUser?.role==="admin"&&<Btn onClick={()=>setAddOpen(true)}>+ Add campaign data</Btn>}</Card>
          :filtered.map(camp=>{
            const client=clients.find(c=>c.id===camp.clientId);
            return(<Card key={camp.id} s={{marginBottom:12}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <PT name={camp.platform}/>
                  <div style={{color:C.text,fontSize:14,fontWeight:700}}>{client?.name||"—"}</div>
                  <div style={{color:C.textM,fontSize:12}}>{fmtDate(camp.week)}</div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <span style={{color:(camp.roas||0)>=3?C.green:C.orange,fontSize:18,fontWeight:800}}>ROAS {camp.roas||"—"}</span>
                  {currentUser?.role==="admin"&&<DelBtn title="حذف" label="🗑" style={{padding:"4px 10px",borderRadius:7,background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.2)",color:C.red,fontSize:11,cursor:"pointer",fontFamily:"Cairo"}} onConfirm={()=>setCampaigns(p=>p.filter(x=>x.id!==camp.id))}/>}
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(120px,1fr))",gap:8}}>
                {(()=>{const sp=camp.spend,im=camp.impressions,ck=camp.clicks,pu=camp.purchases,pv=camp.purchaseValue;const has=(v)=>v!==null&&v!==undefined&&v!==""&&isFinite(Number(v));const rr=(a,b,k=1)=>(has(a)&&has(b)&&Number(b)>0)?Number(a)/Number(b)*k:null;const f=(v,d=0,suf="")=>(v===null||v===undefined||!isFinite(v))?"—":Number(v).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d})+suf;
                return [["Spend",f(has(sp)?Number(sp):null,0," SAR"),C.orange],["Impressions",f(has(im)?Number(im):null),C.purple],["Clicks",f(has(ck)?Number(ck):null),C.blue],["CTR",f(has(camp.ctr)?Number(camp.ctr):rr(ck,im,100),2,"%"),C.teal],["CPC",f(rr(sp,ck),2),C.blue],["CPM",f(rr(sp,im,1000),2),C.purple],["Purchases",f(has(pu)?Number(pu):null),C.green],["Revenue",f(has(pv)?Number(pv):null,0," SAR"),C.pink],["CPA",f(rr(sp,pu),2),C.orange],["AOV",f(rr(pv,pu),2),C.pink],["ROAS",f(has(camp.roas)?Number(camp.roas):rr(pv,sp),2,"x"),(camp.roas||0)>=3?C.green:C.orange]];})().map(([l,v,co])=>(
                  <div key={l} style={{padding:"10px 10px",background:"rgba(255,255,255,0.03)",border:`1px solid ${C.border}`,borderRadius:10,direction:"ltr",textAlign:"left"}}>
                    <div style={{color:C.textM,fontSize:10,letterSpacing:0.5,textTransform:"uppercase",marginBottom:4}}>{l}</div>
                    <div style={{color:co,fontSize:15,fontWeight:800}}>{v}</div>
                  </div>
                ))}
              </div>
            </Card>);
          })
        }
        </>}
      </div>
    </div>
  );
}



// ═══ TASKS ════════════════════════════════════════════════════════════════════
function Tasks({tasks,setTasks,clients,users,currentUser}){
  const [filter,setFilter]=useState("all");const [addOpen,setAddOpen]=useState(false);
  const [f,setF]=useState({title:"",assignedTo:"",clientId:"",due:"",priority:"medium",notes:""});
  const [err,setErr]=useState("");const sf=(k,v)=>setF(p=>({...p,[k]:v}));
  const filtered=tasks.filter(t=>filter==="all"||(filter==="late"?wmTaskLate(t):t.status===filter));
  const TSC={pending:C.orange,done:C.green,late:C.red,inprogress:C.blue};
  const TSL={pending:"قيد الانتهاء",done:"مكتملة",late:"متأخرة",inprogress:"جارية"};
  const add=()=>{
    if(!f.title.trim()||!f.assignedTo||!f.due){setErr("أكمل الحقول المطلوبة");return;}
    setTasks(p=>[...p,{...f,id:Date.now(),assignedTo:f.assignedTo,clientId:f.clientId||null,status:"pending"}]);
    setF({title:"",assignedTo:"",clientId:"",due:"",priority:"medium",notes:""});setErr("");setAddOpen(false);
  };
  return(
    <div>
      <Mdl open={addOpen} onClose={()=>{setAddOpen(false);setErr("")}} title="➕ إضافة مهمة" width={460}>
        <Inp label="عنوان المهمة" value={f.title} onChange={v=>sf("title",v)} req placeholder="مثال: رفع تقرير أسبوعي"/>
        <Sel label="المسؤول" value={f.assignedTo} onChange={v=>sf("assignedTo",v)} opts={users.filter(u=>u.role!=="admin").map(u=>({v:u.id,l:`${u.name} (${RL[u.role]})`}))} req/>
        <Sel label="العميل" value={f.clientId} onChange={v=>sf("clientId",v)} opts={clients.filter(c=>c.status==="active").map(c=>({v:c.id,l:c.name}))} ph="غير مرتبط"/>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}><Inp label="تاريخ التسليم" value={f.due} onChange={v=>sf("due",v)} type="date" req mb={0}/><Sel label="الأولوية" value={f.priority} onChange={v=>sf("priority",v)} opts={[{v:"high",l:"عالية 🔴"},{v:"medium",l:"متوسطة 🟡"},{v:"low",l:"منخفضة 🟢"}]} mb={0}/></div>
        {err&&<div style={{background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:10,padding:"10px 14px",marginTop:14,marginBottom:0,color:"#FCA5A5",fontSize:12}}>⚠️ {err}</div>}
        <div style={{display:"flex",gap:10,marginTop:14}}><Btn onClick={add} style={{flex:1,padding:13}}>✓ إضافة</Btn><button onClick={()=>setAddOpen(false)} style={{padding:"12px 20px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:12,color:C.textS,fontSize:14,fontFamily:"Cairo",cursor:"pointer"}}>إلغاء</button></div>
      </Mdl>
      <TB title="المهام اليومية ✅" sub={`${tasks.length} إجمالي · ${tasks.filter(wmTaskLate).length} متأخرة`}>
        <Btn onClick={()=>setAddOpen(true)}>+ إضافة مهمة</Btn>
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:14,marginBottom:22}}>
          {[["قيد الانتظار",tasks.filter(t=>t.status==="pending").length,C.orange,"⏳"],["جارية",tasks.filter(t=>t.status==="inprogress").length,C.blue,"🔄"],["مكتملة",tasks.filter(t=>t.status==="done").length,C.green,"✅"],["متأخرة",tasks.filter(wmTaskLate).length,C.red,"🚨"]].map(([l,v,co,ic])=><StC key={l} label={l} value={v} icon={ic} color={co}/>)}
        </div>
        <div style={{display:"flex",gap:8,marginBottom:16}}>{["all","pending","inprogress","done","late"].map(s=><button key={s} onClick={()=>setFilter(s)} style={{padding:"8px 14px",borderRadius:20,fontFamily:"Cairo",fontSize:12,cursor:"pointer",border:"1px solid",background:filter===s?`${C.pink}18`:C.bgCard,color:filter===s?C.pink:C.textS,borderColor:filter===s?`${C.pink}44`:C.border}}>{s==="all"?"الكل":TSL[s]}</button>)}</div>
        {filtered.map(t=>{
          const member=users.find(u=>u.id===t.assignedTo);const client=clients.find(c=>c.id===t.clientId);
          const isLate=wmTaskLate(t);
          const priC={high:C.red,medium:C.orange,low:C.green}[t.priority];
          return(<Card key={t.id} s={{marginBottom:10,padding:"13px 16px"}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:4,height:36,borderRadius:2,background:isLate?C.red:TSC[t.status]||C.orange,flexShrink:0}}/>
              <div style={{flex:1}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}><div style={{color:C.text,fontSize:13,fontWeight:700}}>{t.title}</div>{client&&<Bdg label={client.name} color={C.blue} dot={false}/>}<span style={{fontSize:10,padding:"2px 6px",borderRadius:4,background:`${priC}18`,color:priC,fontWeight:600}}>{t.priority==="high"?"عالية":t.priority==="medium"?"متوسطة":"منخفضة"}</span></div>
                <div style={{display:"flex",gap:10,alignItems:"center"}}>{member&&<div style={{display:"flex",alignItems:"center",gap:5}}><Av text={member.avatar} img={member.avatarUrl} color={RC[member.role]} size={18}/><span style={{color:C.textS,fontSize:11}}>{member.name}</span></div>}<span style={{color:isLate?C.red:C.textM,fontSize:11}}>⏰ {fmtDate(t.due)}</span></div>
              </div>
              <div style={{display:"flex",gap:6}}>
                {t.status!=="done"&&<button onClick={()=>setTasks(p=>p.map(x=>x.id===t.id?{...x,status:"done"}:x))} style={{padding:"6px 12px",borderRadius:8,background:`${C.green}18`,border:`1px solid ${C.green}33`,color:C.green,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>✓ إنجاز</button>}
                <DelBtn title="حذف" label="🗑" style={{padding:"6px 10px",borderRadius:8,background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.2)",color:C.red,fontSize:11,cursor:"pointer",fontFamily:"Cairo"}} onConfirm={()=>setTasks(p=>p.filter(x=>x.id!==t.id))}/>
              </div>
            </div>
          </Card>);
        })}
        {filtered.length===0&&<Card s={{textAlign:"center",padding:"50px"}}><div style={{fontSize:32,marginBottom:8}}>✅</div><div style={{color:C.textS,fontSize:14}}>لا توجد مهام بهذا الفلتر</div></Card>}
      </div>
    </div>
  );
}

// ═══ REPORTS ════════════════════════════════════════════════════════════════
function Reports({clients,campaigns,users}){
  const [selMonth,setSelMonth]=useState("all");
  const active=clients.filter(c=>c.status==="active");
  const months=["2025-05","2025-04","2025-03","2025-02","2025-01"];

  // Export all reports to Excel CSV
  const exportExcel=()=>{
    const rows=[["العميل","Media Buyer","المنصة","الإنفاق SAR","المبيعات SAR","ROAS","Clicks","Impressions","CTR%","Purchases","الأسبوع"]];
    campaigns.forEach(camp=>{
      const client=clients.find(c=>c.id===camp.clientId);
      const mb=users.find(u=>u.id===client?.mb);
      rows.push([client?.name||"",mb?.name||"",camp.platform,camp.spend,camp.purchaseValue||0,camp.roas,camp.clicks,camp.impressions,camp.ctr,camp.purchases,camp.week]);
    });
    const csv="\uFEFF"+rows.map(r=>r.join(",")).join("\n");
    const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download=`وميض_تقارير_${new Date().toLocaleDateString("ar")}.csv`;a.click();
    URL.revokeObjectURL(url);
  };

  return(
    <div>
      <TB title="التقارير 📋" sub="تقارير تلقائية — PDF وإكسيل">
        <button onClick={exportExcel} style={{display:"flex",alignItems:"center",gap:7,padding:"9px 16px",background:"rgba(52,211,153,0.15)",border:`1px solid ${C.green}44`,borderRadius:12,color:C.green,fontSize:13,fontWeight:700,fontFamily:"Cairo",cursor:"pointer"}}>
          📊 تصدير Excel
        </button>
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:14,marginBottom:22}}>
          <StC label="الإنفاق الكلي" value={`${(campaigns.reduce((s,c)=>s+c.spend,0)/1000).toFixed(0)}k SAR`} icon="💸" color={C.orange}/>
          <StC label="إجمالي المبيعات" value={`${(campaigns.reduce((s,c)=>s+(c.purchaseValue||0),0)/1000).toFixed(0)}k SAR`} icon="🛒" color={C.green}/>
          <StC label="متوسط ROAS" value={(campaigns.length?campaigns.reduce((s,c)=>s+c.roas,0)/campaigns.length:0).toFixed(1)} icon="📈" color={C.purple}/>
        </div>
        {active.map(client=>{
          const campData=campaigns.filter(c=>c.clientId===client.id);if(!campData.length)return null;
          const totalSpend=campData.reduce((s,c)=>s+c.spend,0);
          const totalSales=campData.reduce((s,c)=>s+(c.purchaseValue||0),0);
          const avgROAS=(campData.reduce((s,c)=>s+c.roas,0)/campData.length).toFixed(1);
          const mb=users.find(u=>u.id===client.mb);
          return(<Card key={client.id} s={{marginBottom:14}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:40,height:40,borderRadius:11,background:`${C.purple}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>🏪</div>
                <div><div style={{color:C.text,fontSize:14,fontWeight:700}}>{client.name}</div><div style={{color:C.textS,fontSize:12}}>{mb?.name}</div></div>
              </div>
              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                <div style={{color:avgROAS>=3?C.green:C.orange,fontSize:18,fontWeight:800}}>ROAS {avgROAS}</div>
                <button onClick={()=>generatePDF(client,campaigns,users)} style={{display:"flex",alignItems:"center",gap:6,padding:"8px 14px",background:C.grad,border:"none",borderRadius:10,color:"white",fontSize:12,fontWeight:700,fontFamily:"Cairo",cursor:"pointer"}}>📥 PDF</button>
                <button onClick={()=>{
                  const campRows=[["المنصة","الإنفاق SAR","المبيعات SAR","ROAS","Clicks","Impressions","CTR%","Purchases"]];
                  campData.forEach(c=>campRows.push([c.platform,c.spend,c.purchaseValue||0,c.roas,c.clicks,c.impressions,c.ctr,c.purchases]));
                  const csv="\uFEFF"+campRows.map(r=>r.join(",")).join("\n");
                  const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});
                  const url=URL.createObjectURL(blob);
                  const a=document.createElement("a");a.href=url;a.download=`${client.name}_تقرير.csv`;a.click();
                  URL.revokeObjectURL(url);
                }} style={{display:"flex",alignItems:"center",gap:6,padding:"8px 14px",background:`${C.green}18`,border:`1px solid ${C.green}33`,borderRadius:10,color:C.green,fontSize:12,fontWeight:700,fontFamily:"Cairo",cursor:"pointer"}}>📊 Excel</button>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10,marginBottom:12}}>
              {[["الإنفاق",`${totalSpend.toLocaleString()} SAR`,C.orange],["المبيعات",`${totalSales.toLocaleString()} SAR`,C.green],["الطلبات",campData.reduce((s,c)=>s+c.purchases,0),C.blue],["الحملات",campData.length,C.purple]].map(([l,v,co])=>(
                <div key={l} style={{textAlign:"center",padding:"10px",background:"rgba(255,255,255,0.03)",borderRadius:10}}><div style={{color:co,fontSize:15,fontWeight:800,marginBottom:2}}>{v}</div><div style={{color:C.textM,fontSize:11}}>{l}</div></div>
              ))}
            </div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {campData.map(c=><div key={c.id} style={{display:"flex",alignItems:"center",gap:6,padding:"4px 10px",background:"rgba(255,255,255,0.03)",borderRadius:7}}><PT name={c.platform}/><span style={{color:c.roas>=3?C.green:C.orange,fontSize:11,fontWeight:700}}>ROAS {c.roas}</span></div>)}
            </div>
          </Card>);
        })}
      </div>
    </div>
  );
}

// ═══ PAYROLL ═════════════════════════════════════════════════════════════════
function Payroll({users,clients,payroll,setPayroll}){
  const team=users.filter(u=>u.role!=="admin");
  const [editId,setEditId]=useState(null);
  const [editOpen,setEditOpen]=useState(false);
  const [f,setF]=useState({base:"",commission:"",bonus:"",deductions:"",note:""});
  const sf=(k,v)=>setF(p=>({...p,[k]:v}));

  const getRow=(uid)=>payroll.find(p=>p.userId===uid)||{base:0,commission:0,bonus:0,deductions:0,note:""};

  const openEdit=(u)=>{
    const r=getRow(u.id);
    setF({base:r.base||"",commission:r.commission||"",bonus:r.bonus||"",deductions:r.deductions||"",note:r.note||""});
    setEditId(u.id);setEditOpen(true);
  };

  const saveRow=()=>{
    setPayroll(p=>{
      const exists=p.find(x=>x.userId===editId);
      const row={userId:editId,base:+f.base||0,commission:+f.commission||0,bonus:+f.bonus||0,deductions:+f.deductions||0,note:f.note,month:"2025-05"};
      return exists?p.map(x=>x.userId===editId?row:x):[...p,row];
    });
    setEditOpen(false);
  };

  const exportPayroll=()=>{
    const rows=[["الموظف","الدور","الراتب الأساسي","الكوميشن","البونص","الخصومات","الصافي","ملاحظة","الشهر"]];
    team.forEach(u=>{
      const r=getRow(u.id);
      const net=(r.base||0)+(r.commission||0)+(r.bonus||0)-(r.deductions||0);
      rows.push([u.name,RL[u.role],r.base||0,r.commission||0,r.bonus||0,r.deductions||0,net,r.note||"","مايو 2025"]);
    });
    const csv="\uFEFF"+rows.map(r=>r.join(",")).join("\n");
    const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download="وميض_رواتب_مايو2025.csv";a.click();
    URL.revokeObjectURL(url);
  };

  const printPayroll=()=>{
    const today=new Date().toLocaleDateString("ar-EG");
    const html=`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>كشف رواتب وميض</title>
    <style>@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');*{box-sizing:border-box;margin:0;padding:0}body{font-family:Cairo,sans-serif;padding:32px;color:#111}
    .header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #E879A0;padding-bottom:16px;margin-bottom:24px}
    .logo{font-size:24px;font-weight:900;background:linear-gradient(135deg,#E879A0,#7B6FE0);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
    table{width:100%;border-collapse:collapse;margin-top:16px}th{background:#f8f9ff;padding:10px 14px;text-align:right;font-size:12px;color:#555;border:1px solid #e8eaf6}td{padding:10px 14px;border:1px solid #e8eaf6;font-size:13px}
    .total{background:#f0fdf4;font-weight:700;color:#16a34a}.footer{margin-top:24px;text-align:center;color:#999;font-size:11px}</style></head><body>
    <div class="header"><div class="logo">وميض — كشف رواتب</div><div style="text-align:left;color:#666;font-size:13px">مايو 2025 · ${today}</div></div>
    <table><thead><tr><th>الموظف</th><th>الدور</th><th>الأساسي</th><th>الكوميشن</th><th>البونص</th><th>الخصومات</th><th>الصافي</th><th>ملاحظة</th></tr></thead><tbody>
    ${team.map(u=>{const r=getRow(u.id);const net=(r.base||0)+(r.commission||0)+(r.bonus||0)-(r.deductions||0);
    return`<tr><td><strong>${u.name}</strong></td><td>${RL[u.role]}</td><td>${(r.base||0).toLocaleString()} SAR</td><td style="color:#16a34a">+${(r.commission||0).toLocaleString()}</td><td style="color:#2563eb">+${(r.bonus||0).toLocaleString()}</td><td style="color:#dc2626">-${(r.deductions||0).toLocaleString()}</td><td class="total">${net.toLocaleString()} SAR</td><td style="color:#666;font-size:12px">${r.note||""}</td></tr>`;}).join("")}
    <tr style="background:#fdf4ff;font-weight:700"><td colspan="6" style="text-align:left">الإجمالي الكلي</td><td style="color:#7B6FE0;font-size:15px">${team.reduce((s,u)=>{const r=getRow(u.id);return s+(r.base||0)+(r.commission||0)+(r.bonus||0)-(r.deductions||0);},0).toLocaleString()} SAR</td><td></td></tr>
    </tbody></table><div class="footer">سري للغاية — وميض للتسويق الرقمي · ${today}</div></body></html>`;
    const win=window.open("","_blank");if(win){win.document.write(html);win.document.close();setTimeout(()=>win.print(),600);}
  };

  const totalNet=team.reduce((s,u)=>{const r=getRow(u.id);return s+(r.base||0)+(r.commission||0)+(r.bonus||0)-(r.deductions||0);},0);

  return(
    <div>
      <Mdl open={editOpen} onClose={()=>setEditOpen(false)} title="✏️ تعديل راتب الموظف" width={440}>
        <div style={{background:"rgba(255,255,255,0.03)",borderRadius:10,padding:"10px 14px",marginBottom:16}}>
          <div style={{color:C.text,fontSize:13,fontWeight:600}}>{users.find(u=>u.id===editId)?.name}</div>
          <div style={{color:C.textM,fontSize:11}}>{RL[users.find(u=>u.id===editId)?.role]}</div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>
          <Inp label="الراتب الأساسي (SAR)" value={f.base} onChange={v=>sf("base",v)} type="number" placeholder="5000" mb={0}/>
          <Inp label="الكوميشن (SAR)" value={f.commission} onChange={v=>sf("commission",v)} type="number" placeholder="600" mb={0}/>
          <Inp label="البونص (SAR)" value={f.bonus} onChange={v=>sf("bonus",v)} type="number" placeholder="500" mb={0}/>
          <Inp label="الخصومات (SAR)" value={f.deductions} onChange={v=>sf("deductions",v)} type="number" placeholder="0" mb={0}/>
        </div>
        <div style={{marginTop:14,padding:"10px 12px",background:f.base?"rgba(52,211,153,0.08)":"rgba(255,255,255,0.03)",borderRadius:10,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{color:C.textS,fontSize:13}}>الصافي</span>
          <span style={{color:C.green,fontSize:18,fontWeight:800}}>{((+f.base||0)+(+f.commission||0)+(+f.bonus||0)-(+f.deductions||0)).toLocaleString()} SAR</span>
        </div>
        <Inp label="ملاحظة" value={f.note} onChange={v=>sf("note",v)} placeholder="مثال: بونص أداء مايو" style={{marginTop:14}}/>
        <div style={{display:"flex",gap:10}}><Btn onClick={saveRow} style={{flex:1,padding:13}}>✓ حفظ</Btn><button onClick={()=>setEditOpen(false)} style={{padding:"12px 20px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:12,color:C.textS,fontSize:14,fontFamily:"Cairo",cursor:"pointer"}}>إلغاء</button></div>
      </Mdl>

      <TB title="الرواتب 💰" sub="مايو 2025 — سري للإدارة فقط">
        <div style={{display:"flex",gap:8}}>
          <button onClick={exportPayroll} style={{display:"flex",alignItems:"center",gap:7,padding:"9px 14px",background:`${C.green}15`,border:`1px solid ${C.green}33`,borderRadius:12,color:C.green,fontSize:12,fontWeight:700,fontFamily:"Cairo",cursor:"pointer"}}>📊 Excel</button>
          <button onClick={printPayroll} style={{display:"flex",alignItems:"center",gap:7,padding:"9px 14px",background:C.grad,border:"none",borderRadius:12,color:"white",fontSize:12,fontWeight:700,fontFamily:"Cairo",cursor:"pointer"}}>🖨️ PDF طباعة</button>
        </div>
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        <div style={{background:"rgba(248,113,113,0.06)",border:"1px solid rgba(248,113,113,0.2)",borderRadius:12,padding:"12px 16px",marginBottom:20,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}><span style={{fontSize:18}}>🔒</span><div style={{color:"rgba(248,113,113,0.9)",fontSize:12}}>هذه الصفحة مرئية للمدير فقط</div></div>
          <div style={{color:C.text,fontSize:14,fontWeight:700}}>إجمالي الرواتب: <span style={{color:C.green}}>{totalNet.toLocaleString()} SAR</span></div>
        </div>
        <Card s={{padding:0,overflow:"hidden"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontFamily:"Cairo"}}>
            <thead><tr style={{borderBottom:`1px solid ${C.border}`}}>
              {["الموظف","الدور","الأساسي","الكوميشن","البونص","الخصومات","الصافي","ملاحظة",""].map((h,i)=>(
                <th key={i} style={{padding:"12px 14px",color:C.textM,fontSize:11,fontWeight:500,textAlign:"right",whiteSpace:"nowrap"}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>{team.map(u=>{
              const r=getRow(u.id);
              const net=(r.base||0)+(r.commission||0)+(r.bonus||0)-(r.deductions||0);
              const hasData=r.base>0;
              return(<tr key={u.id} style={{borderBottom:`1px solid ${C.border}`,transition:"background .15s"}} onMouseEnter={e=>e.currentTarget.style.background=C.bgHover} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <td style={{padding:"13px 14px"}}><div style={{display:"flex",alignItems:"center",gap:10}}><Av text={u.avatar} img={u.avatarUrl} color={RC[u.role]} size={30}/><div style={{color:C.text,fontSize:13,fontWeight:600}}>{u.name}</div></div></td>
                <td style={{padding:"13px 14px"}}><Bdg label={RL[u.role]} color={RC[u.role]}/></td>
                <td style={{padding:"13px 14px",color:hasData?C.text:C.textM,fontSize:13}}>{hasData?(r.base||0).toLocaleString()+" SAR":"—"}</td>
                <td style={{padding:"13px 14px",color:C.green,fontSize:13,fontWeight:600}}>{hasData?"+"+( r.commission||0).toLocaleString():"—"}</td>
                <td style={{padding:"13px 14px",color:C.blue,fontSize:13,fontWeight:600}}>{hasData?"+"+( r.bonus||0).toLocaleString():"—"}</td>
                <td style={{padding:"13px 14px",color:C.red,fontSize:13}}>{hasData?"-"+( r.deductions||0).toLocaleString():"—"}</td>
                <td style={{padding:"13px 14px"}}>{hasData?<span style={{color:C.green,fontSize:15,fontWeight:800}}>{net.toLocaleString()} SAR</span>:<span style={{color:C.textM,fontSize:12}}>لم يُحدَّد</span>}</td>
                <td style={{padding:"13px 14px",color:C.textM,fontSize:11,maxWidth:120,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.note||""}</td>
                <td style={{padding:"13px 14px"}}>
                  <button onClick={()=>openEdit(u)} style={{padding:"6px 12px",borderRadius:8,background:`${C.purple}18`,border:`1px solid ${C.purple}33`,color:C.purple,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>✏️ تعديل</button>
                </td>
              </tr>);
            })}</tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}

// ═══ TEAM MANAGEMENT ═════════════════════════════════════════════════════════
function TeamMgmt({users,setUsers}){
  const [open,setOpen]=useState(false);const [edit,setEdit]=useState(null);
  const [f,setF]=useState({name:"",role:"media_buyer",email:"",password:""});
  const [err,setErr]=useState("");const [saving,setSaving]=useState(false);
  const sf=(k,v)=>setF(p=>({...p,[k]:v}));
  const [showPw,setShowPw]=useState(false);

  const save=async()=>{
    if(!f.name.trim()||!f.email.trim()||!f.password){setErr("أكمل جميع الحقول");return;}
    setSaving(true);setErr("");
    const av=ini(f.name);
    try{
      if(edit){
        // Update existing
        setUsers(p=>p.map(u=>u.id===edit.id?{...u,...f,avatar:av}:u));
        if(window.__SB){const r=await window.__SB.from("users").update({name:f.name,role:f.role,avatar:av}).eq("id",edit.id).select("id");if(r.error||!r.data||!r.data.length){setErr("تعذر حفظ التعديل في قاعدة البيانات");setSaving(false);window.location.reload();return;}}
      }else{
        if(users.find(u=>u.email===f.email)){setErr("البريد مستخدم");setSaving(false);return;}
        // Create Supabase Auth login account (admin.createUser needs a service-role
        // key that can never be exposed client-side, so we go straight to signUp)
        if(f.password.length<8){setErr("كلمة المرور لازم تكون 8 حروف على الأقل");setSaving(false);return;}
        const rr=await wmAuthFetch("https://jokdohhukkbrergfauwc.supabase.co/functions/v1/create-staff",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:f.name,email:f.email,password:f.password,role:f.role})});
        const jj=await rr.json().catch(()=>({}));
        if(!rr.ok||!jj.ok){setErr(jj.error==="email_exists"?"البريد مستخدم":jj.error==="forbidden"?"الإضافة للمدير فقط":jj.error==="bad_request"?"راجع البيانات (بريد صحيح وكلمة مرور 8+)":"فشل إنشاء الموظف");setSaving(false);return;}
        setUsers(p=>[...p,{id:jj.id||Date.now(),...f,avatar:av}]);
      }
      setOpen(false);setErr("");
    }catch(e){setErr("حدث خطأ — تحقق من الاتصال");}
    setSaving(false);
  };
  return(
    <div>
      <Mdl open={open} onClose={()=>setOpen(false)} title={edit?"✏️ تعديل موظف":"➕ إضافة موظف"} width={420}>
        <Inp label="الاسم الكامل" value={f.name} onChange={v=>sf("name",v)} req placeholder="أحمد محمد"/>
        <Inp label="البريد الإلكتروني" value={f.email} onChange={v=>sf("email",v)} type="email" req placeholder="ahmed@wameed.sa"/>
        <Inp label="كلمة المرور" value={f.password} onChange={v=>sf("password",v)} type={showPw?"text":"password"} req placeholder="••••••••"/>
        <button type="button" onClick={()=>setShowPw(x=>!x)} style={{background:"none",border:"none",color:C.textM,fontSize:11,cursor:"pointer",fontFamily:"Cairo",marginTop:-8,marginBottom:10}}>{showPw?"إخفاء كلمة المرور":"إظهار كلمة المرور"}</button>
        <Sel label="الدور" value={f.role} onChange={v=>sf("role",v)} opts={[{v:"admin",l:"مدير النظام (صلاحيات كاملة)"},{v:"media_buyer",l:"Media Buyer"},{v:"social_media",l:"Social Media"},{v:"account_manager",l:"Account Manager"},{v:"designer",l:"Designer"},{v:"viewer",l:"مشاهدة فقط (قراءة بدون تعديل)"},{v:"head_account",l:"Head Account (يشوف كل العملاء، تعديل التعيين فقط)"}]} req/>
        {err&&<div style={{background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:10,padding:"10px 14px",marginBottom:14,color:"#FCA5A5",fontSize:12}}>⚠️ {err}</div>}
        <div style={{display:"flex",gap:10}}>
          <Btn onClick={save} style={{flex:1,padding:13,opacity:saving?0.7:1}}>
            {saving?<span style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><span style={{width:14,height:14,border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"white",borderRadius:"50%",animation:"spin .7s linear infinite",display:"inline-block"}}/>جاري الحفظ...</span>:edit?"حفظ":"✓ إضافة وإنشاء حساب"}
          </Btn>
          <button onClick={()=>setOpen(false)} style={{padding:"12px 20px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:12,color:C.textS,fontSize:14,fontFamily:"Cairo",cursor:"pointer"}}>إلغاء</button>
        </div>
      </Mdl>
      <TB title="إدارة الفريق 🧑‍💼" sub={`${users.filter(u=>u.role!=="admin").length} موظف`}>
        <Btn onClick={()=>{setF({name:"",role:"media_buyer",email:"",password:""});setErr("");setEdit(null);setOpen(true)}}>+ إضافة</Btn>
      </TB>
      <div className="wm-page" style={{padding:"0 32px"}}>
        {users.filter(u=>u.is_active===false&&u.role!=="admin"&&u.auth_id).length>0&&<Card s={{marginBottom:20}}>
          <div style={{color:C.orange,fontSize:14,fontWeight:700,marginBottom:10,direction:"ltr"}}>Pending approval (signed up with the link)</div>
          {users.filter(u=>u.is_active===false&&u.role!=="admin"&&u.auth_id).map(u=>(
            <div key={u.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderTop:`1px solid ${C.border}`,direction:"ltr",flexWrap:"wrap"}}>
              <div style={{flex:1,minWidth:160,color:C.text,fontSize:13}}>{u.name} <span style={{color:C.textM}}>· {RL[u.role]||u.role} · {u.email}</span></div>
              <Btn onClick={async()=>{const r=await wmAuthFetch(SNAP_DAILY_URL.replace("snap-daily","staff-signup")+"?mode=approve",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({userId:u.id})});if(r.ok){setUsers(p=>p.map(x=>x.id===u.id?{...x,is_active:true}:x));}else window.alert("Could not approve");}}>Approve</Btn>
              <button onClick={async()=>{if(!window.confirm("Reject and delete this sign-up?"))return;const r=await wmAuthFetch(SNAP_DAILY_URL.replace("snap-daily","staff-signup")+"?mode=reject",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({userId:u.id})});if(r.ok){setUsers(p=>p.filter(x=>x.id!==u.id));}else window.alert("Could not reject");}} style={{padding:"8px 14px",borderRadius:10,background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,color:C.textS,fontSize:12,fontFamily:"Cairo",cursor:"pointer"}}>Reject</button>
            </div>))}
        </Card>}
        {[["admin","مديرو النظام","👑"],["media_buyer","Media Buyers","📊"],["social_media","Social Media","📱"],["account_manager","Account Managers","📋"],["designer","Designers","🎨"]].map(([role,label,icon])=>(
          <div key={role} style={{marginBottom:24}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}><span style={{fontSize:16}}>{icon}</span><div style={{color:C.textS,fontSize:11,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em"}}>{label}</div><Bdg label={`${users.filter(u=>u.role===role).length}`} color={RC[role]}/></div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:12}}>
              {users.filter(u=>u.role===role).map(u=>(
                <Card key={u.id}>
                  <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}><Av text={u.avatar} img={u.avatarUrl} color={RC[u.role]} size={44}/><div style={{flex:1,minWidth:0}}><div style={{color:C.text,fontSize:13,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{u.name}</div><div style={{color:RC[u.role],fontSize:10,fontWeight:500}}>{RL[u.role]}</div></div></div>
                  <div style={{padding:"7px 10px",background:"rgba(255,255,255,0.03)",borderRadius:8,marginBottom:10}}><div style={{color:C.textM,fontSize:10,marginBottom:1}}>البريد</div><div style={{color:C.textS,fontSize:11,direction:"ltr",textAlign:"left",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{u.email}</div></div>
                  <div style={{display:"flex",gap:8}}>
                    <button onClick={()=>{setF({name:u.name,role:u.role,email:u.email,password:u.password});setErr("");setEdit(u);setOpen(true)}} style={{flex:1,padding:"7px",borderRadius:9,background:`${C.purple}18`,border:`1px solid ${C.purple}33`,color:C.purple,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"Cairo"}}>✏️ تعديل</button>
                    <DelBtn title="حذف" label="🗑" style={{padding:"7px 11px",borderRadius:9,background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.2)",color:C.red,fontSize:11,cursor:"pointer",fontFamily:"Cairo"}} onConfirm={()=>{(async()=>{const r=await window.__SB.from("users").delete().eq("id",u.id).select("id");if(r.error||!r.data||!r.data.length){window.alert("تعذر الحذف: "+(r.error?(r.error.code==="23503"?"المستخدم مرتبط ببيانات (عملاء/سجلات). عطّله بدل الحذف.":r.error.message):"لا صلاحية"));return;}setUsers(p=>p.filter(x=>x.id!==u.id));})();}}/>
                  </div>
                </Card>
              ))}
              <button onClick={()=>{setF({name:"",role,email:"",password:""});setErr("");setEdit(null);setOpen(true)}} style={{border:`2px dashed ${C.border}`,borderRadius:14,background:"transparent",cursor:"pointer",padding:"20px",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:6,minHeight:130}} onMouseEnter={e=>e.currentTarget.style.borderColor=C.borderH} onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
                <div style={{width:32,height:32,borderRadius:"50%",background:"rgba(255,255,255,0.04)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,color:C.textM}}>+</div>
                <div style={{color:C.textM,fontSize:11}}>إضافة</div>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══ NOTIFICATIONS BELL ══════════════════════════════════════════════════════
function NotifBell({notifs,setNotifs,userId}){
  const [open,setOpen]=useState(false);
  const mine=notifs.filter(n=>!n.userId||n.userId===userId);
  const unread=mine.filter(n=>!n.read).length;
  return(
    <div style={{position:"relative"}}>
      <button onClick={()=>{setOpen(!open);if(!open)setNotifs(p=>p.map(n=>n.userId===userId||!n.userId?{...n,read:true}:n))}} style={{background:"none",border:`1px solid ${C.border}`,borderRadius:12,padding:"8px 12px",cursor:"pointer",display:"flex",alignItems:"center",gap:6}}>
        <span style={{fontSize:18}}>🔔</span>
        {unread>0&&<span style={{background:C.pink,color:"white",fontSize:10,fontWeight:700,borderRadius:10,padding:"1px 6px"}}>{unread}</span>}
      </button>
      {open&&(
        <div style={{position:"absolute",top:"calc(100% + 8px)",left:0,width:320,background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:16,boxShadow:"0 16px 48px rgba(0,0,0,0.5)",zIndex:200,overflow:"hidden"}}>
          <div style={{padding:"12px 16px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{color:C.text,fontSize:13,fontWeight:700}}>الإشعارات</div>
            <button onClick={()=>setNotifs(p=>p.filter(n=>n.userId!==userId))} style={{background:"none",border:"none",color:C.textM,fontSize:11,cursor:"pointer",fontFamily:"Cairo"}}>مسح</button>
          </div>
          <div style={{maxHeight:300,overflowY:"auto"}}>
            {mine.length===0?<div style={{padding:"20px",textAlign:"center",color:C.textM,fontSize:13}}>لا توجد إشعارات</div>:
            mine.map(n=>(
              <div key={n.id} style={{padding:"10px 14px",borderBottom:`1px solid ${C.border}`,background:n.read?"transparent":"rgba(232,121,160,0.04)"}}>
                <div style={{display:"flex",gap:8}}><div style={{width:7,height:7,borderRadius:"50%",background:n.read?C.textM:C.pink,flexShrink:0,marginTop:5}}/><div><div style={{color:C.text,fontSize:12,fontWeight:600,marginBottom:1}}>{n.title}</div><div style={{color:C.textS,fontSize:11,lineHeight:1.4}}>{n.body}</div><div style={{color:C.textM,fontSize:10,marginTop:3}}>{n.time}</div></div></div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ═══ PDF GENERATOR ═══════════════════════════════════════════════════════════
function generatePDF(client, campaigns, users){
  const mb = users.find(u=>u.id===client.mb);
  const sm = users.find(u=>u.id===client.sm);
  const myCams = campaigns.filter(c=>c.clientId===client.id);
  const totalSpend = myCams.reduce((s,c)=>s+c.spend,0);
  const totalSales = myCams.reduce((s,c)=>s+(c.purchaseValue||0),0);
  const avgROAS = myCams.length?(myCams.reduce((s,c)=>s+c.roas,0)/myCams.length).toFixed(1):0;
  const today = new Date().toLocaleDateString("ar-EG");

  const html = `<!DOCTYPE html><html dir="rtl" lang="ar">
<head><meta charset="UTF-8"><title>تقرير ${client.name}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:Cairo,sans-serif;background:#fff;color:#111;direction:rtl;padding:40px}
  .header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #E879A0;padding-bottom:20px;margin-bottom:30px}
  .logo-text{font-size:28px;font-weight:900;background:linear-gradient(135deg,#E879A0,#7B6FE0);-webkit-background-clip:text;-webkit-text-fill-color:transparent}
  .logo-sub{font-size:10px;letter-spacing:4px;color:#7B6FE0;font-weight:700}
  .client-name{font-size:22px;font-weight:800;color:#111}
  .date{color:#666;font-size:13px;margin-top:4px}
  .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:30px}
  .kpi{background:#f8f9ff;border:1px solid #e8eaf6;border-radius:12px;padding:16px;text-align:center}
  .kpi-val{font-size:22px;font-weight:900;color:#7B6FE0;margin-bottom:4px}
  .kpi-label{font-size:11px;color:#666}
  .section-title{font-size:16px;font-weight:700;color:#111;margin-bottom:14px;padding-bottom:8px;border-bottom:2px solid #f0f0f0}
  .camp-card{background:#fafafa;border:1px solid #eee;border-radius:10px;padding:14px;margin-bottom:12px}
  .camp-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
  .plat-tag{background:#7B6FE022;color:#7B6FE0;border-radius:6px;padding:4px 10px;font-size:11px;font-weight:700}
  .roas-val{font-size:18px;font-weight:900;color:#34D399}
  .metrics{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
  .metric{text-align:center;background:#fff;border:1px solid #f0f0f0;border-radius:8px;padding:8px 4px}
  .metric-val{font-size:13px;font-weight:700;color:#333;margin-bottom:2px}
  .metric-label{font-size:9px;color:#999}
  .team{margin-top:24px;padding:16px;background:#fdf4ff;border-radius:12px;border:1px solid #e9d5ff}
  .team-title{font-size:13px;font-weight:700;color:#7B6FE0;margin-bottom:10px}
  .team-row{display:flex;gap:20px}
  .team-item{font-size:12px;color:#555}
  .team-item span{font-weight:700;color:#333}
  .footer{margin-top:30px;text-align:center;color:#999;font-size:11px;border-top:1px solid #eee;padding-top:16px}
  .renewal{margin-top:16px;background:${client.roas>=3?"#f0fdf4":"#fff7ed"};border:1px solid ${client.roas>=3?"#86efac":"#fed7aa"};border-radius:10px;padding:14px 18px;display:flex;justify-content:space-between;align-items:center}
  .renew-label{font-size:12px;color:#666}
  .renew-val{font-size:15px;font-weight:700;color:${client.roas>=3?"#16a34a":"#ea580c"}}
</style></head><body>
<div class="header">
  <div><div class="logo-text">وميض</div><div class="logo-sub">WAMEED MEDIA</div></div>
  <div style="text-align:left"><div class="client-name">${client.name}</div><div class="date">تقرير بتاريخ: ${today}</div></div>
</div>

<div class="kpis">
  <div class="kpi"><div class="kpi-val">${avgROAS}</div><div class="kpi-label">متوسط ROAS</div></div>
  <div class="kpi"><div class="kpi-val">${totalSpend.toLocaleString()} SAR</div><div class="kpi-label">إجمالي الإنفاق</div></div>
  <div class="kpi"><div class="kpi-val">${totalSales.toLocaleString()} SAR</div><div class="kpi-label">إجمالي المبيعات</div></div>
  <div class="kpi"><div class="kpi-val">${myCams.reduce((s,c)=>s+c.purchases,0)}</div><div class="kpi-label">إجمالي الطلبات</div></div>
</div>

<div class="section-title">نتائج الحملات لكل منصة</div>
${myCams.map(c=>`
<div class="camp-card">
  <div class="camp-head">
    <span class="plat-tag">${c.platform}</span>
    <span class="roas-val">ROAS ${c.roas}</span>
  </div>
  <div class="metrics">
    <div class="metric"><div class="metric-val">${c.spend.toLocaleString()} SAR</div><div class="metric-label">الإنفاق</div></div>
    <div class="metric"><div class="metric-val">${c.clicks.toLocaleString()}</div><div class="metric-label">Clicks</div></div>
    <div class="metric"><div class="metric-val">${(c.impressions/1000).toFixed(0)}k</div><div class="metric-label">Impressions</div></div>
    <div class="metric"><div class="metric-val">${c.ctr}%</div><div class="metric-label">CTR</div></div>
    <div class="metric"><div class="metric-val">${c.purchases}</div><div class="metric-label">Purchases</div></div>
    <div class="metric"><div class="metric-val">${(c.purchaseValue/1000).toFixed(0)}k SAR</div><div class="metric-label">القيمة</div></div>
  </div>
</div>`).join("")}

<div class="renewal">
  <div><div class="renew-label">حالة الاشتراك</div><div class="renew-val">${client.status==="active"?"اكتف ✓":client.status==="pending"?"قيد التفعيل":"هولد"}</div></div>
  <div style="text-align:left"><div class="renew-label">الباقة</div><div class="renew-val">${client.pkg.toLocaleString()} SAR / شهر</div></div>
  <div style="text-align:left"><div class="renew-label">تنتهي في</div><div class="renew-val">${new Date(client.end)>new Date()?`${Math.ceil((new Date(client.end)-new Date())/86400000)} يوم`:"انتهت"}</div></div>
</div>

<div class="team">
  <div class="team-title">الفريق المسؤول</div>
  <div class="team-row">
    ${mb?`<div class="team-item">Media Buyer: <span>${mb.name}</span></div>`:""}
    ${sm?`<div class="team-item">Social Media: <span>${sm.name}</span></div>`:""}
    <div class="team-item">المنصات: <span>${client.platforms.join(" · ")}</span></div>
  </div>
</div>

<div class="footer">وميض للتسويق الرقمي · تقرير خاص بـ ${client.name} · ${today} · لا يُشارك هذا التقرير مع أطراف أخرى</div>
</body></html>`;

  const win = window.open("","_blank");
  if(win){
    win.document.write(html);
    win.document.close();
    setTimeout(()=>win.print(),800);
  }
}

// ═══ CLIENT PORTAL ════════════════════════════════════════════════════════════
function ClientPortal({clientData, campaigns, users, onLogout, satisfaction, setSatisfaction}){
  const [page, setPage] = useState("overview");
  const [navOpen, setNavOpen] = useState(false);
  const [ratingDone,setRatingDone] = useState(false);
  const [ratingF,setRatingF] = useState({roas:0,speed:0,reports:0,overall:0,comment:""});
  const myCams = campaigns.filter(c=>c.clientId===clientData.id);
  const mb = users.find(u=>u.id===clientData.mb);
  const sm = users.find(u=>u.id===clientData.sm);
  const totalSpend = myCams.reduce((s,c)=>s+c.spend,0);
  const totalSales = myCams.reduce((s,c)=>s+(c.purchaseValue||0),0);
  const totalPurchases = myCams.reduce((s,c)=>s+c.purchases,0);
  const avgROAS = myCams.length?(myCams.reduce((s,c)=>s+c.roas,0)/myCams.length).toFixed(1):0;
  const d = dl(clientData.end);

  const NAV_CLIENT=[
    {id:"overview",icon:"⬡",label:"نظرة عامة"},
    {id:"campaigns",icon:"📊",label:"نتائج الحملات"},
    {id:"reports",icon:"📋",label:"التقارير"},
    {id:"rating",icon:"⭐",label:"تقييم الخدمة"},
    {id:"subscription",icon:"🔄",label:"الاشتراك"},
  ];

  return(
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:"Cairo",direction:"rtl",display:"flex"}}>
      <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;900&display=swap" rel="stylesheet"/>
      {/* Sidebar */}
      <div className={`wm-overlay${navOpen?" wm-open":""}`} onClick={()=>setNavOpen(false)}/>
      <button className="wm-hamburger" onClick={()=>setNavOpen(v=>!v)} aria-label="فتح القائمة">
        {navOpen ? "✕" : "☰"}
      </button>
      <div className={`wm-sidebar${navOpen?" wm-open":""}`} style={{width:220,background:C.bgCard,borderLeft:`1px solid ${C.border}`,display:"flex",flexDirection:"column",height:"100vh",position:"fixed",right:0,top:0}}>
        <div style={{padding:"20px 18px 16px",borderBottom:`1px solid ${C.border}`}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
            <svg width={22} height={22} viewBox="0 0 60 60" fill="none"><defs><linearGradient id="sgc" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#E879A0"/><stop offset="100%" stopColor="#7B6FE0"/></linearGradient></defs><path d="M30 2 L36 22 L56 22 L40 35 L46 55 L30 43 L14 55 L20 35 L4 22 L24 22 Z" fill="url(#sgc)"/></svg>
            <div><div style={{color:C.text,fontSize:14,fontWeight:900,lineHeight:1.1}}>وميض</div><div style={{fontSize:8,fontWeight:700,letterSpacing:3,background:C.grad,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>WAMEED</div></div>
          </div>
          <div style={{background:`${C.purple}15`,border:`1px solid ${C.purple}33`,borderRadius:10,padding:"10px 12px"}}>
            <div style={{fontSize:10,color:C.textS,marginBottom:3}}>بوابة العميل</div>
            <div style={{color:C.text,fontSize:13,fontWeight:700}}>{clientData.name}</div>
            <div style={{marginTop:5}}><Bdg label={clientData.status==="active"?"اكتف":clientData.status==="pending"?"قيد التفعيل":"هولد"} color={clientData.status==="active"?C.green:clientData.status==="pending"?C.blue:C.orange}/></div>
          </div>
        </div>
        <nav style={{flex:1,padding:"10px 8px"}}>
          {NAV_CLIENT.map(n=>{
            const a=page===n.id;
            return(<button key={n.id} onClick={()=>{setPage(n.id);setNavOpen(false);}} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:10,marginBottom:2,background:a?`${C.pink}18`:"transparent",border:a?`1px solid ${C.pink}33`:"1px solid transparent",cursor:"pointer",fontFamily:"Cairo",color:a?C.pink:C.textS,fontSize:13,fontWeight:a?600:400,textAlign:"right"}}
              onMouseEnter={e=>{if(!a)e.currentTarget.style.background="rgba(255,255,255,0.04)"}}
              onMouseLeave={e=>{if(!a)e.currentTarget.style.background="transparent"}}>
              <span style={{fontSize:15}}>{n.icon}</span>{n.label}
            </button>);
          })}
        </nav>
        <div style={{padding:14,borderTop:`1px solid ${C.border}`}}>
          <div style={{marginBottom:10,padding:"8px 12px",background:"rgba(255,255,255,0.03)",borderRadius:9}}>
            {mb&&<div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}><Av text={mb.avatar} img={mb.avatarUrl} color={RC.media_buyer} size={24}/><div><div style={{color:C.text,fontSize:11,fontWeight:600}}>{mb.name}</div><div style={{color:C.textM,fontSize:9}}>Media Buyer</div></div></div>}
            {sm&&<div style={{display:"flex",alignItems:"center",gap:8}}><Av text={sm.avatar} img={sm.avatarUrl} color={RC.social_media} size={24}/><div><div style={{color:C.text,fontSize:11,fontWeight:600}}>{sm.name}</div><div style={{color:C.textM,fontSize:9}}>Social Media</div></div></div>}
          </div>
          <button onClick={onLogout} style={{width:"100%",padding:"7px",borderRadius:9,fontFamily:"Cairo",background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.2)",color:C.red,fontSize:12,fontWeight:600,cursor:"pointer"}}>خروج</button>
        </div>
      </div>

      {/* Main content */}
      <main className="wm-main" style={{flex:1,marginRight:220,overflowY:"auto",minHeight:"100vh",paddingBottom:40}}>
        {/* Top bar */}
        <div className="wm-topbar" style={{padding:"18px 32px",borderBottom:`1px solid ${C.border}`,background:`${C.bg}ee`,backdropFilter:"blur(10px)",position:"sticky",top:0,zIndex:50,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{color:C.text,fontSize:16,fontWeight:700}}>مرحباً بك، {clientData.name} 👋</div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            <div style={{color:C.textS,fontSize:12}}>آخر تحديث: اليوم</div>
            <button onClick={()=>generatePDF(clientData,campaigns,users)} style={{display:"flex",alignItems:"center",gap:6,padding:"8px 16px",background:C.grad,border:"none",borderRadius:10,color:"white",fontSize:12,fontWeight:700,fontFamily:"Cairo",cursor:"pointer"}}>
              📥 تحميل التقرير PDF
            </button>
          </div>
        </div>

        <div style={{padding:"28px 32px"}}>
          {/* OVERVIEW */}
          {page==="overview"&&(
            <div>
              <div style={{color:C.text,fontSize:20,fontWeight:800,marginBottom:6}}>نظرة عامة على أدائك</div>
              <div style={{color:C.textS,fontSize:13,marginBottom:24}}>جميع الأرقام منذ بداية التعامل · {(clientData.platforms||[]).join(" · ")}</div>
              {clientData.live&&(clientData.live.days||[]).length+(clientData.live.campaigns||[]).length>0&&(
                <Card s={{padding:"16px 18px",marginBottom:20}}>
                  <div style={{color:C.text,fontSize:14,fontWeight:800,marginBottom:10}}>📊 نتائج الحملات (بتتحدث تلقائياً)</div>
                  {(clientData.live.days||[]).slice(0,7).map((x,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.textS,padding:"4px 0",borderBottom:`1px solid ${C.border}`}}><span>{x.date}</span><span dir="ltr">{x.spend} {x.currency} · {x.purchases} شراء</span></div>)}
                  {(clientData.live.campaigns||[]).slice(0,10).map((x,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.text,padding:"4px 0"}}><span>{x.name} <span style={{color:C.textM}}>({x.platform})</span></span><span dir="ltr">{x.spend_7d} {x.currency}</span></div>)}
                </Card>
              )}

              {/* Main KPIs */}
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:14,marginBottom:24}}>
                {[
                  {label:"متوسط ROAS",value:avgROAS,icon:"📈",color:avgROAS>=3?C.green:C.orange,sub:"عائد على الإنفاق"},
                  {label:"إجمالي المبيعات",value:`${totalSales.toLocaleString()} SAR`,icon:"💰",color:C.green,sub:"قيمة المبيعات الكلية"},
                  {label:"إجمالي الإنفاق",value:`${totalSpend.toLocaleString()} SAR`,icon:"💸",color:C.orange,sub:"الميزانية الإعلانية"},
                  {label:"إجمالي الطلبات",value:totalPurchases.toLocaleString(),icon:"🛒",color:C.purple,sub:"عدد عمليات الشراء"},
                ].map((k,i)=>(
                  <Card key={i}>
                    <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:12}}>
                      <div style={{width:40,height:40,borderRadius:11,background:`${k.color}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{k.icon}</div>
                    </div>
                    <div style={{color:k.color,fontSize:22,fontWeight:800,marginBottom:3}}>{k.value}</div>
                    <div style={{color:C.textS,fontSize:12}}>{k.label}</div>
                    <div style={{color:C.textM,fontSize:11,marginTop:2}}>{k.sub}</div>
                  </Card>
                ))}
              </div>

              {/* Platform breakdown */}
              <Card s={{marginBottom:20}}>
                <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:16}}>أداء كل منصة</div>
                <div style={{display:"grid",gridTemplateColumns:`repeat(${Math.max(1,myCams.length)},1fr)`,gap:12}}>
                  {myCams.length===0?<div style={{color:C.textM,fontSize:13,textAlign:"center",padding:"20px"}}>لا توجد بيانات حملات بعد</div>:
                  myCams.map(c=>(
                    <div key={c.id} style={{textAlign:"center",padding:"18px 12px",background:"rgba(255,255,255,0.03)",borderRadius:14,border:`1px solid ${C.border}`}}>
                      <PT name={c.platform}/>
                      <div style={{color:c.roas>=3?C.green:C.orange,fontSize:26,fontWeight:900,margin:"12px 0 4px"}}>ROAS {c.roas}</div>
                      <div style={{color:C.textS,fontSize:12,marginBottom:12}}>عائد على الإنفاق</div>
                      <div style={{display:"flex",justifyContent:"center",gap:16}}>
                        <div style={{textAlign:"center"}}><div style={{color:C.text,fontSize:14,fontWeight:700}}>{c.spend.toLocaleString()}</div><div style={{color:C.textM,fontSize:10}}>SAR إنفاق</div></div>
                        <div style={{textAlign:"center"}}><div style={{color:C.green,fontSize:14,fontWeight:700}}>{c.purchases}</div><div style={{color:C.textM,fontSize:10}}>طلب</div></div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Subscription alert */}
              {d<=14&&d>0&&(
                <div style={{background:d<=7?"rgba(248,113,113,0.08)":"rgba(245,158,11,0.08)",border:`1px solid ${d<=7?"rgba(248,113,113,0.25)":"rgba(245,158,11,0.25)"}`,borderRadius:14,padding:"14px 18px",display:"flex",alignItems:"center",gap:12}}>
                  <span style={{fontSize:24}}>{d<=7?"🚨":"⚠️"}</span>
                  <div><div style={{color:d<=7?C.red:C.orange,fontSize:13,fontWeight:700}}>اشتراكك ينتهي خلال {d} يوم</div><div style={{color:C.textS,fontSize:12,marginTop:2}}>تواصل مع فريق وميض للتجديد والاستمرار</div></div>
                </div>
              )}
            </div>
          )}

          {/* CAMPAIGNS */}
          {page==="campaigns"&&(
            <div>
              <div style={{color:C.text,fontSize:20,fontWeight:800,marginBottom:6}}>نتائج الحملات الإعلانية</div>
              <div style={{color:C.textS,fontSize:13,marginBottom:24}}>تفاصيل أداء حملاتك على كل منصة</div>
              {clientData.live&&(clientData.live.days||[]).length+(clientData.live.campaigns||[]).length>0&&(
                <Card s={{padding:"16px 18px",marginBottom:20}}>
                  <div style={{color:C.text,fontSize:14,fontWeight:800,marginBottom:10}}>📊 الأرقام الحالية (بتتحدث تلقائياً)</div>
                  {(clientData.live.days||[]).slice(0,14).map((x,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.textS,padding:"4px 0",borderBottom:`1px solid ${C.border}`}}><span>{x.date}</span><span dir="ltr">{x.spend} {x.currency} · {x.purchases} شراء</span></div>)}
                  {(clientData.live.campaigns||[]).map((x,i)=><div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:12,color:C.text,padding:"4px 0"}}><span>{x.name} <span style={{color:C.textM}}>({x.platform})</span></span><span dir="ltr">{x.spend_7d} {x.currency}</span></div>)}
                </Card>
              )}
              {myCams.length===0?<Card s={{textAlign:"center",padding:"60px"}}><div style={{fontSize:40,marginBottom:12}}>📊</div><div style={{color:C.textS,fontSize:14}}>لا توجد بيانات حملات بعد</div></Card>:
              myCams.map(c=>(
                <Card key={c.id} s={{marginBottom:14}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}><PT name={c.platform}/><span style={{color:C.textM,fontSize:12}}>أسبوع {fmtDate(c.week)}</span></div>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <div style={{color:c.roas>=3?C.green:C.orange,fontSize:22,fontWeight:900}}>ROAS {c.roas}</div>
                      <div style={{fontSize:11,color:c.roas>=3?C.green:C.orange,background:c.roas>=3?`${C.green}18`:`${C.orange}18`,border:`1px solid ${c.roas>=3?C.green:C.orange}33`,borderRadius:8,padding:"3px 8px"}}>{c.roas>=4?"ممتاز":c.roas>=3?"جيد":"يحتاج تحسين"}</div>
                    </div>
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:10,marginBottom:12}}>
                    {[["الإنفاق",`${c.spend.toLocaleString()} SAR`,C.orange],["إجمالي المبيعات",`${(c.purchaseValue||0).toLocaleString()} SAR`,C.green],["عدد الطلبات",c.purchases,C.purple]].map(([l,v,co])=>(
                      <div key={l} style={{textAlign:"center",padding:"14px",background:"rgba(255,255,255,0.03)",borderRadius:12}}>
                        <div style={{color:co,fontSize:18,fontWeight:800,marginBottom:4}}>{v}</div>
                        <div style={{color:C.textM,fontSize:11}}>{l}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:8}}>
                    {[["Clicks",c.clicks.toLocaleString()],["Impressions",(c.impressions/1000).toFixed(0)+"k"],["CTR",c.ctr+"%"],["CPM",c.cpm+" SAR"]].map(([l,v])=>(
                      <div key={l} style={{textAlign:"center",padding:"10px 4px",background:"rgba(255,255,255,0.02)",borderRadius:8,border:`1px solid ${C.border}`}}>
                        <div style={{color:C.text,fontSize:13,fontWeight:700,marginBottom:2}}>{v}</div>
                        <div style={{color:C.textM,fontSize:10}}>{l}</div>
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* REPORTS */}
          {page==="reports"&&(
            <div>
              <div style={{color:C.text,fontSize:20,fontWeight:800,marginBottom:6}}>تقاريرك</div>
              <div style={{color:C.textS,fontSize:13,marginBottom:24}}>تقارير أدائك — يمكنك تحميلها بصيغة PDF</div>
              {[
                {title:`تقرير مايو 2025 — ${clientData.name}`,date:"15 مايو 2025",platforms:clientData.platforms,status:"جاهز"},
                {title:`تقرير أبريل 2025 — ${clientData.name}`,date:"30 أبريل 2025",platforms:clientData.platforms,status:"جاهز"},
                {title:`تقرير مارس 2025 — ${clientData.name}`,date:"31 مارس 2025",platforms:clientData.platforms,status:"جاهز"},
              ].map((r,i)=>(
                <Card key={i} s={{marginBottom:12}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                    <div style={{display:"flex",alignItems:"center",gap:14}}>
                      <div style={{width:44,height:44,borderRadius:12,background:`${C.purple}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>📋</div>
                      <div>
                        <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:5}}>{r.title}</div>
                        <div style={{display:"flex",gap:6,alignItems:"center"}}>
                          {r.platforms.map(p=><PT key={p} name={p}/>)}
                          <span style={{color:C.textM,fontSize:11}}>{r.date}</span>
                        </div>
                      </div>
                    </div>
                    <div style={{display:"flex",gap:8,alignItems:"center"}}>
                      <Bdg label={r.status} color={C.green}/>
                      <button onClick={()=>generatePDF(clientData,campaigns,users)} style={{display:"flex",alignItems:"center",gap:6,padding:"8px 16px",background:C.grad,border:"none",borderRadius:10,color:"white",fontSize:12,fontWeight:700,fontFamily:"Cairo",cursor:"pointer"}}>
                        📥 تحميل PDF
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
              <div style={{background:"rgba(123,111,224,0.08)",border:"1px solid rgba(123,111,224,0.2)",borderRadius:12,padding:"14px 18px",marginTop:16,display:"flex",alignItems:"center",gap:12}}>
                <span style={{fontSize:20}}>💡</span>
                <div style={{color:C.textS,fontSize:12}}>التقارير تُولَّد تلقائياً بناءً على أداء حملاتك الفعلي. لطلب تقرير مخصص تواصل مع فريق وميض.</div>
              </div>
            </div>
          )}

          {/* SUBSCRIPTION */}
          {page==="rating"&&(
            <div>
              <div style={{color:C.text,fontSize:20,fontWeight:800,marginBottom:6}}>تقييم الخدمة ⭐</div>
              <div style={{color:C.textS,fontSize:13,marginBottom:24}}>رأيك يهمنا — ساعدنا نتحسن لك أكثر</div>

              {ratingDone?(
                <Card s={{textAlign:"center",padding:"60px 20px"}}>
                  <div style={{fontSize:56,marginBottom:16}}>🎉</div>
                  <div style={{color:C.green,fontSize:20,fontWeight:800,marginBottom:8}}>شكراً على تقييمك!</div>
                  <div style={{color:C.textS,fontSize:13,marginBottom:20}}>تقييمك وصل لفريق وميض وسيتم الأخذ به لتحسين الخدمة</div>
                  <button onClick={()=>setRatingDone(false)} style={{padding:"9px 20px",background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,borderRadius:10,color:C.textS,fontSize:13,fontFamily:"Cairo",cursor:"pointer"}}>إرسال تقييم جديد</button>
                </Card>
              ):(
                <div>
                  {/* Rating questions */}
                  {[
                    {key:"roas",icon:"📈",title:"أداء الحملات والـ ROAS",desc:"هل أنت راضٍ عن نتائج الحملات الإعلانية؟"},
                    {key:"speed",icon:"⚡",title:"سرعة الرد والتواصل",desc:"كيف تقيّم سرعة استجابة الفريق لاستفساراتك؟"},
                    {key:"reports",icon:"📋",title:"جودة التقارير",desc:"هل التقارير واضحة وشاملة وفي وقتها؟"},
                    {key:"overall",icon:"🌟",title:"التقييم العام",desc:"ما مدى رضاك العام عن خدمة وميض؟"},
                  ].map(({key,icon,title,desc})=>(
                    <Card key={key} s={{marginBottom:14}}>
                      <div style={{display:"flex",alignItems:"flex-start",gap:14,marginBottom:14}}>
                        <div style={{width:44,height:44,borderRadius:12,background:`${C.purple}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>{icon}</div>
                        <div><div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:3}}>{title}</div><div style={{color:C.textS,fontSize:12}}>{desc}</div></div>
                      </div>
                      <div style={{display:"flex",gap:10,alignItems:"center"}}>
                        {[1,2,3,4,5].map(n=>(
                          <button key={n} onClick={()=>setRatingF(p=>({...p,[key]:n}))} style={{width:48,height:48,borderRadius:12,border:`2px solid ${ratingF[key]>=n?"#FFD700":C.border}`,background:ratingF[key]>=n?"rgba(255,215,0,0.15)":"rgba(255,255,255,0.03)",cursor:"pointer",fontSize:24,transition:"all .15s",transform:ratingF[key]===n?"scale(1.15)":"scale(1)"}}>
                            ★
                          </button>
                        ))}
                        {ratingF[key]>0&&(
                          <div style={{marginRight:8,display:"flex",flexDirection:"column"}}>
                            <span style={{color:"#FFD700",fontSize:16,fontWeight:800}}>{ratingF[key]}/5</span>
                            <span style={{color:C.textM,fontSize:10}}>{["","ضعيف","مقبول","جيد","جيد جداً","ممتاز"][ratingF[key]]}</span>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))}

                  {/* Comment */}
                  <Card s={{marginBottom:20}}>
                    <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:10}}>💬 تعليق إضافي (اختياري)</div>
                    <textarea value={ratingF.comment} onChange={e=>setRatingF(p=>({...p,comment:e.target.value}))} placeholder="شاركنا رأيك بحرية — ما تحب، ما تريد تحسينه..."
                      style={{width:"100%",padding:"12px 14px",background:"rgba(255,255,255,0.04)",border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:13,outline:"none",fontFamily:"Cairo",boxSizing:"border-box",resize:"vertical",minHeight:90,direction:"rtl"}}/>
                  </Card>

                  {/* Overall score preview */}
                  {(ratingF.roas||ratingF.speed||ratingF.reports||ratingF.overall)>0&&(
                    <div style={{background:`${C.purple}10`,border:`1px solid ${C.purple}25`,borderRadius:12,padding:"12px 16px",marginBottom:16,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <span style={{color:C.textS,fontSize:13}}>متوسط تقييمك الكلي</span>
                      <span style={{color:C.purple,fontSize:20,fontWeight:800}}>
                        {([ratingF.roas,ratingF.speed,ratingF.reports,ratingF.overall].filter(x=>x>0).reduce((a,b)=>a+b,0)/[ratingF.roas,ratingF.speed,ratingF.reports,ratingF.overall].filter(x=>x>0).length).toFixed(1)} ★
                      </span>
                    </div>
                  )}

                  <button
                    disabled={!ratingF.overall&&!ratingF.roas}
                    onClick={()=>{
                      const avg=([ratingF.roas,ratingF.speed,ratingF.reports,ratingF.overall].filter(x=>x>0).reduce((a,b)=>a+b,0)/Math.max(1,[ratingF.roas,ratingF.speed,ratingF.reports,ratingF.overall].filter(x=>x>0).length));
                      setSatisfaction(p=>[...p,{id:Date.now(),clientId:clientData.id,month:new Date().toISOString().slice(0,7),score:Math.round(avg),roas:ratingF.roas,speed:ratingF.speed,reports:ratingF.reports,overall:ratingF.overall,comment:ratingF.comment}]);
                      setRatingDone(true);
                      setRatingF({roas:0,speed:0,reports:0,overall:0,comment:""});
                    }}
                    style={{width:"100%",padding:14,background:!ratingF.overall&&!ratingF.roas?"rgba(255,255,255,0.06)":C.grad,border:"none",borderRadius:12,color:"white",fontSize:14,fontWeight:700,fontFamily:"Cairo",cursor:!ratingF.overall&&!ratingF.roas?"not-allowed":"pointer",boxShadow:!ratingF.overall&&!ratingF.roas?"none":"0 6px 20px rgba(232,121,160,0.25)"}}>
                    ⭐ إرسال التقييم
                  </button>
                  {!ratingF.overall&&!ratingF.roas&&<div style={{color:C.textM,fontSize:11,textAlign:"center",marginTop:8}}>يرجى تقييم عنصر واحد على الأقل</div>}
                </div>
              )}
            </div>
          )}

          {page==="subscription"&&(
            <div>
              <div style={{color:C.text,fontSize:20,fontWeight:800,marginBottom:6}}>تفاصيل الاشتراك</div>
              <div style={{color:C.textS,fontSize:13,marginBottom:24}}>معلومات باقتك وتواريخ الاشتراك</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:16}}>
                <Card>
                  <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:16}}>بيانات الباقة</div>
                  {[["اسم الباقة",(clientData.pkg?"باقة "+clientData.pkg.toLocaleString()+" SAR":"غير محددة")],["القيمة الشهرية",clientData.pkg?clientData.pkg.toLocaleString()+" SAR":"غير محددة"],["المنصات",clientData.platforms.join(" · ")],["تاريخ البداية",fmtDate(clientData.start)],["تاريخ الانتهاء",fmtDate(clientData.end)],["الحالة",clientData.status==="active"?"✅ اكتف":"⏸ هولد"]].map(([l,v],i)=>(
                    <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:`1px solid ${C.border}`}}>
                      <span style={{color:C.textS,fontSize:12}}>{l}</span>
                      <span style={{color:C.text,fontSize:12,fontWeight:600}}>{v}</span>
                    </div>
                  ))}
                </Card>
                <Card>
                  <div style={{color:C.text,fontSize:14,fontWeight:700,marginBottom:16}}>حالة الاشتراك</div>
                  <div style={{textAlign:"center",padding:"30px 0"}}>
                    <div style={{fontSize:56,marginBottom:12}}>{d>0?"📅":"⏰"}</div>
                    <div style={{color:d<=7?C.red:d<=14?C.orange:C.green,fontSize:36,fontWeight:900,marginBottom:6}}>{!clientData.end?"غير محدد":d>0?`${d} يوم`:"انتهى"}</div>
                    <div style={{color:C.textS,fontSize:13,marginBottom:20}}>{!clientData.end?"تاريخ الانتهاء لم يُحدد بعد":d>0?"متبقي على انتهاء الاشتراك":"انتهى الاشتراك، تواصل للتجديد"}</div>
                    {d<=14&&<div style={{background:d<=7?`${C.red}15`:`${C.orange}15`,border:`1px solid ${d<=7?C.red:C.orange}33`,borderRadius:12,padding:"12px 16px",color:d<=7?C.red:C.orange,fontSize:12,fontWeight:600}}>
                      {d<=7?"🚨 يرجى التجديد فوراً للاستمرار":"⚠️ قارب الاشتراك على الانتهاء"}
                    </div>}
                  </div>
                  <div style={{borderTop:`1px solid ${C.border}`,paddingTop:14,textAlign:"center"}}>
                    <div style={{color:C.textM,fontSize:11,marginBottom:4}}>للتجديد أو الاستفسار</div>
                    <div style={{color:C.purple,fontSize:13,fontWeight:600}}>تواصل مع فريق وميض</div>
                  </div>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

const PORTAL_API="https://jokdohhukkbrergfauwc.supabase.co/functions/v1/client-portal";
const PORTAL_KEY="sb_publishable_DkwiFcNG0im57wftL-lATw_l4Z1TCvs";
// ═══ LOGIN ════════════════════════════════════════════════════════════════════

// ═══ STAFF SELF-SIGNUP (pending admin approval) ═════════════════════════════
function JoinPage(){
  const code=(window.location.hash.match(/[?&]c=([A-Za-z0-9]+)/)||[])[1]||"";
  const [f,setF]=useState({name:"",role:"media_buyer",email:"",password:"",confirm:""});
  const [show,setShow]=useState(false);const [busy,setBusy]=useState(false);const [err,setErr]=useState("");const [done,setDone]=useState(false);
  const s=(k,v)=>setF(p=>({...p,[k]:v}));
  const inp={width:"100%",padding:"12px 14px",background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:10,color:C.text,fontSize:14,outline:"none",fontFamily:"Cairo",boxSizing:"border-box",direction:"ltr"};
  const submit=async()=>{
    setErr("");
    if(!f.name.trim()||!f.email.trim()||!f.password){setErr("Please fill every field.");return;}
    if(f.password.length<8){setErr("Password must be at least 8 characters.");return;}
    if(f.password!==f.confirm){setErr("The two passwords do not match.");return;}
    setBusy(true);
    try{
      const r=await fetch(`${SNAP_DAILY_URL.replace("snap-daily","staff-signup")}?mode=join`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:f.name,email:f.email,password:f.password,role:f.role,code})});
      const j=await r.json().catch(()=>({}));
      if(r.ok&&j.ok)setDone(true);
      else setErr(j.error==="email_exists"?"This email already has an account.":j.error==="bad_code"?"This link is not valid. Ask for a new one.":"Could not create the account. Check the details and try again.");
    }catch(e){setErr("Network problem. Try again.");}
    setBusy(false);
  };
  return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:20,fontFamily:"Cairo"}}>
      <div style={{width:"100%",maxWidth:440,background:C.bgCard,border:`1px solid ${C.border}`,borderRadius:18,padding:28}}>
        <div style={{textAlign:"center",marginBottom:20}}><div style={{fontSize:26,fontWeight:800,color:C.text}}>وميض WAMEED</div><div style={{color:C.textS,fontSize:13,marginTop:4}}>Create your team account</div></div>
        {done?<div style={{textAlign:"center",color:C.text,fontSize:14,lineHeight:1.8}}><div style={{fontSize:36}}>✅</div>Account created. It will work as soon as the admin approves it.<br/>تم إنشاء الحساب. هيشتغل أول ما الأدمن يوافق عليه.</div>:<>
        <div style={{display:"grid",gap:12}}>
          <div><div style={{color:C.textS,fontSize:12,marginBottom:6}}>Full name / الاسم</div><input value={f.name} onChange={e=>s("name",e.target.value)} style={inp}/></div>
          <div><div style={{color:C.textS,fontSize:12,marginBottom:6}}>Level / role / المستوى</div>
            <select value={f.role} onChange={e=>s("role",e.target.value)} style={inp}>
              <option value="media_buyer">Media Buyer</option><option value="social_media">Social Media</option><option value="account_manager">Account Manager</option><option value="designer">Designer</option>
            </select></div>
          <div><div style={{color:C.textS,fontSize:12,marginBottom:6}}>Email / الإيميل</div><input type="email" value={f.email} onChange={e=>s("email",e.target.value)} style={inp}/></div>
          <div><div style={{color:C.textS,fontSize:12,marginBottom:6}}>Password (8+ characters) / الباسورد</div><input type={show?"text":"password"} value={f.password} onChange={e=>s("password",e.target.value)} style={inp}/></div>
          <div><div style={{color:C.textS,fontSize:12,marginBottom:6}}>Confirm password</div><input type={show?"text":"password"} value={f.confirm} onChange={e=>s("confirm",e.target.value)} style={inp}/></div>
          <label style={{color:C.textS,fontSize:12,cursor:"pointer"}}><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/> Show password</label>
          {err&&<div style={{color:C.pink,fontSize:13}}>{err}</div>}
          <button onClick={submit} disabled={busy} style={{padding:"13px",borderRadius:12,border:"none",background:`linear-gradient(135deg,${C.pink},${C.purple})`,color:"white",fontSize:15,fontWeight:700,fontFamily:"Cairo",cursor:"pointer",opacity:busy?0.6:1}}>{busy?"Creating...":"Create account"}</button>
          <div style={{color:C.textM,fontSize:11,textAlign:"center"}}>Your account is reviewed by the admin before you can sign in. You only see the clients assigned to you.</div>
        </div></>}
      </div>
    </div>);
}
function Login({onLogin}){
  const [em,setEm]=useState("");const [pw,setPw]=useState("");const [show,setShow]=useState(false);
  const [loading,setLoading]=useState(false);const [err,setErr]=useState("");const [foc,setFoc]=useState(null);
  const [shake,setShake]=useState(false);const [mt,setMt]=useState(false);
  useEffect(()=>{setTimeout(()=>setMt(true),80)},[]);

  const go=async()=>{
    if(!em||!pw){setErr("أدخل البيانات");setShake(true);setTimeout(()=>setShake(false),600);return;}
    setLoading(true);setErr("");
    try{
      // Staff: real Supabase Auth only (demo/localStorage logins removed).
      if(window.__SB){
        try{
          const {data,error}=await window.__SB.auth.signInWithPassword({email:em,password:pw});
          if(!error&&data?.user){
            const {data:profile}=await window.__SB.from("users").select("id,email,name,role,avatar,avatar_url,is_active,auth_id,is_head_of").ilike("email",em).maybeSingle();
            if(profile&&profile.is_active!==false){
              if(window.__loadFromDB)await window.__loadFromDB();if(window.__wmStartRT)window.__wmStartRT();
              onLogin({type:"team",...profile,avatar:profile.avatar||ini(profile.name),avatarUrl:profile.avatar_url,isHeadOf:profile.is_head_of});setLoading(false);return;
            }
            await window.__SB.auth.signOut();
          }
        }catch(e){}
      }
      // Client portal: checked on the server; the password never reaches the browser.
      try{
        const r=await fetch(`${PORTAL_API}/login`,{method:"POST",headers:{"content-type":"application/json",apikey:PORTAL_KEY},body:JSON.stringify({email:em,password:pw})});
        if(r.status===429){setErr("محاولات كثيرة، حاول بعد 15 دقيقة");setLoading(false);return;}
        if(r.ok){
          const {token,client}=await r.json();
          sessionStorage.setItem("w_portal_token",token);
          const d=await fetch(`${PORTAL_API}/data`,{headers:{"x-portal-token":token,apikey:PORTAL_KEY}}).then(x=>x.json());
          if(window.__setPortalData)window.__setPortalData(d);
          onLogin({type:"client",...(d.client||client)});setLoading(false);return;
        }
      }catch(e){}

      throw new Error("not found");
    }catch(e){
      setErr("البريد أو كلمة المرور غير صحيحة");
      setShake(true);setTimeout(()=>setShake(false),600);
    }
    setLoading(false);
  };
  return(
    <div style={{minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Cairo",direction:"rtl",position:"relative",overflow:"hidden"}}>
      <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;900&display=swap" rel="stylesheet"/>
      <div style={{position:"absolute",width:600,height:600,borderRadius:"50%",background:"radial-gradient(circle, rgba(123,111,224,0.10) 0%, transparent 70%)",top:-200,right:-100,pointerEvents:"none"}}/>
      <div style={{position:"absolute",width:500,height:500,borderRadius:"50%",background:"radial-gradient(circle, rgba(232,121,160,0.08) 0%, transparent 70%)",bottom:-150,left:0,pointerEvents:"none"}}/>
      <div className="wm-login-wrap" style={{display:"flex",width:"100%",maxWidth:900,margin:"0 auto",minHeight:"100vh",opacity:mt?1:0,transition:"opacity .5s"}}>
        <div className="wm-login-brand" style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:60,borderLeft:`1px solid ${C.border}`,background:"rgba(13,21,38,0.5)"}}>
          <div style={{textAlign:"center",marginBottom:44}}>
            <svg width={60} height={60} viewBox="0 0 60 60" fill="none" style={{marginBottom:16,filter:"drop-shadow(0 0 18px rgba(232,121,160,0.4))"}}>
              <defs><linearGradient id="lg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#E879A0"/><stop offset="100%" stopColor="#7B6FE0"/></linearGradient></defs>
              <path d="M30 2 L36 22 L56 22 L40 35 L46 55 L30 43 L14 55 L20 35 L4 22 L24 22 Z" fill="url(#lg)"/>
            </svg>
            <div style={{color:"white",fontSize:42,fontWeight:900,lineHeight:1,marginBottom:5}}>وميض</div>
            <div style={{fontSize:13,fontWeight:700,letterSpacing:7,background:C.grad,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>WAMEED</div>
          </div>
          {[["📌","متابعات يومية لكل عميل"],["📊","تحليل الحملات عبر كل المنصات"],["🤖","AI تحليل ذكي وتوصيات"],["🏆","Scorecard وتقييم الأداء"],["🔔","إشعارات فورية"],["📉","Churn Tracker"]].map(([ic,t],i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:12,marginBottom:12,width:"100%",maxWidth:280}}>
              <div style={{width:36,height:36,borderRadius:10,background:"rgba(255,255,255,0.05)",border:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>{ic}</div>
              <div style={{color:"rgba(255,255,255,0.5)",fontSize:12}}>{t}</div>
            </div>
          ))}
          <div style={{marginTop:"auto",paddingTop:30,color:"rgba(255,255,255,0.2)",fontSize:11,textAlign:"center"}}>© 2025 وميض · بُني بواسطة أحمد علي</div>
        </div>
        <div className="wm-login-form" style={{width:420,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"50px 44px"}}>
          <div style={{width:"100%",animation:shake?"sh .5s ease":"none"}}>
            <div className="wm-login-mobile-logo">
              <svg width={36} height={36} viewBox="0 0 60 60" fill="none"><defs><linearGradient id="lgm" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#E879A0"/><stop offset="100%" stopColor="#7B6FE0"/></linearGradient></defs><path d="M30 2 L36 22 L56 22 L40 35 L46 55 L30 43 L14 55 L20 35 L4 22 L24 22 Z" fill="url(#lgm)"/></svg>
              <div><div style={{color:"white",fontSize:20,fontWeight:900,lineHeight:1}}>وميض</div><div style={{fontSize:8,fontWeight:700,letterSpacing:4,background:C.grad,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>WAMEED</div></div>
            </div>
            <div style={{marginBottom:28}}><div style={{fontSize:23,fontWeight:800,color:"white",marginBottom:5}}>تسجيل الدخول</div><div style={{fontSize:12,color:"rgba(255,255,255,0.4)"}}>أدخل بياناتك للوصول للنظام</div></div>
            <div style={{marginBottom:14}}>
              <label style={{display:"block",fontSize:12,fontWeight:600,color:"rgba(255,255,255,0.55)",marginBottom:6}}>البريد الإلكتروني</label>
              <div style={{position:"relative"}}>
                <input type="email" value={em} onChange={e=>{setEm(e.target.value);setErr("");}} onFocus={()=>setFoc("e")} onBlur={()=>setFoc(null)} placeholder="example@wameed.sa"
                  style={{width:"100%",padding:"12px 16px 12px 40px",background:foc==="e"?"rgba(255,255,255,0.07)":"rgba(255,255,255,0.04)",border:`1px solid ${foc==="e"?"rgba(232,121,160,0.5)":err?"rgba(248,113,113,0.4)":C.border}`,borderRadius:12,color:"white",fontSize:13,outline:"none",fontFamily:"Cairo",boxSizing:"border-box",direction:"ltr",textAlign:"left"}}/>
                <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:foc==="e"?C.pink:"rgba(255,255,255,0.25)",fontSize:15}}>✉</span>
              </div>
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:"block",fontSize:12,fontWeight:600,color:"rgba(255,255,255,0.55)",marginBottom:6}}>كلمة المرور</label>
              <div style={{position:"relative"}}>
                <input type={show?"text":"password"} value={pw} onChange={e=>{setPw(e.target.value);setErr("");}} onFocus={()=>setFoc("p")} onBlur={()=>setFoc(null)} onKeyDown={e=>e.key==="Enter"&&go()} placeholder="••••••••"
                  style={{width:"100%",padding:"12px 44px",background:foc==="p"?"rgba(255,255,255,0.07)":"rgba(255,255,255,0.04)",border:`1px solid ${foc==="p"?"rgba(123,111,224,0.5)":err?"rgba(248,113,113,0.4)":C.border}`,borderRadius:12,color:"white",fontSize:13,outline:"none",fontFamily:"Cairo",boxSizing:"border-box",letterSpacing:show?"normal":"2px"}}/>
                <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:foc==="p"?C.purple:"rgba(255,255,255,0.25)",fontSize:15}}>🔒</span>
                <button onClick={()=>setShow(!show)} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"rgba(255,255,255,0.3)",fontSize:13}}>{show?"🙈":"👁"}</button>
              </div>
            </div>
            {err&&<div style={{background:"rgba(248,113,113,0.08)",border:"1px solid rgba(248,113,113,0.25)",borderRadius:10,padding:"10px 14px",marginBottom:14,color:"#FCA5A5",fontSize:12,display:"flex",alignItems:"center",gap:8}}>⚠️ {err}</div>}
            <button onClick={go} disabled={loading} style={{width:"100%",padding:13,background:loading?"rgba(255,255,255,0.08)":C.grad,border:"none",borderRadius:12,color:"white",fontSize:14,fontWeight:700,fontFamily:"Cairo",cursor:loading?"not-allowed":"pointer",boxShadow:loading?"none":"0 8px 28px rgba(232,121,160,0.25)"}}>
              {loading?<span style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10}}><span style={{width:15,height:15,border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"white",borderRadius:"50%",animation:"spin .7s linear infinite",display:"inline-block"}}/>جاري التحقق...</span>:"دخول إلى النظام →"}
            </button>
          </div>
        </div>
      </div>
      <style>{`input::placeholder{color:rgba(255,255,255,0.18)}@keyframes spin{to{transform:rotate(360deg)}}@keyframes sh{0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}button:hover:not(:disabled){filter:brightness(1.08)}`}</style>
    </div>
  );
}

// ═══ APP ══════════════════════════════════════════════════════════════════════
// Helper: save to Supabase + localStorage fallback
const SB = typeof window !== "undefined" && window.__SB;
const save = async (table, data) => {
  if(window.__SB) try { const r = await window.__SB.from(table).insert(data); if(r.error) wmDbFail("الحفظ", r.error); } catch(e) {}
};
const wmDbFail = (what, error) => { try { window.alert("تعذر "+what+" في قاعدة البيانات، لم يتم الحفظ: "+(error&&error.message||"")); } catch(e) {} setTimeout(()=>window.location.reload(),50); };
const update = async (table, data, match) => {
  if(window.__SB) try { const r = await window.__SB.from(table).update(data).match(match).select("id"); if(r.error) wmDbFail("حفظ التعديل", r.error); else if(!r.data||!r.data.length) wmDbFail("حفظ التعديل (لا صلاحية أو السجل غير موجود)", null); } catch(e) {}
};
const del = async (table, match) => {
  if(window.__SB) try { const r = await window.__SB.from(table).delete().match(match).select("id"); if(r.error) wmDbFail("الحذف", r.error); else if(!r.data||!r.data.length) wmDbFail("الحذف (لا صلاحية أو السجل غير موجود)", null); } catch(e) {}
};
const ls = {
  get: (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch(e) { return def; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {} }
};

export default function App(){
  const [user, setUserRaw] = useState(() => ls.get("w_currentUser", null));
  const setUser = (u) => { setUserRaw(u); if(u) ls.set("w_currentUser", u); else ls.set("w_currentUser", null); };
  const [page, setPageRaw] = useState("dashboard");
  const setPage = (p) => { if (p !== page) { try { window.history.pushState({ wmPage: p }, ""); } catch (e) {} } setPageRaw(p); };
  useEffect(() => {
    try { window.history.replaceState({ wmPage: "dashboard" }, ""); } catch (e) {}
    const h = (e) => { const st = e.state; if (st && st.wmPage) setPageRaw(st.wmPage); };
    window.addEventListener("popstate", h);
    return () => window.removeEventListener("popstate", h);
  }, []);
  const [dbReady, setDbReady] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [metaSyncing, setMetaSyncing] = useState(false);
  const [campaignsTab, setCampaignsTab] = useState("active");

  // ─── STATE (localStorage as persistence) ──────────────────────────────────
  const [users, setUsersRaw] = useState(() => ls.get("w_users", IU));
  const [clients, setClientsRaw] = useState(() => ls.get("w_clients", []));
  const [loadErr, setLoadErr] = useState("");
  const [followups, setFollowupsRaw] = useState(() => ls.get("w_followups", IFU));
  const [campaigns, setCampaignsRaw] = useState(() => ls.get("w_campaigns", ICAM));
  const [adAccounts, setAdAccountsRaw] = useState(() => ls.get("w_adAccounts", []));
  const [tasks, setTasksRaw] = useState(() => ls.get("w_tasks", ITasks));
  const [payroll, setPayrollRaw] = useState(() => ls.get("w_payroll", []));
  const [satisfaction, setSatisfactionRaw] = useState(() => ls.get("w_satisfaction", ISAT));
  const [creativeTasks, setCreativeTasksRaw] = useState(() => ls.get("w_creative", []));
  const [motionTasks, setMotionTasksRaw] = useState(() => ls.get("w_motion", []));
  const [mediaRenewals, setMediaRenewalsRaw] = useState(() => ls.get("w_mediaRenewals", []));
  const [mediaTabInfo, setMediaTabInfo] = useState(null);
  const [rollingOverMedia, setRollingOverMedia] = useState(false);
  const [targets, setTargets] = useState(ITARGETS);
  const [notes, setNotes] = useState(INOTES);
  const [notifs, setNotifs] = useState(INF);

  // ─── PERSISTENT SETTERS ───────────────────────────────────────────────────
  const mk = (key, setter) => (fn) => setter(prev => {
    const next = typeof fn === "function" ? fn(prev) : fn;
    ls.set(key, next);
    return next;
  });
  const setUsers = mk("w_users", setUsersRaw);
  const setClients = mk("w_clients", setClientsRaw);
  const setFollowups = mk("w_followups", setFollowupsRaw);
  const setCampaigns = mk("w_campaigns", setCampaignsRaw);
  const setAdAccounts = mk("w_adAccounts", setAdAccountsRaw);
  const [clientPlats, setClientPlats] = useState({});
  useEffect(()=>{let ok=true;(async()=>{try{if(!window.__SB)return;const {data}=await window.__SB.from("ad_accounts").select("client_id,platform").not("client_id","is",null);if(!ok||!data)return;const m={};(data||[]).forEach(r=>{if(!r.client_id||!r.platform)return;const k=String(r.client_id);(m[k]=m[k]||[]).push(r.platform);});setClientPlats(m);}catch(e){}})();return()=>{ok=false};},[adAccounts]);
  const setTasks = mk("w_tasks", setTasksRaw);
  const setPayroll = mk("w_payroll", setPayrollRaw);
  const setSatisfaction = mk("w_satisfaction", setSatisfactionRaw);
  const setCreativeTasks = mk("w_creative", setCreativeTasksRaw);
  const setMotionTasks = mk("w_motion", setMotionTasksRaw);
  const setMediaRenewals = mk("w_mediaRenewals", setMediaRenewalsRaw);

  // ─── SUPABASE INIT ────────────────────────────────────────────────────────
  useEffect(() => {
    // Hardcoded directly — Vercel's env var injection for this project wasn't
    // reliably reaching the build, so we bypass it entirely. The publishable
    // key is safe to ship in client code by design; real protection lives in
    // the RLS policies on each table.
    const url = "https://jokdohhukkbrergfauwc.supabase.co";
    const key = "sb_publishable_DkwiFcNG0im57wftL-lATw_l4Z1TCvs";
    if (!url || !key) return;
    import("https://esm.sh/@supabase/supabase-js@2").then(({createClient}) => {
      window.__SB = createClient(url, key);
      window.__loadFromDB = loadFromDB;
      const startRT=()=>{
        if(window.__rt||!window.__SB)return;
        let tm;const kick=()=>{clearTimeout(tm);tm=setTimeout(()=>{if(document.visibilityState!=="visible")return;loadFromDB();window.dispatchEvent(new Event("wm-refresh"));},700);};
        const ch=window.__SB.channel("wm-live");
        ["clients","users","follow_ups","tasks","campaigns","client_notes","satisfaction","ad_accounts","campaign_list","campaign_stats","daily_digest","audit_log","targets","notifications"].forEach(t=>ch.on("postgres_changes",{event:"*",schema:"public",table:t},kick));
        ch.subscribe();window.__rt=ch;
        setInterval(kick,60000);
        document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")kick();});
      };
      window.__wmStartRT=startRT;
      window.__setPortalData = (d) => {
        if(d?.client) setClientsRaw([{...d.client,mb:null,sm:null,am:null,pkg:d.client.pkg_amount,start:d.client.start_date,end:d.client.end_date,spend:d.client.total_spend,platforms:d.client.platforms||[],live:d.live}]);
        if(d?.campaigns) setCampaignsRaw(d.campaigns.map(c=>({...c,clientId:c.client_id,week:c.week_start,purchaseValue:c.purchase_value})));
      };
      // Only load data when a real Supabase session exists; otherwise drop any stale local team login.
      window.__SB.auth.getSession().then(({data}) => {
        if (data?.session) { loadFromDB(); startRT(); }
        else { setUserRaw(u => (u && u.type === "team") ? null : u); }
      });
    }).catch((err) => console.error("Failed to load supabase-js:", err));
  }, []);

  // ─── CREATIVE MODULE — الجوجل شيت هو قاعدة البيانات، مباشرة، من غير Supabase ─
  const CREATIVE_API = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/creative-sheet-api";
  const creativeUrl = () => CREATIVE_API;
  const loadCreativeFromSheet = async () => {
    try {
      const res = await wmAuthFetch(creativeUrl());
      const data = await res.json();
      if (data?.tasks) { setCreativeTasksRaw(data.tasks); ls.set("w_creative", data.tasks); }
    } catch(e) { console.error("Failed to load creative tasks from sheet:", e); }
  };
  useEffect(() => { if (user?.type!=="client") return; const go=async()=>{try{const t=sessionStorage.getItem("w_portal_token");if(!t)return;const d=await fetch(`${PORTAL_API}/data`,{headers:{"x-portal-token":t,apikey:PORTAL_KEY}}).then(x=>x.json());if(d&&d.client&&window.__setPortalData)window.__setPortalData(d);}catch(e){}}; const iv=setInterval(go,60000); return ()=>clearInterval(iv); }, [user?.type]);
  useEffect(() => { if (page !== "creative") return; loadCreativeFromSheet(); const iv=setInterval(()=>{if(document.visibilityState==="visible")loadCreativeFromSheet();},60000); return ()=>clearInterval(iv); }, [page]);

  // ─── MOTION MODULE — نفس الفكرة، الشيت هو قاعدة البيانات مباشرة ─────────────
  const MOTION_API = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/motion-sheet-api";
  const motionUrl = () => MOTION_API;
  const loadMotionFromSheet = async () => {
    try {
      const res = await wmAuthFetch(motionUrl());
      const data = await res.json();
      if (data?.tasks) { setMotionTasksRaw(data.tasks); ls.set("w_motion", data.tasks); }
    } catch(e) { console.error("Failed to load motion tasks from sheet:", e); }
  };
  useEffect(() => { if (page !== "motion") return; loadMotionFromSheet(); const iv=setInterval(()=>{if(document.visibilityState==="visible")loadMotionFromSheet();},60000); return ()=>clearInterval(iv); }, [page]);

  // ─── MEDIA RENEWALS — تاب شهري تلقائي جوه شيت التجديدات ─────────────────────
  const MEDIA_RENEWALS_API = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/media-renewals-sheet-api";
  const MEDIA_RENEWALS_ROLLOVER_API = "https://jokdohhukkbrergfauwc.supabase.co/functions/v1/media-renewals-rollover";
  const mediaRenewalsUrl = () => MEDIA_RENEWALS_API;
  const loadMediaRenewalsFromSheet = async () => {
    try {
      const res = await wmAuthFetch(mediaRenewalsUrl());
      const data = await res.json();
      setMediaTabInfo({ tab: data.tab, exists: data.exists });
      if (data?.tasks) { setMediaRenewalsRaw(data.tasks); ls.set("w_mediaRenewals", data.tasks); }
    } catch(e) { console.error("Failed to load media renewals from sheet:", e); }
  };
  const runMediaRollover = async () => {
    setRollingOverMedia(true);
    try {
      await wmAuthFetch(MEDIA_RENEWALS_ROLLOVER_API, { method: "POST" });
      await loadMediaRenewalsFromSheet();
    } catch(e) { console.error("Media rollover failed:", e); }
    setRollingOverMedia(false);
  };
  useEffect(() => { if (page === "media-renewals") loadMediaRenewalsFromSheet(); }, [page]);

  const loadFromDB = async () => {
    if (!window.__SB) return;
    try {
      const {data:dDir}=await window.__SB.from("users_directory").select("id,name,role,avatar,avatar_url,is_active,is_head_of,auth_id");
      const [
        {data:dU0,error:eU}, {data:dC,error:eC}, {data:dF}, {data:dCa},
        {data:dT}, {data:dS}, {data:dP}, {data:dAA}
      ] = await Promise.all([
        window.__SB.from("users").select("id,email,name,role,avatar,avatar_url,is_active,auth_id,is_head_of"),
        window.__SB.from("clients").select("id,name,email,pkg_amount,platforms,status,company,mb_id,sm_id,am_id,start_date,end_date,roas,total_spend,notes,cancel_reason,cancel_date,created_at,updated_at"),
        window.__SB.from("follow_ups").select("*").order("created_at",{ascending:false}),
        window.__SB.from("campaigns").select("*").order("week_start",{ascending:false}),
        window.__SB.from("tasks").select("*"),
        window.__SB.from("satisfaction").select("*"),
        window.__SB.from("payroll").select("*"),
        window.__SB.from("ad_accounts").select("id,account_id,account_name,business_name,platform,client_id,status,is_active,last_synced_at").in("platform",["Meta","Snapchat","TikTok"]).order("account_name"),
      ]);
      const dUm=new Map((dDir||[]).map(r=>[r.id,r]));(dU0||[]).forEach(r=>dUm.set(r.id,{...dUm.get(r.id),...r}));
      const dU=[...dUm.values()];
      if(eC||eU){
        console.error("DB load failed", eC?.code||eU?.code);
        setLoadErr("تعذر تحميل بيانات العملاء من قاعدة البيانات. الأرقام المعروضة غير مكتملة. اضغط إعادة المحاولة.");
        setClientsRaw([]);
        return;
      }
      setLoadErr("");
      try{const {data:dN}=await window.__SB.from("client_notes").select("id,client_id,user_id,type,title,content,date").order("date",{ascending:false}); if(dN) setNotes(dN.map(n=>({id:n.id,clientId:n.client_id,userId:n.user_id,type:n.type,title:n.title,content:n.content||"",date:String(n.date).slice(0,10)})));}catch(e){}
      if(dU?.length) {
        const v=dU.map(u=>({...u,avatar:u.avatar||ini(u.name),avatarUrl:u.avatar_url,isHeadOf:u.is_head_of}));
        // الأدمن الأساسي (IU[0]) لازم يفضل موجود دايمًا حتى لو قاعدة البيانات
        // فيها بيانات، عشان تسجيل الدخول ميتقفلش عليه أبدًا.
        const hasSuperAdmin = v.some(u=>u.email===IU[0].email);
        const merged = v;
        setUsersRaw(merged); ls.set("w_users",merged);
      }
      if(dC?.length) { const v=dC.map(c=>({...c,mb:c.mb_id,sm:c.sm_id,am:c.am_id,pkg:c.pkg_amount,start:c.start_date,end:c.end_date,spend:c.total_spend})); setClientsRaw(v); ls.set("w_clients",v); }
      if(dF?.length) { const v=dF.map(f=>({...f,clientId:f.client_id,userId:f.user_id,images:(f.images||[]).map(x=>String(x).startsWith("data:image/")?{name:"صورة",data:x}:{name:String(x)})})); setFollowupsRaw(v); ls.set("w_followups",v); }
      if(dCa?.length) { const v=dCa.map(c=>({...c,clientId:c.client_id,week:c.week_start,purchaseValue:c.purchase_value})); setCampaignsRaw(v); ls.set("w_campaigns",v); }
      if(dT?.length) { const v=dT.map(t=>({...t,assignedTo:t.assigned_to,clientId:t.client_id,due:t.due_date})); setTasksRaw(v); ls.set("w_tasks",v); }
      if(dS?.length) { const v=dS.map(s=>({...s,clientId:s.client_id,score:s.score_overall,roas:s.score_roas,speed:s.score_speed,reports:s.score_reports})); setSatisfactionRaw(v); ls.set("w_satisfaction",v); }
      if(dP?.length) { const v=dP.map(p=>({...p,userId:p.user_id,base:p.base_salary})); setPayrollRaw(v); ls.set("w_payroll",v); }
      setAdAccountsRaw(dAA||[]); ls.set("w_adAccounts", dAA||[]);
      // creative_tasks بقى بيتقرا من الجوجل شيت مباشرة (loadCreativeFromSheet)، مش من هنا.
      setDbReady(true);
    } catch(e) { console.log("DB error:", e); setLoadErr("تعذر الاتصال بقاعدة البيانات. اضغط إعادة المحاولة."); setClientsRaw([]); }
  };

  // ─── Meta OAuth callback ────────────────────────────────────────────────
  // Facebook redirects the browser back to META_REDIRECT_URI with ?code=...
  // This app is a single-page app (no server routes), so the SPA just loads
  // normally at that path — we read the code from the URL on mount, hand it
  // to the Edge Function to do the actual (secret-holding) exchange, then
  // clean the URL and refresh the linked-accounts list.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const state = params.get("state");
    if (!code) return;
    const isSnap = window.location.pathname === "/api/auth/callback/snapchat";
    const expectedState = ls.get("w_metaOauthState", null); ls.set("w_metaOauthState", null);
    window.history.replaceState({}, "", "/");
    if (!expectedState || state !== expectedState) { alert("فشل التحقق من الاتصال، حاول تاني."); return; }
    setMetaSyncing(true);
    setPage("campaigns");
    setCampaignsTab("businesses");
    const fnUrl = isSnap ? SNAP_OAUTH_FUNCTION_URL : META_OAUTH_FUNCTION_URL;
    const url = new URL(fnUrl);
    url.searchParams.set("code", code);
    wmAuthFetch(url.toString())
      .then(r => r.json())
      .then(res => {
        if (res.error) { alert("حصل خطأ في الربط: " + res.error); return; }
        setAdAccountsRaw(prev => {
          const otherPlatform = prev.filter(a => a.platform !== (isSnap ? "Snapchat" : "Meta"));
          const merged = [...otherPlatform, ...(res.accounts || [])];
          ls.set("w_adAccounts", merged);
          return merged;
        });
      })
      .catch(() => alert("حصل خطأ في الاتصال."))
      .finally(() => setMetaSyncing(false));
  }, []);

  // expose clients for client login
  useEffect(() => { window.__wameedClients = clients; }, [clients]);

  const addNotif = (n) => setNotifs(p => [{...n, id:Date.now(), time:"الآن", read:false}, ...p]);

  // late followup alerts
  useEffect(() => {
    if (!user || user.type === "client") return;
    clients.filter(c => c.status === "active").forEach(c => {
      const last = followups.filter(f => f.clientId === c.id).sort((a,b) => (b.date||"").localeCompare(a.date||""))[0];
      const diff = last ? Math.floor((new Date() - new Date(last.date)) / 86400000) : 999; const lateD = wmFuLateDays(last ? last.date : null);
      if (lateD > 1 && !notifs.find(n => n.type === "late" && n.body?.includes(c.name))) {
        addNotif({type:"late", title:"⚠️ تأخر فولو أب", body:`${c.name} — لم يُضَف فولو أب منذ ${diff===999?"البداية":`${diff} أيام`}`, userId:1});
      }
    });
  }, [followups]);

  // late creative-task alerts — deadline = task date + 4 days
  useEffect(() => {
    if (!user || user.type === "client") return;
    creativeTasks.filter(t => !t.done).forEach(t => {
      if (!t.deadLine || new Date(t.deadLine) >= new Date()) return;
      if (notifs.find(n => n.type === "creative_late" && n.creativeId === t.id)) return;
      const designer = users.find(u => u.id === t.designerId);
      addNotif({
        type: "creative_late",
        creativeId: t.id,
        title: "⚠️ تاسك كريتيف متأخر",
        body: `${t.agency}${designer ? " — " + designer.name : ""} — تجاوز الديدلاين (${fmtDate(t.deadLine)})`,
        userId: 1,
      });
      if (designer) addNotif({
        type: "creative_late",
        creativeId: t.id,
        title: "⚠️ عندك تاسك متأخر",
        body: `${t.agency} — كان لازم يتسلم بتاريخ ${fmtDate(t.deadLine)}`,
        userId: designer.id,
      });
    });
  }, [creativeTasks]);

  // late motion-task alerts — deadline = task date + 4 days
  useEffect(() => {
    if (!user || user.type === "client") return;
    motionTasks.filter(t => !t.done).forEach(t => {
      if (!t.deadLine || new Date(t.deadLine) >= new Date()) return;
      if (notifs.find(n => n.type === "motion_late" && n.motionId === t.id)) return;
      const owner = users.find(u => u.name === t.taskOwner);
      addNotif({
        type: "motion_late",
        motionId: t.id,
        title: "⚠️ تاسك موشن متأخر",
        body: `${t.agency}${t.taskOwner ? " — " + t.taskOwner : ""} — تجاوز الديدلاين (${fmtDate(t.deadLine)})`,
        userId: 1,
      });
      if (owner) addNotif({
        type: "motion_late",
        motionId: t.id,
        title: "⚠️ عندك تاسك موشن متأخر",
        body: `${t.agency} — كان لازم يتسلم بتاريخ ${fmtDate(t.deadLine)}`,
        userId: owner.id,
      });
    });
  }, [motionTasks]);

  // ─── ROUTING ──────────────────────────────────────────────────────────────
  if (/^#\/?join/.test(window.location.hash)) return <JoinPage />;
  if (!user) return <Login onLogin={u => { setUser(u); setPage("dashboard"); }} />;

  if (user.type === "client") {
    const clientData = clients.find(c => c.id === user.id) || user;
    return <ClientPortal
      clientData={clientData}
      campaigns={campaigns}
      users={users}
      onLogout={() => setUser(null)}
      satisfaction={satisfaction}
      setSatisfaction={(fn) => {
        const next = typeof fn === "function" ? fn(satisfaction) : fn;
        setSatisfaction(next);
        if (next.length > satisfaction.length) {
          const s = next[next.length-1];
          save("satisfaction", {client_id:s.clientId, month:s.month, score_overall:s.score, score_roas:s.roas, score_speed:s.speed, score_reports:s.reports, comment:s.comment});
        }
      }}
    />;
  }

  const unread = notifs.filter(n => (!n.userId || n.userId === user?.id) && !n.read).length;
  const P = {
    dashboard: <Dashboard clients={clients} users={users} notifs={notifs} followups={followups} tasks={tasks} currentUser={user}/>,
    clients: <Clients currentUser={user} adAccounts={adAccounts} clientPlats={clientPlats}
      clients={clients}
      setClients={(fn) => {
        const prev = clients;
        const next = typeof fn === "function" ? fn(prev) : fn;
        if (next.length > prev.length) {
          const cl = next[next.length-1];
          save("clients", {name:cl.name,email:cl.email,password:cl.password,pkg_amount:cl.pkg,platforms:cl.platforms,status:cl.status,mb_id:cl.mb,sm_id:cl.sm,am_id:cl.am,start_date:cl.start,end_date:cl.end,roas:cl.roas,total_spend:cl.spend,notes:cl.notes,company:cl.company||null});
        } else if (next.length < prev.length) {
          const removed = prev.find(c => !next.find(x => x.id === c.id));
          if (removed) del("clients", {id: removed.id});
        } else {
          const MAP={email:"email",password:"password",pkg:"pkg_amount",platforms:"platforms",status:"status",mb:"mb_id",sm:"sm_id",am:"am_id",start:"start_date",end:"end_date",roas:"roas",spend:"total_spend",notes:"notes",cancelReason:"cancel_reason",cancelDate:"cancel_date",name:"name"};
          for (const n of next) {
            const o = prev.find(x => x.id === n.id); if (!o || o === n) continue;
            const patch = {};
            for (const k of Object.keys(MAP)) { if (k in n && JSON.stringify(n[k]) !== JSON.stringify(o[k])) patch[MAP[k]] = (n[k] === "" ? null : n[k]); }
            if (Object.keys(patch).length && typeof n.id === "string") update("clients", patch, {id: n.id});
          }
        }
        setClients(next);
      }}
      users={users} notes={notes} setNotes={setNotes} satisfaction={satisfaction} campaigns={campaigns}
    />,
    capacity: <Capacity clients={clients} users={users}/>,
    followup: <FollowUp
      clients={clients} users={users} followups={followups}
      setFollowups={(fn) => {
        const prev = followups;
        const next = typeof fn === "function" ? fn(prev) : fn;
        if (next.length > prev.length) {
          const f = next[next.length-1];
          save("follow_ups", {client_id:f.clientId, user_id:f.userId, date:f.date, text:f.text, images:f.images?.map(i=>(i.data&&String(i.data).startsWith("data:image/"))?i.data:i.name)||[]});
        }
        setFollowups(next);
      }}
      addNotif={addNotif} currentUser={user}
    />,
    creative: <CreativeTasks
      tasks={creativeTasks}
      setTasks={async (fn) => {
        const prev = creativeTasks;
        const next = typeof fn === "function" ? fn(prev) : fn;
        const opts = { headers: {"Content-Type":"application/json"} };
        try{
          if (next.length > prev.length) {
            const t = next[next.length-1];
            await wmAuthFetch(creativeUrl(), {...opts, method:"POST", body: JSON.stringify(t)});
          } else if (next.length < prev.length) {
            const removed = prev.find(t => !next.find(x => x.id === t.id));
            if (removed) await wmAuthFetch(creativeUrl(), {...opts, method:"DELETE", body: JSON.stringify({id: removed.id})});
          } else {
            const changed = next.find((t,i) => JSON.stringify(t) !== JSON.stringify(prev[i]));
            if (changed) await wmAuthFetch(creativeUrl(), {...opts, method:"PUT", body: JSON.stringify(changed)});
          }
        }catch(e){ console.error("Creative sheet sync failed:", e); }
        setCreativeTasks(next);
        loadCreativeFromSheet();
      }}
      clients={clients} users={users} currentUser={user}
    />,
    motion: <MotionTasks
      tasks={motionTasks}
      setTasks={async (fn) => {
        const prev = motionTasks;
        const next = typeof fn === "function" ? fn(prev) : fn;
        const opts = { headers: {"Content-Type":"application/json"} };
        try{
          if (next.length > prev.length) {
            const t = next[next.length-1];
            await wmAuthFetch(motionUrl(), {...opts, method:"POST", body: JSON.stringify(t)});
          } else if (next.length < prev.length) {
            const removed = prev.find(t => !next.find(x => x.id === t.id));
            if (removed) await wmAuthFetch(motionUrl(), {...opts, method:"DELETE", body: JSON.stringify({id: removed.id})});
          } else {
            const changed = next.find((t,i) => JSON.stringify(t) !== JSON.stringify(prev[i]));
            if (changed) await wmAuthFetch(motionUrl(), {...opts, method:"PUT", body: JSON.stringify(changed)});
          }
        }catch(e){ console.error("Motion sheet sync failed:", e); }
        setMotionTasks(next);
        loadMotionFromSheet();
      }}
      clients={clients} users={users} currentUser={user}
    />,
    "media-renewals": <MediaRenewalsCRM users={users} currentUser={user}/>,
    "weekly-reports": <WeeklyReports currentUser={user}/>,
    "meta": <MetaTab/>,
    campaigns: <Campaigns
      campaigns={campaigns}
      setCampaigns={(fn) => {
        const prev = campaigns;
        const next = typeof fn === "function" ? fn(prev) : fn;
        if (next.length > prev.length) {
          const c = next[next.length-1];
          save("campaigns", {client_id:c.clientId, platform:c.platform, week_start:c.week, spend:c.spend, clicks:c.clicks, impressions:c.impressions, purchases:c.purchases, purchase_value:c.purchaseValue, roas:c.roas, ctr:c.ctr, cpm:c.cpm, cpc:c.cpc});
        } else if (next.length < prev.length) {
          const removed = prev.find(c => !next.find(x => x.id === c.id));
          if (removed) del("campaigns", {id: removed.id});
        }
        setCampaigns(next);
      }}
      clients={clients} users={users} currentUser={user}
      adAccounts={adAccounts}
      onLinkAccount={async(accountRowId, clientId)=>{
        await update("ad_accounts", {client_id: clientId, status: clientId ? "connected" : "unlinked"}, {id: accountRowId});
        setAdAccounts(p=>p.map(a=>a.id===accountRowId?{...a, client_id:clientId, status: clientId?"connected":"unlinked"}:a));
        if(clientId){ try{
          const acc=(adAccounts||[]).find(a=>a.id===accountRowId);
          const plat=acc?acc.platform:"";
          // pull this account's numbers as soon as it is linked, so the client's report is never left empty
          try{
            if(plat==="Meta"){
              await wmAuthFetch("https://jokdohhukkbrergfauwc.supabase.co/functions/v1/meta-daily?mode=sync&days=31&accountId="+accountRowId,{method:"POST"});
            }else if(plat==="Snapchat"){
              await wmAuthFetch(SNAP_DAILY_URL+"?mode=sync&days=31&accountId="+accountRowId,{method:"POST"});
            }
          }catch(e){}
          // then rebuild the weekly report so the new numbers appear without anyone regenerating by hand
          const dt=new Date(Date.now()+2*3600000-86400000);while(dt.getUTCDay()!==3)dt.setUTCDate(dt.getUTCDate()-1);
          await wmAuthFetch(WR_API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"generate",week_end:dt.toISOString().slice(0,10)})});
        }catch(e){} }
      }}
      onSyncNow={async(accountId)=>{
        setMetaSyncing(true);
        try{
          // pick up accounts connected since the last run (Snapchat re-lists orgs/ad accounts), at most every 5 min
          try{
            const rk="w_acctRefreshAt";const last=Number(ls.get(rk)||0);
            if(!accountId&&Date.now()-last>300000){
              ls.set(rk,String(Date.now()));
              await wmAuthFetch(SNAP_DAILY_URL+"?mode=refresh-accounts",{method:"POST"}).then(r=>r.json()).catch(()=>null);
            }
          }catch(e){}
          const url = new URL(CAMPAIGNS_SYNC_FUNCTION_URL);
          if(accountId) url.searchParams.set("accountId", accountId);
          const res = await wmAuthFetch(url.toString()).then(r=>r.json());
          if(res.error){ alert("حصل خطأ في المزامنة: "+res.error); return; }
          const [{data:dCa},{data:dAA}] = await Promise.all([
            window.__SB.from("campaigns").select("*").order("week_start",{ascending:false}),
            window.__SB.from("ad_accounts").select("id,account_id,account_name,business_name,platform,client_id,status,is_active,last_synced_at").in("platform",["Meta","Snapchat","TikTok"]).order("account_name"),
          ]);
          if(dCa){ const v=dCa.map(c=>({...c,clientId:c.client_id,week:c.week_start,purchaseValue:c.purchase_value})); setCampaignsRaw(v); ls.set("w_campaigns",v); }
          setAdAccountsRaw(dAA||[]); ls.set("w_adAccounts", dAA||[]);
          alert(`تمت المزامنة: ${res.synced} حساب${res.failed?` (${res.failed} فشل)`:""}`);
        } catch(e){ alert("حصل خطأ في المزامنة."); }
        finally{ setMetaSyncing(false); }
      }}
      onSyncRange={async(from,to)=>{
        setMetaSyncing(true);
        try{
          const url = new URL(CAMPAIGNS_SYNC_FUNCTION_URL);
          url.searchParams.set("from", from);
          if(to) url.searchParams.set("to", to);
          const res = await wmAuthFetch(url.toString()).then(r=>r.json());
          if(res.error){ alert("حصل خطأ في الاستيراد: "+res.error); return; }
          const [{data:dCa},{data:dAA}] = await Promise.all([
            window.__SB.from("campaigns").select("*").order("week_start",{ascending:false}),
            window.__SB.from("ad_accounts").select("id,account_id,account_name,business_name,platform,client_id,status,is_active,last_synced_at").in("platform",["Meta","Snapchat","TikTok"]).order("account_name"),
          ]);
          if(dCa){ const v=dCa.map(c=>({...c,clientId:c.client_id,week:c.week_start,purchaseValue:c.purchase_value})); setCampaignsRaw(v); ls.set("w_campaigns",v); }
          setAdAccountsRaw(dAA||[]); ls.set("w_adAccounts", dAA||[]);
          alert(`تم الاستيراد: ${res.weeksSynced} أسبوع × الحسابات — ${res.synced} نجح${res.failed?` / ${res.failed} فشل`:""}`);
        } catch(e){ alert("حصل خطأ في الاستيراد."); }
        finally{ setMetaSyncing(false); }
      }}
      onConnectMeta={()=>{
        const state = crypto.randomUUID();
        ls.set("w_metaOauthState", state);
        const authUrl = new URL("https://www.facebook.com/v19.0/dialog/oauth");
        authUrl.searchParams.set("client_id", META_APP_ID);
        authUrl.searchParams.set("redirect_uri", META_REDIRECT_URI);
        authUrl.searchParams.set("state", state);
        authUrl.searchParams.set("scope", "ads_read,business_management");
        window.location.href = authUrl.toString();
      }}
      onConnectSnap={()=>{
        const state = crypto.randomUUID();
        ls.set("w_metaOauthState", state);
        const authUrl = new URL("https://accounts.snapchat.com/login/oauth2/authorize");
        authUrl.searchParams.set("client_id", SNAP_CLIENT_ID);
        authUrl.searchParams.set("redirect_uri", SNAP_REDIRECT_URI);
        authUrl.searchParams.set("response_type", "code");
        authUrl.searchParams.set("scope", "snapchat-marketing-api");
        authUrl.searchParams.set("state", state);
        window.location.href = authUrl.toString();
      }}
      metaSyncing={metaSyncing}
      tab={campaignsTab} setTab={setCampaignsTab}
    />,
    ai: <AIAnalysis clients={clients} campaigns={campaigns} users={users}/>,
    tasks: <Tasks
      tasks={tasks}
      setTasks={(fn) => {
        const prev = tasks;
        const next = typeof fn === "function" ? fn(prev) : fn;
        if (next.length > prev.length) {
          const t = next[next.length-1];
          save("tasks", {title:t.title, assigned_to:t.assignedTo, client_id:t.clientId, due_date:t.due, priority:t.priority, status:t.status});
        } else if (next.length < prev.length) {
          const removed = prev.find(t => !next.find(x => x.id === t.id));
          if (removed) del("tasks", {id: removed.id});
        } else {
          const changed = next.find((t,i) => t.status !== prev[i]?.status);
          if (changed) update("tasks", {status:changed.status}, {id:changed.id});
        }
        setTasks(next);
      }}
      clients={clients} users={users} currentUser={user}
    />,
    "daily-report": <DailyReport clients={clients} currentUser={user}/>,
    "google-ads": <GoogleReports kind="ads" clients={clients} currentUser={user}/>,
    "analytics": <GoogleReports kind="ga" clients={clients} currentUser={user}/>,
    reports: <Reports clients={clients} campaigns={campaigns} users={users}/>,
    churn: <ChurnTracker clients={clients} users={users}/>,
    targets: <Targets clients={clients} campaigns={campaigns} users={users} targets={targets} setTargets={setTargets} isAdmin={user?.role==="admin"}/>,
    scorecard: <Scorecard clients={clients} campaigns={campaigns} tasks={tasks} users={users}/>,
    satisfaction: <Satisfaction isAdmin={user?.role==="admin"}
      clients={clients} satisfaction={satisfaction}
      setSatisfaction={(fn) => {
        const prev = satisfaction;
        const next = typeof fn === "function" ? fn(prev) : fn;
        if (next.length > prev.length) {
          const s = next[next.length-1];
          save("satisfaction", {client_id:s.clientId, month:s.month, score_overall:s.score, comment:s.comment});
        }
        setSatisfaction(next);
      }}
      users={users}
    />,
    payroll: user.role === "admin" && !user.isHeadOf
      ? <Payroll users={users} clients={clients} payroll={payroll}
          setPayroll={(fn) => {
            const next = typeof fn === "function" ? fn(payroll) : fn;
            setPayroll(next);
            next.forEach(p => {
              if(window.__SB) window.__SB.from("payroll").upsert({user_id:p.userId||p.user_id, month:p.month||"2025-05", base_salary:p.base||0, commission:p.commission||0, bonus:p.bonus||0, deductions:p.deductions||0, note:p.note||""},{onConflict:"user_id,month"}).then(()=>{}).catch(()=>{});
            });
          }}
        />
      : <div style={{padding:32,color:C.red}}>غير مصرح</div>,
    team: user.role === "admin" && !user.isHeadOf
      ? <TeamMgmt users={users} setUsers={setUsers}/>
      : <div style={{padding:32,color:C.red}}>غير مصرح</div>,
    audit: user.role === "admin" && !user.isHeadOf
      ? <AuditLog/>
      : <div style={{padding:32,color:C.red}}>غير مصرح</div>,
  };

  return (
    <div style={{minHeight:"100vh", background:C.bg, fontFamily:"Cairo", direction:"rtl", display:"flex"}}>
      <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;900&display=swap" rel="stylesheet"/>
      <div className={`wm-overlay${navOpen?" wm-open":""}`} onClick={()=>setNavOpen(false)}/>
      <button className="wm-hamburger" onClick={()=>setNavOpen(v=>!v)} aria-label="فتح القائمة">
        {navOpen ? "✕" : "☰"}
      </button>
      {user?.role==="head_account"&&<div style={{position:"fixed",bottom:12,left:12,zIndex:9998,background:"#1E1B4B",border:"1px solid #F59E0B",color:"#FDE68A",padding:"6px 12px",borderRadius:10,fontSize:12,fontFamily:"Cairo"}}>👁 Head Account: مشاهدة وتحميل + تعيين الفريق فقط</div>}
      {user?.role==="viewer"&&<div style={{position:"fixed",bottom:12,left:12,zIndex:9998,background:"#1E1B4B",border:"1px solid #7B6FE0",color:"#C7D2FE",padding:"6px 12px",borderRadius:10,fontSize:12,fontFamily:"Cairo"}}>👁 وضع المشاهدة فقط</div>}
      {loadErr&&<div style={{position:"fixed",top:0,left:0,right:0,zIndex:9999,background:"#7F1D1D",color:"#FEE2E2",padding:"10px 16px",display:"flex",gap:12,alignItems:"center",justifyContent:"center",fontSize:13,fontFamily:"Cairo"}}><span>⚠️ {loadErr}</span><button onClick={()=>loadFromDB()} style={{padding:"4px 12px",borderRadius:8,border:"1px solid #FCA5A5",background:"transparent",color:"#FEE2E2",cursor:"pointer",fontFamily:"Cairo"}}>إعادة المحاولة</button></div>}
      <Sidebar page={page} setPage={setPage} user={user} onLogout={() => setUser(null)} unread={unread}
        open={navOpen} onClose={()=>setNavOpen(false)}
        onAvatarSaved={(url)=>{
          setUser({...user, avatarUrl:url});
          setUsers(p=>p.map(u=>u.id===user.id?{...u,avatarUrl:url}:u));
        }}
      />
      <main className="wm-main" style={{flex:1, marginRight:230, overflowY:"auto", minHeight:"100vh", paddingBottom:40}}>
        <div className="wm-topbar" style={{position:"sticky",top:0,zIndex:50,background:`${C.bg}ee`,backdropFilter:"blur(10px)",borderBottom:`1px solid ${C.border}`,padding:"9px 28px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:11,fontWeight:600,color:dbReady?C.green:C.orange}}>
            {dbReady ? "● متصل بـ Supabase" : "● محفوظ محلياً — يتزامن مع Supabase تلقائياً"}
          </span>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            {page!=="dashboard"&&<button onClick={()=>window.history.back()} style={{padding:"7px 14px",borderRadius:10,background:"rgba(255,255,255,0.06)",border:`1px solid ${C.border}`,color:C.text,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"Cairo"}}>← رجوع</button>}
            <NotifBell notifs={notifs} setNotifs={setNotifs} userId={user.id}/>
          </div>
        </div>
        {P[page] || P.dashboard}
      </main>
      <style>{`*{box-sizing:border-box}::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:2px}select option{background:#0D1526}button:hover:not(:disabled){filter:brightness(1.07)}`}</style>
    </div>
  );
}
