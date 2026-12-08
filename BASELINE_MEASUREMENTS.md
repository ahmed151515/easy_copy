# Easy Copy — Baseline Performance Measurements (Before Optimization)

**Date Recorded:** 2026-09-30T20:56:29Z  
**Target Environment:** Supabase Cloud Edge Functions (Live Production)  
**Endpoint:** `https://dqhtgmppctbconhajisq.supabase.co/functions/v1/sessions`  
**Measurement Method:** Direct HTTP roundtrip latency measured via high-resolution timer (`performance.now()`) across 5 sequential lifecycle samples, driven by `scripts/benchmark_production.mjs`. Sample 1 includes a cold-start penalty.

---

## 1. Summary Statistics (Milliseconds)

| Operation | Description | Min (ms) | Max (ms) | Avg (ms) | Median (ms) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **POST /sessions** | Create Session | **371** | **1277** | **603** | **454** |
| **GET /sessions** (Credentials) | Join Session | **469** | **683** | **555** | **518** |
| **GET /sessions** (Token) | Restore Session | **410** | **490** | **452** | **445** |
| **DELETE /sessions** | Terminate Session | **295** | **581** | **451** | **425** |

---

## 2. Individual Sample Records

| Sample # | Session Identifier | Create (ms) | Join (Creds) (ms) | Restore (Token) (ms) | Delete (ms) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Sample 1 | `bench_1790790975804_1` | 1277 | 683 | 490 | 403 |
| Sample 2 | `bench_1790790978664_2` | 533 | 484 | 445 | 552 |
| Sample 3 | `bench_1790790980680_3` | 454 | 469 | 480 | 295 |
| Sample 4 | `bench_1790790982379_4` | 371 | 621 | 435 | 425 |
| Sample 5 | `bench_1790790984316_5` | 381 | 518 | 410 | 581 |

---

## 3. Analysis & Key Takeaways

1. **Create Session (Median ~454 ms):**
   - Dominated by the `bcrypt-ts` hash (cost factor 10) executed in the Deno isolate, plus one DB insert.
   - Replacing bcrypt with native WebCrypto PBKDF2-SHA256 (600,000 iterations, ~84 ms measured locally) removes the largest single CPU cost per request.

2. **Join Session (Median ~518 ms):**
   - Combines a DB session lookup, `bcrypt-ts` compare, and two sequential DB queries (notes, then files).
   - PBKDF2 verification plus parallel notes/files queries attacks both costs on this path.

3. **Restore Session (Median ~445 ms):**
   - No hashing here; cost is JWT verification plus two sequential DB queries.
   - Running notes and files queries via `Promise.all` removes one full database roundtrip.

4. **Delete Session (Median ~425 ms):**
   - Session lookup plus cascading cleanup; no hashing involved. Not a primary optimization target.

5. **Cold start:** Sample 1 create hit 1277 ms, roughly 2.5x the warm median — indicates a meaningful cold-start penalty worth watching after shipping (smaller bundle without bcrypt-ts may help).

6. **Status:** Baseline refreshed on 2026-09-30 before optimization implementation. Ready for before/after comparison via `scripts/benchmark_production.mjs`.

---

# Post-Optimization Measurements (After Deploy)

**Date Recorded:** 2026-09-30T22:22:14Z  
**Deployed Revision Verification:** `supabase functions download sessions --project-ref dqhtgmppctbconhajisq` — deployed source SHA256 matches the local working tree byte-for-byte for `sessions/index.ts` and `_shared/crypto.ts`; no `bcrypt` reference exists in the deployed bundle.  
**Method:** Identical to the baseline (`scripts/benchmark_production.mjs`), run twice: Run A = 15 lifecycle samples, Run B = 20 lifecycle samples. Sample 1 of each run includes a cold-start penalty. An initial 5-sample pass immediately after deploy was discarded (post-deploy cold isolate inflated sample 1 to create 2297 ms).

## 4. Post-Optimization Run A — Summary Statistics (Milliseconds)

| Operation | Min (ms) | Max (ms) | Avg (ms) | Median (ms) |
| :--- | :--- | :--- | :--- | :--- |
| **POST /sessions** | 379 | 1177 | 495 | 441 |
| **GET /sessions** (Credentials) | 371 | 588 | 485 | 479 |
| **GET /sessions** (Token) | 324 | 475 | 397 | 396 |
| **DELETE /sessions** | 300 | 687 | 452 | 449 |

### Run A — Individual Samples

| Sample # | Create | Join (Creds) | Restore (Token) | Delete |
| :--- | :--- | :--- | :--- | :--- |
| 1 (cold) | 1177 | 588 | 428 | 449 |
| 2 | 638 | 463 | 396 | 457 |
| 3 | 463 | 538 | 435 | 451 |
| 4 | 408 | 460 | 362 | 449 |
| 5 | 449 | 492 | 426 | 398 |
| 6 | 465 | 559 | 432 | 438 |
| 7 | 441 | 488 | 365 | 687 |
| 8 | 431 | 371 | 353 | 451 |
| 9 | 379 | 431 | 475 | 444 |
| 10 | 440 | 471 | 415 | 433 |
| 11 | 451 | 450 | 391 | 451 |
| 12 | 389 | 374 | 408 | 479 |
| 13 | 396 | 548 | 387 | 300 |
| 14 | 465 | 479 | 355 | 442 |
| 15 | 437 | 561 | 324 | 445 |

## 5. Post-Optimization Run B — Summary Statistics (Milliseconds)

| Operation | Min (ms) | Max (ms) | Avg (ms) | Median (ms) |
| :--- | :--- | :--- | :--- | :--- |
| **POST /sessions** | 326 | 932 | 447 | 422 |
| **GET /sessions** (Credentials) | 359 | 816 | 505 | 498 |
| **GET /sessions** (Token) | 292 | 583 | 409 | 404 |
| **DELETE /sessions** | 296 | 607 | 458 | 454 |

### Run B — Individual Samples

| Sample # | Create | Join (Creds) | Restore (Token) | Delete |
| :--- | :--- | :--- | :--- | :--- |
| 1 (cold) | 932 | 577 | 448 | 398 |
| 2 | 497 | 487 | 421 | 496 |
| 3 | 432 | 816 | 462 | 499 |
| 4 | 401 | 509 | 433 | 607 |
| 5 | 414 | 477 | 370 | 457 |
| 6 | 411 | 604 | 377 | 459 |
| 7 | 427 | 484 | 367 | 469 |
| 8 | 399 | 508 | 416 | 447 |
| 9 | 418 | 390 | 384 | 432 |
| 10 | 447 | 512 | 415 | 421 |
| 11 | 454 | 553 | 292 | 449 |
| 12 | 410 | 442 | 355 | 386 |
| 13 | 425 | 471 | 378 | 417 |
| 14 | 426 | 359 | 421 | 296 |
| 15 | 410 | 526 | 424 | 451 |
| 16 | 409 | 430 | 583 | 441 |
| 17 | 454 | 367 | 392 | 474 |
| 18 | 451 | 518 | 393 | 501 |
| 19 | 326 | 595 | 372 | 544 |
| 20 | 407 | 479 | 476 | 519 |

## 6. Before / After Comparison (warm samples only, cold sample 1 excluded)

Baseline warm: n=4. After warm (Runs A + B combined): n=33.

| Operation | Before Min | Before Avg | Before Median | After Min | After Avg | After Median | Δ Avg | Δ Median |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **POST /sessions** | 371 | 435 | 418 | 326 | 432 | 427 | **-3 (-0.7%)** | +9 (+2.2%) |
| **GET /sessions** (Credentials) | 469 | 523 | 501 | 359 | 491 | 484 | **-32 (-6.1%)** | -17 (-3.4%) |
| **GET /sessions** (Token) | 410 | 443 | 440 | 292 | 402 | 393 | **-41 (-9.3%)** | -47 (-10.7%) |
| **DELETE /sessions** (control) | 295 | 463 | 489 | 296 | 457 | 451 | -6 (-1.3%) | -38 (-7.8%) |

Notes:
- `DELETE` is the control: its code path was not functionally changed, so its spread (~±8% median, ~±1-3% average) approximates the noise floor of this client-side measurement method.

## 7. Local KDF Cost Comparison (Deno 2.9, same machine)

| KDF | Operation | Measured |
| :--- | :--- | :--- |
| `bcrypt-ts` cost factor 10 (old) | hash | 59.8 – 82.6 ms |
| `bcrypt-ts` cost factor 10 (old) | compare | 63.4 – 112.2 ms |
| PBKDF2-SHA256 600,000 (new) | hash | 83.6 ms |
| PBKDF2-SHA256 600,000 (new) | verify | 78.5 ms |

## 8. Analysis & Conclusions

1. **Create Session is CPU-neutral.** PBKDF2-SHA256 600k costs about the same as `bcrypt-ts` cost factor 10 (~60-110 ms locally each). The earlier assumption that bcrypt-ts consumed 600-900 ms per hash was not confirmed by measurement, so no create-latency win was expected — and none was observed (-0.7% avg, within noise).
2. **Restore Session improved the most (-9.3% avg, -10.7% median, ~41-47 ms).** This matches the one change that directly touches that path: `notes` + `files` queries now run via `Promise.all` instead of sequentially.
3. **Join Session improved modestly (-6.1% avg, ~32 ms).** Same parallel-query benefit, partially diluted by the KDF verification on this path.
4. **Delete Session is flat (-1.3% avg).** Correct behavior for an unchanged control; it also shows client-side noise is small on averages but can reach ~8% on medians with small sample sizes.
5. **Cold start remains the largest single-request cost** (create: 932-2297 ms on first sample after idle). The optimization did not change this materially.
6. **Non-latency benefits shipped:** `bcrypt-ts` dependency removed from all bundles (delete `deno.json` entry + lockfile), OWASP-recommended 600k PBKDF2 iteration count, self-describing hash format, and error logging no longer blocks responses (`EdgeRuntime.waitUntil`). These do not show up in client-side roundtrip numbers.
7. **Measurement caveat:** timings include client→Supabase network RTT (~300-400 ms floor observed), which dominates all operations. Cloud-side CPU metrics (Supabase Dashboard → Edge Functions → Metrics) are the reliable way to compare function CPU time; this document captures end-to-end latency only.
8. **Legacy note:** sessions hashed with bcrypt before the deploy are rejected by the new verifier (fail-closed). All such sessions expire within 60 minutes of their creation.

