# TEERU publishing readiness

## Verified in this update
- Men (64), women (96) and kids (96) references are connected to the existing style studio, with category filters and search.
- Selection IDs are unique within each audience; every reference maps to a supported Fal hair-shape preset.
- Child photo upload and generation are disabled until guardian consent. Revocation removes the current photo/result; audience changes reset consent and photo.
- Existing Fal server function, endpoint, secret handling and booking logic are unchanged.
- Bookings and Privé remain explicitly browser-only demonstrations, not real salon appointments or rewards.

## Required before a production launch
1. Supply the category image sheets. GitHub main at 68bac07a2374e0583f083616b0751e4f6c226168 has catalogue code but no public/images/teeru directory or PNG sheets. No substitute hairstyle photos were invented. Catalogue cards currently show a scissors placeholder.
2. Import supplied sheets through lovable-assets, commit their .asset.json pointers, and populate src/data/catalogue-assets.ts with the pointer URLs keyed by catalogue image paths. Men/women/kids paths are namespaced to prevent same-filename collisions.
3. Verify FAL_KEY is a rotated key in Project Settings → Secrets. Never paste it in chat. Run a consented live portrait transformation and check the returned image; live Fal generation was not exercised in this update.
4. Approve privacy/retention wording for fal.ai-hosted photos and generated images. Current consent is a UI gate, not verified legal guardian identity.
5. For a real booking marketplace, connect real salon inventory, booking delivery and durable user/rate-limit storage. The current best-effort Fal limit is not production abuse protection.
6. Review phone and desktop views with the actual sheets, then explicitly approve Publish → Publish changes. This update does not publish the app.
