# TEERU publishing readiness

## Verified in this update
- Men (64), women (96) and kids (96) references are connected to the existing style studio, with category filters and search.
- Selection IDs are unique within each audience; every reference maps to a supported Fal hair-shape preset.
- Child photo upload and generation are disabled until guardian consent. Revocation removes the current photo/result; audience changes reset consent and photo.
- Existing Fal server function, endpoint, secret handling and booking logic are unchanged.
- Bookings and Privé remain explicitly browser-only demonstrations, not real salon appointments or rewards.

## Required before a production launch
1. All 34 image sheets from commit 9a4d4bc485a24385f3e414d34ffd9d2a827ee239 were matched by Git blob hash and imported through lovable-assets. The catalogue registry uses committed asset pointers; originals remain at the synced repository paths.
2. Confirm category crops on desktop and phone before requesting publication. The current catalogue references 32 of the 34 supplied sheets; the two additional men’s sheets are retained without inventing catalogue entries.
3. Verify FAL_KEY is a rotated key in Project Settings → Secrets. Never paste it in chat. Run a consented live portrait transformation and check the returned image; live Fal generation was not exercised in this update.
4. Approve privacy/retention wording for fal.ai-hosted photos and generated images. Current consent is a UI gate, not verified legal guardian identity.
5. For a real booking marketplace, connect real salon inventory, booking delivery and durable user/rate-limit storage. The current best-effort Fal limit is not production abuse protection.
6. Review phone and desktop views with the actual sheets, then explicitly approve Publish → Publish changes. Publication is explicitly requested by the user for this update; a scheduled publish does not confirm deployment completion.
