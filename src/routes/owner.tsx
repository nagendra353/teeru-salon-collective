import { createFileRoute, redirect } from "@tanstack/react-router";
import { RequireRole } from "@/components/auth/RequireRole";

export const Route = createFileRoute("/owner")({
  beforeLoad: ({ location }) => {
    // Only redirect the bare /owner landing path. Child routes such as
    // /owner/login must remain reachable.
    if (location.pathname === "/owner") {
      throw redirect({ to: "/owner/login" });
    }
  },
  component: () => <RequireRole role="salon_owner" loginPath="/owner/login" publicPaths={["/owner/login", "/owner/signup", "/forgot-password"]} />,
});
