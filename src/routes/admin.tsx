import { createFileRoute } from "@tanstack/react-router";
import { RequireRole } from "@/components/auth/RequireRole";

export const Route = createFileRoute("/admin")({
  component: () => <RequireRole role="admin" loginPath="/admin/login" publicPaths={["/admin/login", "/forgot-password"]} />,
});
