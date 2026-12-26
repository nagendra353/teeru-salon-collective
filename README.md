# TEERU Salon Collective
TEERU is a Hyderabad salon discovery and booking prototype with hairstyle previews and demo loyalty rewards.

## Intern handoff

Start with [`docs/INTERN_HANDOFF.md`](docs/INTERN_HANDOFF.md). It maps the repository paths, local commands, Cloudflare configuration, migration rules, and current verification status. The main implementation folders are `src/routes`, `src/components`, `src/lib`, `server/routes`, `migrations`, and `e2e`.

Build a polished, premium, mobile-first website for TEERU, a Hyderabad salon discovery and booking marketplace. This should be a complete, coherent customer-facing website, not a generic template.

PRODUCT PURPOSE
Help customers discover salons by locality, compare services/prices/ratings, book appointments online, preview hairstyles for men, women and kids, and earn loyalty rewards on repeat visits.

BRAND / ART DIRECTION
Create a distinctive luxury beauty-tech identity. Use a rich palette: deep midnight plum / near-black espresso backgrounds, warm champagne gold, muted bronze/copper accents, and ivory text/surfaces. Avoid cheap bright gradients, generic purple SaaS styling, excessive glassmorphism, and clutter. Use elegant editorial typography (high-contrast serif for key headlines paired with a clean modern sans-serif for UI). Strong whitespace, refined borders, soft shadows, premium photography, carefully controlled gold highlights. Make it feel like a high-end salon editorial brand with modern technology underneath.

LANDING PAGE
- Premium cinematic hero with a strong headline such as "Your look. Your salon. Your time." and clear CTAs "Explore salons" and "Try AI hairstyle".
- Include a tasteful 3D-inspired visual composition / floating image cards / layered salon imagery with subtle parallax, depth, and Framer Motion transitions. Use restrained motion: reveal-on-scroll, gentle hover lift, smooth page transitions, animated accents. Respect prefers-reduced-motion and keep performance/mobile usability strong.
- Trust/value strip, popular localities, featured salons, service categories, how it works, AI preview feature section, loyalty programme teaser, testimonials, and polished footer.
- Make navigation responsive with mobile menu and clear booking/AI preview entry points.

SALON DISCOVERY
- Area/locality-based salon browsing for Hyderabad. Include working locality filters/search for Gachibowli, Tellapur, Kondapur, Nallagandla, Financial District, Madhapur and nearby areas.
- Search by salon name/locality and filter by service category, gender served (men/women/unisex/kids), rating, and price range.
- Attractive salon cards with image, name, locality, rating, review count, starting price, tags, opening hours and "View details" / "Book now".
- Seed realistic DEMO salon data and clearly keep it as sample content; do not invent claims of real partnerships.

SALON DETAIL + BOOKING
- Salon detail view/page with gallery, address/locality, hours, service menu, duration, prices, stylist options, ratings/reviews (sample/demo clearly labelled).
- Build a functional booking flow: choose service, stylist (optional), date, available time slot, customer name, phone and confirm. Validate required fields and show a clear booking confirmation screen/state with booking reference. Use local/demo persistence if no backend is configured; label demo bookings honestly. Do not claim a real salon reservation has been transmitted.
- Make the booking flow usable on mobile and accessible.

AI HAIRSTYLE PREVIEW
- Dedicated AI hairstyle preview experience for MEN, WOMEN and KIDS, with separate category tabs and curated style choices (e.g. fade, textured crop, pompadour; layers, bob, curtain bangs; age-appropriate simple cuts).
- Let user upload a photo, show upload preview, select a hairstyle, and provide a polished before/after preview interface.
- If no actual image-generation API is configured, implement a visually convincing interactive prototype and explicitly label the transformation as a demo preview / not an actual AI-generated result. Do not fake a real AI transformation. Structure the feature so an image-generation API can be connected later.
- Include privacy messaging: photo is used for preview; no permanent storage unless explicitly implemented.

LOYALTY
- Create "Teeru Priv�" loyalty card / rewards area for repeat customers. Show points balance, tier progress (e.g. Silver / Gold / Black), rewards, visit history sample data and redemption interface. Clearly mark seeded values as demo. Include a join/register interaction and explain how points are earned, without promising actual rewards fulfilment until backend exists.

QUALITY / IMPLEMENTATION
- Build using the default Lovable full-stack TypeScript stack, React, Tailwind and shadcn/ui as appropriate. Use reusable components and clean architecture.
- Make all visible buttons, tabs, filters, search, menus, cards, booking steps and loyalty interactions work. No dead CTAs.
- Use responsive layouts and polished empty/loading/error states. Ensure contrast, keyboard accessibility, labels and reduced-motion support.
- Use high-quality relevant salon / hairstyle imagery via available image assets or image URLs. Do not use broken image placeholders.
- Add sensible SEO title/description, favicon treatment if supported, and clean route structure.
- Use sample data in a central data file so real salon inventory, booking backend, AI API and loyalty database can be connected later.
- Do not add payments or claim production integrations that are not configured.
- Prioritise visual quality and a working front-end prototype over fake backend functionality.

DELIVERABLE
A finished, cohesive TEERU website prototype with home, salon discovery, salon details, booking flow, AI hairstyle preview for men/women/kids, and Teeru Priv� loyalty experience.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/7d929531-f5fd-425b-bcf6-21c7b5142ace).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

