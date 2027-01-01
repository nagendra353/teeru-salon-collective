import { useLocation, Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { clientApiOrigin } from "@/lib/client-api";

type Role = "salon_owner" | "admin";
type GateState = "checking" | "allowed" | "denied";

export function RequireRole({ role, loginPath, publicPaths = [] }: { role: Role; loginPath: string; publicPaths?: string[] }) {
  const location = useLocation();
  const isPublic = publicPaths.some((path) => location.pathname === path || location.pathname.startsWith(`${path}/`));
  const [state, setState] = useState<GateState>(isPublic ? "allowed" : "checking");

  useEffect(() => {
    if (isPublic) { setState("allowed"); return; }
    let active = true;
    setState("checking");
    fetch(`${clientApiOrigin()}/api/teeru/account`, { credentials: "include" })
      .then(async (response) => {
        const payload = await response.json().catch(() => null) as { account?: { role?: string } } | null;
        if (!active) return;
        if (!response.ok || !payload?.account) { setState("denied"); window.location.replace(loginPath); return; }
        setState(payload.account.role === role ? "allowed" : "denied");
      })
      .catch(() => { if (active) { setState("denied"); window.location.replace(loginPath); } });
    return () => { active = false; };
  }, [isPublic, loginPath, role, location.pathname]);

  if (isPublic) return <Outlet />;
  if (state === "checking") return <main className="flex min-h-[60vh] items-center justify-center"><p>Checking access</p></main>;
  if (state === "denied") return <main className="flex min-h-[60vh] items-center justify-center"><p>Access denied</p></main>;
  return <Outlet />;
}
