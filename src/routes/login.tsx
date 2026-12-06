import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/login")({ component: LoginChooser });

function LoginChooser() {
  const navigate = useNavigate();
  const [role, setRole] = useState("customer");
  return <section className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-md items-center px-5 py-12">
    <div className="surface w-full p-7">
      <p className="eyebrow">Welcome to Teeru</p>
      <h1 className="mt-3 font-display text-4xl">Choose your sign-in</h1>
      <p className="mt-3 text-sm text-muted-foreground">Select the account type you want to use.</p>
      <label className="mt-7 block text-sm font-medium" htmlFor="role">Account type</label>
      <select id="role" value={role} onChange={e=>setRole(e.target.value)} className="mt-2 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm">
        <option value="customer">Customer</option>
        <option value="owner">Salon owner</option>
        <option value="admin">Admin</option>
      </select>
      <button onClick={()=>navigate({to: role === "owner" ? "/owner/login" : role === "admin" ? "/admin/login" : "/customer/login"})} className="mt-6 w-full rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground">Continue to login</button>
      <p className="mt-5 text-center text-xs text-muted-foreground">Admin accounts are created by the Teeru team.</p>
    </div>
  </section>;
}
