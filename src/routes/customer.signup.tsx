import { createFileRoute } from "@tanstack/react-router";
import { CustomerSignupForm } from "@/components/auth/CustomerSignupForm";
export const Route = createFileRoute("/customer/signup")({ component: CustomerSignupForm });
