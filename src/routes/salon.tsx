import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/salon")({
  beforeLoad: () => { throw redirect({ to: "/owner/login" }); },
});
