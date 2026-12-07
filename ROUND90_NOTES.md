# Round 90 — TURN for WebRTC: STOPPED AT THE STEP-0 FREE-TIER GATE

Status: **NOT implemented.** The brief's Step 0 gate failed closed on two
independent grounds (terms interpretation + credential scope). No TURN key
was created, no code was written, no worker secret was touched, nothing
deployed or committed. This file is the gate evidence so the round can be
picked up the moment either blocker clears.

---

## 1. What Cloudflare's official terms actually say (verified 2026-12-07)

Source: Cloudflare Realtime pricing page, fetched live from
`developers.cloudflare.com/realtime/pricing/` (page updated 2026-09-22):

> "Realtime billing is based on data sent from Cloudflare to your
> application. The SFU and TURN services cost $0.05 per GB of egress."
>
> "The first 1,000 GB each month is free. SFU and TURN share this
> allowance; they do not have independent free tiers. Realtime usage
> appears as a single line item on your Cloudflare bill."

Source: Cloudflare TURN FAQ (`developers.cloudflare.com/calls/turn/faq`,
official docs, via search extract):

> "Pricing for Cloudflare Realtime TURN service is $0.05 per GB of data
> used. Cloudflare's STUN service at `stun.cloudflare.com` is free and
> unlimited. There is a free tier of 1,000 GB before any charges start."

Facts established:
- A free allowance exists: **1,000 GB/month egress**, shared between the
  Realtime SFU and TURN.
- **No paid plan is required** — Realtime keys are creatable on a standard
  free account (this account is `standard`, created 2026-10-24); a
  third-party dashboard walkthrough shows "total due now is $0.00" at key
  creation. No source states a card is required to create a TURN key.
- Cloudflare's own STUN (`stun:stun.cloudflare.com:3478`) is free and
  unlimited (we currently use Google's; either is fine).

## 2. Why the gate still fails closed

### 2a. The product is metered by design — the user's rule is absolute
The user's settled rule (2026-11-24): free means **completely free — no
card, no metered billing**. Cloudflare TURN is a metered product with a
free allowance: past 1,000 GB/month it bills $0.05/GB, and the pricing
page describes **no hard stop at the allowance**. At Nảy Party's scale
(data-channel inputs only, kilobytes per match) 1,000 GB is ~10⁷ matches
— unreachable in practice — but "effectively free at our scale" is not
the same as "not metered", and the brief for this round ordered the gate
applied strictly: if TURN is not free under that rule, stop and report
the terms. That judgement (accept a metered-with-allowance product whose
allowance we cannot plausibly exhaust, or not) belongs to the user, not
to this round.

### 2b. The available API credential cannot create a key anyway
Even if 2a were waived, implementation is blocked from this environment:
- `GET /accounts/e0ae9a2a462bca70005d619a102e03cd/calls/turn_keys` →
  **HTTP 403**, error code **10000 "Authentication error"**.
- `GET /accounts/{id}/calls/apps` → same 403 class.
- The token itself verifies as **valid and active**
  (`GET /user/tokens/verify` → success) and works for its existing scope
  (`GET /accounts`, `GET /accounts/{id}/workers/scripts` both succeed).
  It simply has **no Calls/Realtime permission group**.
- It cannot even read its own permission groups
  (`GET /user/tokens/{id}` → 403, code 9109), so it cannot self-describe
  or self-extend its scope.
- The Cloudflare dashboard is unreachable from the sandbox (invisible
  Turnstile, established in earlier rounds), so the key cannot be
  created through the dashboard from here either.

## 3. Paths that unblock the round (parent/user picks one)

1. **User accepts the terms as-is** (1,000 GB/month free, metered beyond,
   no card needed to create the key) **and** creates the TURN key in the
   Cloudflare dashboard (Realtime → TURN → Create), storing the key id +
   secret in the Secure Vault. The worker then reads them as worker
   secrets; implementation proceeds exactly as briefed (endpoint
   `/api/ice`, per-request short-TTL credentials, STUN fallback, page
   fetch with silent fallback, rtc-check extension, relay-candidate
   labelling in the netmeter).
2. **User extends the API token** with the Calls (Edit) permission group;
   then the key can be created via API from here and wired as worker
   secrets without the secret ever appearing in chat or code.
3. **User rejects metered-with-allowance on principle** → Round 90 is
   closed as SKIP; Round 88B's STUN-only transport + Round 86 relay
   remains the design (its honesty box already states the consequence:
   hard-NAT households stay on the relay).

## 4. What was NOT done (per the gate instruction)

- No TURN key created; no credentials generated; no worker secrets read
  or written.
- No changes to `src/main.mjs`, `src/page.mjs`, `build.mjs`,
  `tests/rtc-check.mjs`, or `worker.mjs`. No build run. No deploy, no
  commit.
- The implementation design in the brief remains fully specified and
  ready to execute unchanged once a path in §3 is chosen.
