import { RoleAuth } from "./TeeruAuth";

/** Dedicated customer signup entry point; it cannot render login mode. */
export function CustomerSignupForm() {
  return <RoleAuth role="customer" mode="signup" forceSignup />;
}
