import { createFileRoute } from "@tanstack/react-router";
import { RoleAuth } from "@/components/auth/RoleAuth";
export const Route = createFileRoute("/owner/signup")({ component: () => <RoleAuth role="owner" mode="signup" /> });
