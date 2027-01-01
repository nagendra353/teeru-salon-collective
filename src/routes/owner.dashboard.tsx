import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, Clock3, IndianRupee, Wallet, LogOut, MapPin } from "lucide-react";
import { clientApiOrigin } from "@/lib/client-api";

export const Route = createFileRoute("/owner/dashboard")({ component: OwnerDashboard });
type Booking = { id:string; reference:string; customerUserId:string; customerEmail?:string; serviceName:string; bookingDate:string; bookingTime:string; status:string; priceMinor:number; finalAmountMinor?:number|null; createdAt?:string; stylistId?:string; stylistName?:string };
type Salon = {name:string; city:string; status:string; branchId?:string; branch_id?:string; location_url?:string; is_live?:number};
const dateKey = () => new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Kolkata"}).format(new Date());
const pending = (b:Booking) => ["requested","pending"].includes(b.status);
const total = (rows:Booking[]) => rows.some(b=>!Number.isFinite(b.finalAmountMinor ?? b.priceMinor)) ? "-" :
  "₹" + (rows.reduce((sum,b)=>sum+(b.finalAmountMinor ?? b.priceMinor),0)/100).toLocaleString("en-IN");
const tabs = ["All","Pending","Confirmed","Completed","Closed"];
function matches(b:Booking,t:string) {
  if(t==="All") return true;
  if(t==="Pending") return pending(b);
  if(t==="Closed") return ["cancelled","declined","no_show"].includes(b.status);
  return b.status===t.toLowerCase();
}
function OwnerDashboard(){
  const [salon,setSalon]=useState<Salon|null>(null);
  const [profileError,setProfileError]=useState("");
  const [branch,setBranch]=useState("");
  const [rows,setRows]=useState<Booking[]|null>(null);
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState("");
  const [tab,setTab]=useState("All");
  const [day,setDay]=useState("");
  const [query,setQuery]=useState("");
  const [now,setNow]=useState(0);
  const [viewMode,setViewMode]=useState<"day"|"week">("day");
  const [page,setPage]=useState(1);
  const [action,setAction]=useState<{booking:Booking;status:string}|null>(null);
  const [actionText,setActionText]=useState("");
  const [locationUrl,setLocationUrl]=useState("");
  const locationInputRef=useRef<HTMLInputElement>(null);
  const [isLive,setIsLive]=useState(false);
  const [settingsBusy,setSettingsBusy]=useState(false);
  const [profileLoaded,setProfileLoaded]=useState(false);
  useEffect(()=>{
    let active=true;
    setNow(Date.now());
    const timer=setInterval(()=>setNow(Date.now()),60000);
    const api = clientApiOrigin();
    fetch(api+"/api/teeru/owner/salon",{credentials:"include"}).then(async r=>{
      if(r.status===401||r.status===403){ window.location.href="/owner/login"; return; }
      if(!r.ok) throw Error();
      const {salon:s}=await r.json();
      if(!active)return;
      setSalon(s);
      setLocationUrl(s?.location_url ?? ""); setIsLive(Boolean(s?.is_live));
      const id=s?.branchId || s?.branch_id;
      if(id){setBranch(id);await load(id);}
    }).catch(()=>{if(active)setProfileError("Couldn't load your salon. Check your owner sign-in.")})
      .finally(()=>{if(active){setBusy(false);setProfileLoaded(true)}});
    return ()=>{active=false;clearInterval(timer)};
  },[]);
  async function saveSettings(next:{locationUrl?:string;isLive?:boolean}){
    setSettingsBusy(true);setError("");
    try{const requestedLocationUrl=next.locationUrl ?? locationUrl;const requestedIsLive=next.isLive ?? isLive;const endpoint=clientApiOrigin()+"/api/teeru/owner/salon";const r=await fetch(endpoint,{method:"PATCH",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({locationUrl:requestedLocationUrl,isLive:requestedIsLive})});const data=await r.json();if(!r.ok)throw Error(data.error||"Could not save salon settings.");const savedLocationUrl=typeof data.locationUrl==="string"?data.locationUrl:requestedLocationUrl;const savedIsLive=typeof data.isLive==="boolean"?data.isLive:requestedIsLive;setLocationUrl(savedLocationUrl);setIsLive(savedIsLive);setSalon(s=>s?{...s,location_url:savedLocationUrl,is_live:savedIsLive?1:0}:s);}catch(e){setError(String(e))}finally{setSettingsBusy(false)}
  }
  async function logout(){await fetch(clientApiOrigin()+"/api/teeru/auth/logout",{method:"POST",credentials:"include"});window.location.href="/owner/login";}
  async function load(id:string){
    if(!id.trim())return;
    setBusy(true);setError("");
    try{
      const r=await fetch(clientApiOrigin()+"/api/teeru/bookings?branchId="+encodeURIComponent(id.trim()),{credentials:"include",cache:"no-store"});
      const data=await r.json();
      if(!r.ok || !Array.isArray(data.bookings))throw Error(data.error || "Bookings unavailable.");
      setRows(data.bookings);
    }catch(e){setRows(null);setError(e instanceof SyntaxError ? "Bookings unavailable. Try again." : String(e))}
    finally{setBusy(false)}
  }
  async function change(b:Booking,status:string){
    setBusy(true);setError("");
    const completionCode=status==="completed"?actionText.trim():undefined;
    const reason=["declined","no_show"].includes(status)?actionText.trim():undefined;
    try{
      const r=await fetch(clientApiOrigin()+"/api/teeru/bookings/"+encodeURIComponent(b.id)+"/status",{method:"POST",credentials:"include",headers:{"content-type":"application/json"},body:JSON.stringify({status,completionCode,reason})});
      const data=await r.json();
      if(!r.ok)throw Error(data.error || "Update failed.");
      setAction(null); setActionText("");
      await load(branch);
    }catch(e){setError(String(e))}finally{setBusy(false)}
  }
  const today=dateKey();
  const all=rows??[];
  const visits=all.filter(b=>b.bookingDate===today&&!matches(b,"Closed"));
  const cards=[
    {title:"Today's bookings",value:visits.length,Icon:CalendarDays},
    {title:"Pending requests",value:all.filter(pending).length,Icon:Clock3},
    {title:"Expected today",value:total(visits.filter(b=>["confirmed","arrived","completed"].includes(b.status))),Icon:IndianRupee},
    {title:"Completed revenue",value:total(all.filter(b=>b.status==="completed")),Icon:Wallet}
  ];
  const selected=new Date((day||today)+"T12:00:00");
  const weekStart=new Date(selected); weekStart.setDate(selected.getDate()-((selected.getDay()+6)%7));
  const weekEnd=new Date(weekStart); weekEnd.setDate(weekStart.getDate()+6);
  const inRange=(date:string)=>viewMode==="day"?!day||date===day:(!day||date>=weekStart.toISOString().slice(0,10)&&date<=weekEnd.toISOString().slice(0,10));
  const base=all.filter(b=>inRange(b.bookingDate)&&[b.serviceName,b.reference,b.customerUserId,b.customerEmail,b.stylistId].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const visible=base.filter(b=>matches(b,tab));
  const pageSize=10;
  const pageCount=Math.max(1,Math.ceil(visible.length/pageSize));
  const currentPage=Math.min(page,pageCount);
  const paged=visible.slice((currentPage-1)*pageSize,currentPage*pageSize);
  const field="min-w-0 rounded-xl border border-border bg-background px-4 py-3 text-sm focus:border-primary";
  return <section className="mx-auto min-h-screen max-w-7xl px-5 py-10 md:ml-64 md:px-8">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><p className="eyebrow">Salon workspace</p><h1 className="mt-3 break-words text-4xl md:text-5xl">Orders{salon && " � "+salon.name}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{salon?.city} {salon && "� "}<span className={salon?.status==="approved"?"text-emerald-300":"text-primary"}>{salon?.status==="approved"?"? Approved":salon?.status}</span></p></div>
      <div className="flex flex-wrap gap-2"><Link to="/owner/onboarding" className="chip">Edit salon profile ?</Link><button type="button" className="chip" onClick={()=>void logout()}><LogOut className="mr-2 size-4"/>Log out</button></div>
    </div>
    <div className="surface mt-7 flex flex-wrap items-end gap-3 p-5">
      <label className="min-w-[min(100%,28rem)] flex-1 text-sm">
        Salon location URL
        <input
          ref={locationInputRef}
          aria-label="Salon location URL"
          className={field+" mt-2 w-full"}
          type="url"
          disabled={!profileLoaded || settingsBusy}
          placeholder="https://www.google.com/maps/place/..."
          value={locationUrl}
          onChange={(e)=>setLocationUrl(e.target.value)}
        />
      </label>
      <button
        type="button"
        className="rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground disabled:opacity-60"
        disabled={!profileLoaded || settingsBusy}
        onClick={()=>void saveSettings({locationUrl:locationInputRef.current?.value ?? locationUrl})}
      >
        {settingsBusy ? "Saving..." : "Save location"}
      </button>
      <button
        type="button"
        className="chip"
        disabled={!profileLoaded || settingsBusy}
        aria-label={`Salon ${isLive ? "live" : "offline"}`}
        onClick={()=>void saveSettings({isLive:!isLive})}
      >
        Salon {isLive ? "live" : "offline"}
      </button>
    </div>
    {profileError && <p role="alert">{profileError} <Link className="underline" to="/owner/login">Owner login</Link></p>}
    <div className="my-7 grid grid-cols-2 gap-3 lg:grid-cols-4">{cards.map(({title,value,Icon})=><div key={title} className="surface p-4 md:p-6"><Icon className="mb-4 size-5 text-primary"/><p className="text-sm text-muted-foreground">{title}</p><p className="mt-2 break-words font-display text-3xl">{rows?value:"-"}</p></div>)}</div>
    <div className="flex flex-wrap items-center gap-3"><span className="text-sm text-muted-foreground">Appointments for your approved salon</span><button disabled={busy||!branch.trim()} onClick={()=>void load(branch)} className="rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground disabled:opacity-60">{busy?"Loading.":"Refresh bookings"}</button></div>
    {error&&<p role="alert" className="mt-4 text-rose-300">{error}</p>}
    <div className="mt-9 flex flex-wrap items-center gap-3"><h2 className="mr-auto text-3xl">Bookings</h2>
      <input className={field} type="search" aria-label="Search bookings" placeholder="Service, customer ID or reference" value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}}/>
      <input className={field} type="date" aria-label={viewMode==="day"?"Appointment date":"Week containing date"} value={day} onChange={e=>{setDay(e.target.value);setPage(1)}}/>
      <button className="chip" data-active={viewMode==="day"} onClick={()=>{setViewMode("day");setPage(1)}}>Day</button><button className="chip" data-active={viewMode==="week"} onClick={()=>{setViewMode("week");setPage(1)}}>Week</button>
      <button className="chip" onClick={()=>{setDay(day===today?"":today);setPage(1)}}>{day===today?"All dates":"Today"}</button>
    </div>
    <div className="my-5 flex flex-wrap gap-2">{tabs.map(t=><button className="chip" key={t} aria-pressed={tab===t} data-active={tab===t} onClick={()=>{setTab(t);setPage(1)}}>{t}{rows && " ("+base.filter(b=>matches(b,t)).length+")"}</button>)}</div>
    {rows && <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground"><span>{viewMode==="week"?"Weekly timeline":"Daily timeline"} � {visible.length} appointment{visible.length===1?"":"s"}</span><span>Showing {visible.length ? ((currentPage-1)*pageSize+1)+"-"+Math.min(currentPage*pageSize,visible.length) : "0"} of {visible.length}</span></div>}
    {!visible.length && <p role="status" className="surface p-8 text-center text-muted-foreground">{busy?"Loading workspace.":!rows?"Load your branch to view appointments.":all.length?"No bookings match these filters.":"No bookings for this branch yet."}</p>}
    {paged.map(b=><article key={b.id} className="surface mb-3 grid items-center gap-4 p-5 md:grid-cols-[9rem_1fr_auto]">
      <div><p className="font-display text-3xl text-primary">{b.bookingTime}</p><p className="text-sm">{b.bookingDate===today?"Today":b.bookingDate}</p></div>
      <div className="min-w-0 break-words"><div className="flex flex-wrap items-center gap-3"><strong>{b.serviceName}</strong><span className="rounded-full border border-border px-3 py-1 text-xs capitalize">{pending(b)?"Pending":b.status.replace("_"," ")}</span></div>
      <p className="mt-2 text-sm">{b.reference} � {total([b])}</p><p className="mt-1 text-xs text-muted-foreground">Customer {b.customerEmail || b.customerUserId}{b.customerEmail && <span className="block text-[11px] text-muted-foreground">ID {b.customerUserId}</span>}{(b.stylistName||b.stylistId) && " � Staff "+(b.stylistName||b.stylistId)}</p>
      {pending(b)&&b.createdAt&&now-Date.parse(b.createdAt)>1800000&&<p className="mt-2 text-sm text-primary">Waiting over 30 minutes</p>}</div>
      <div className="flex flex-wrap gap-2">{(pending(b)?[["confirmed","Accept"],["declined","Decline"]]:b.status==="confirmed"?[["completed","Complete"],["no_show","No show"]]:[]).map(([status,label],i)=><button key={status} disabled={busy} className="chip" data-active={i===0} onClick={()=>{setAction({booking:b,status});setActionText("")}}>{label}</button>)}</div>
    </article>)}
    {rows && pageCount>1 && <nav aria-label="Booking pages" className="mt-6 flex items-center justify-center gap-3"><button type="button" className="chip" disabled={currentPage===1} onClick={()=>setPage((p)=>Math.max(1,p-1))}>Previous</button><span className="text-sm text-muted-foreground">Page {currentPage} of {pageCount}</span><button type="button" className="chip" disabled={currentPage===pageCount} onClick={()=>setPage((p)=>Math.min(pageCount,p+1))}>Next</button></nav>}
    {action && <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/75 p-5 backdrop-blur-sm" role="presentation" onClick={()=>{if(!busy)setAction(null)}}>
      <div className="surface w-full max-w-md p-6 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="booking-action-title" onClick={e=>e.stopPropagation()}>
        <h2 id="booking-action-title" className="font-display text-3xl">{action.status === "confirmed" ? "Accept booking" : action.status === "completed" ? "Complete booking" : action.status === "declined" ? "Decline booking" : "Mark no-show"}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{action.booking.reference} � {action.booking.serviceName} � {action.booking.bookingDate} at {action.booking.bookingTime}</p>
        {action.status === "completed" ? <label className="mt-5 block text-sm">Customer completion code<input autoFocus required value={actionText} onChange={e=>setActionText(e.target.value)} className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3" placeholder="Enter code" /></label> : action.status !== "confirmed" ? <label className="mt-5 block text-sm">Reason <span className="text-muted-foreground">(optional)</span><textarea autoFocus value={actionText} onChange={e=>setActionText(e.target.value)} className="mt-2 min-h-24 w-full rounded-xl border border-border bg-background px-4 py-3" placeholder="Add a note for the customer" /></label> : <p className="mt-5 rounded-xl border border-primary/30 bg-primary/10 p-4 text-sm">The customer will be notified of this decision.</p>}
        <div className="mt-6 flex justify-end gap-3"><button type="button" className="chip" disabled={busy} onClick={()=>setAction(null)}>Cancel</button><button type="button" className="rounded-full bg-primary px-5 py-3 text-sm text-primary-foreground disabled:opacity-60" disabled={busy || (action.status === "completed" && !actionText.trim())} onClick={()=>void change(action.booking,action.status)}>{busy?"Saving.":"Confirm"}</button></div>
      </div>
    </div>}
  </section>;
}

