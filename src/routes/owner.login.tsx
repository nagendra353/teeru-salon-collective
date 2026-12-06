import { createFileRoute } from "@tanstack/react-router";
import { RoleAuth } from "@/components/auth/RoleAuth";
export const Route = createFileRoute("/owner/login")({ component: () => <RoleAuth role="owner" /> });
