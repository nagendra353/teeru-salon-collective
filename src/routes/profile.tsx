import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  return (
    <section className="mx-auto min-h-[calc(100vh-8rem)] max-w-4xl px-5 py-12 md:px-8">
      <div className="mb-10">
        <p className="eyebrow">Your account</p>
        <h1 className="mt-3 font-display text-5xl text-foreground">My Profile</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Keep your contact details up to date for bookings and salon notifications.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
        <div className="surface p-6">
          <p className="eyebrow">Account</p>
          <h2 className="mt-3 font-display text-3xl">Welcome to Teeru</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Your profile details are used only to manage your appointments and rewards.
          </p>
          <div className="mt-8 rounded-xl border border-border/70 bg-secondary/40 p-4">
            <p className="text-sm font-medium text-foreground">Teeru Points</p>
            <p className="mt-2 font-display text-3xl text-primary">0</p>
            <a className="mt-3 inline-block text-sm text-primary underline-offset-4 hover:underline" href="/prive">
              View points and rewards
            </a>
          </div>
        </div>
        <form
          className="surface grid gap-5 p-6"
          onSubmit={(event) => {
            event.preventDefault();
            setSaved(true);
          }}
        >
          <div>
            <label className="text-sm font-medium text-foreground" htmlFor="profile-name">Full name</label>
            <input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className="mt-2 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground" htmlFor="profile-phone">Phone number</label>
            <input id="profile-phone" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Your phone number" type="tel" className="mt-2 w-full rounded-lg border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground" htmlFor="profile-email">Email address</label>
            <input id="profile-email" disabled placeholder="Your account email" className="mt-2 w-full rounded-lg border border-border bg-muted px-4 py-3 text-sm text-muted-foreground" />
          </div>
          <button type="submit" className="mt-2 inline-flex w-fit items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Save profile
          </button>
          {saved && <p className="text-sm text-primary" role="status">Profile details saved for this session.</p>}
        </form>
      </div>
    </section>
  );
}
