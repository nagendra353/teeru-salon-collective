import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Wallet } from "lucide-react";
import { clientApiOrigin } from "@/lib/client-api";
export const Route = createFileRoute("/owner/ai-credits")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const r = await fetch(clientApiOrigin() + "/api/teeru/account", { credentials: "include" });
    const p = await r.json().catch(() => null) as { account?: { role?: string } } | null;
    if (!r.ok || p?.account?.role !== "salon_owner") throw redirect({ to: "/owner/login" });
  },
  component: OwnerCredits,
});
function OwnerCredits(){const [balance,setBalance]=useState(0);const [error,setError]=useState("");useEffect(()=>{fetch(clientApiOrigin()+"/api/teeru/owner/ai-credits",{credentials:"include"}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error);setBalance(d.wallet?.balance??0)}).catch(e=>setError(e instanceof Error?e.message:"Unable to load credits."))},[]);return <main className="mx-auto max-w-5xl px-5 py-12 md:ml-64 md:px-8"><Link to="/owner/sales" className="inline-flex items-center gap-2 text-sm text-primary"><ArrowLeft className="size-4"/>Sales register</Link><p className="mt-10 eyebrow">AI hairstyle previews</p><h1 className="mt-3 font-display text-5xl">AI image credits</h1><p className="mt-3 text-muted-foreground">Credits are allocated by Teeru admin after manual payment reconciliation.</p>{error&&<p role="alert" className="mt-6 text-destructive">{error}</p>}<section className="surface mt-8 p-8"><Wallet className="size-6 text-primary"/><p className="mt-4 text-sm text-muted-foreground">Available credits</p><p className="mt-2 font-display text-6xl text-primary">{balance}</p><p className="mt-5 text-sm text-muted-foreground">1 successful generated image uses 1 credit. Failed generations must be refunded by the system.</p></section></main>}
