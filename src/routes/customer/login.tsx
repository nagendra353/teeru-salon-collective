import { createFileRoute } from "@tanstack/react-router";
import { RoleAuth } from "@/components/auth/TeeruAuth";

export const Route = createFileRoute("/customer/login")({
  component: CustomerLogin,
});

function CustomerLogin() {
  return <RoleAuth role="customer" mode="login" />;
}
