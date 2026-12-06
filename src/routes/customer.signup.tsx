import { createFileRoute } from "@tanstack/react-router";
import { RoleAuth } from "@/components/auth/RoleAuth";
export const Route = createFileRoute("/customer/signup")({ component: () => <RoleAuth role="customer" mode="signup" /> });
