import { createFileRoute } from "@tanstack/react-router";
import { RoleAuth } from "@/components/auth/TeeruAuth";

export const Route = createFileRoute("/customer")({
  component: () => <RoleAuth role="customer" />,
});
