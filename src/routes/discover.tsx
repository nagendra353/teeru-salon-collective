import { createFileRoute } from "@tanstack/react-router";
import { CustomerDiscoveryHome } from "@/components/customer-home/CustomerDiscoveryHome";

export const Route = createFileRoute("/discover")({
  component: CustomerDiscoveryHome,
});
