import { createFileRoute } from "@tanstack/react-router";
import { RoleAuth } from "@/components/auth/RoleAuth";
export const Route = createFileRoute("/customer/login")({ component: () => <RoleAuth role="customer" /> });
