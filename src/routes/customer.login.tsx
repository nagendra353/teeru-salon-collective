import { createFileRoute } from "@tanstack/react-router";
import { RoleAuth } from "@/components/auth/TeeruAuth";

export const Route = createFileRoute("/customer/login")({
  head: () => ({ meta: [{ title: "Customer login — TEERU" }] }),
  component: () => <RoleAuth role="customer" />,
});
