# Security Summary

**Reviewed Files**: 14
**Issues Resolved**: 6

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Missing Rate Limiting | `server.ts` | 36 | Auth endpoints (`/api/admin/login`, `/api/auth/login`) and submission routes had no brute-force throttling. | High | Fixed | Added sliding-window per-IP rate limiters (`authStrictLimiter`, `submitLimiter`, `apiGlobalLimiter`) returning HTTP 429 with `Retry-After`. |
| Unbounded Password Hashing | `server.ts` | 124 | `scryptSync` hashed passwords without a maximum length bound, creating a CPU exhaustion risk on oversized inputs. | Medium | Fixed | Enforced `MAX_PASSWORD_LEN = 128` before `scryptSync` and timing-safe comparisons. |
| Image Upload Spoofing | `server.ts` | 645 | `/api/admin/upload` checked the base64 MIME prefix without inspecting binary magic bytes or setting `CSP` on `/uploads`. | Medium | Fixed | Added `hasValidImageMagicBytes` check (PNG, JPEG, WebP signatures) plus `Content-Security-Policy: default-src 'none'` and `nosniff` on `/uploads`. |
| Banner Route Injection | `server.ts` | 887 | Banner `ctaTarget` accepted arbitrary strings without restricting to internal routes. | Medium | Fixed | Added `isSafeInternalRoute` enforcing leading `/` without `//` or HTML characters. |
| Untrusted Host Header in SEO | `server.ts` | 177 | `/sitemap.xml` and `/robots.txt` interpolated `req.get('host')` without hostname validation when `APP_URL` was unset. | Low | Fixed | Added `resolveSafeBaseUrl` validating the `Host` header against a strict hostname/port allowlist pattern. |
| Out-of-Stock Web Checkout | `server.ts` | 455 | Web checkout accepted products marked `inStock: false`. | Low | Fixed | Enforced `product.inStock` check on `Web Checkout` orders while keeping WhatsApp enquiry available. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| Secrets & Credentials | `server.ts`, `.env.example` | No hardcoded passwords or keys; `ADMIN_PASSCODE` and `SESSION_SECRET` load from `process.env` with salted `scrypt` fallback setup. |
| Session Tokens | `server.ts`, `src/context/StoreContext.tsx` | HMAC-SHA256 signed Bearer tokens verified with `crypto.timingSafeEqual` and stored strictly in React memory (never `localStorage`). |
| Path Traversal | `server.ts` | Image uploads generate UUID filenames and verify `targetPath.startsWith(UPLOADS_DIR + path.sep)`. |
| Safe Rendering & URLs | `src/utils/format.ts`, `src/` | React JSX auto-escaping everywhere (zero `dangerouslySetInnerHTML`) and `sanitizeExternalUrl` restricts links to `http:` / `https:`. |
| Dependency Audit | `bun.lock` | `bun audit` checked 261 packages with 0 known vulnerabilities. |

## PoC Verification

### Unauthenticated & Brute-Force Protection on Admin Login
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Brute-Force Rate Limiting & Unbounded Hash Input |
| Impact | High |
| Affected File | `server.ts:36`, `server.ts:570` |
| Test Scenario | Repeated `POST /api/admin/login` requests or oversized 100KB password payload |

#### How It Was Fixed
Added `authStrictLimiter` (12 attempts per 15 minutes per IP) and `MAX_PASSWORD_LEN = 128` prior to `crypto.scryptSync` and SHA-256 timing-safe comparison.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Request arrives at `POST /api/admin/login` (`server.ts:570`) | Enters `authStrictLimiter` middleware |
| 2 | After 12 attempts in 15m (`server.ts:55`), or if `password.length > 128` (`server.ts:132`) | Rate limiter returns `429` or auth rejects immediately without running `scryptSync` |
| 3 | Unauthenticated requests to `/api/admin/*` hit `requireAdmin` (`server.ts:166`) | Missing/invalid Bearer token returns `403` |

#### Conclusion
**Fix Verified** - Repeated guessing, oversized password CPU exhaustion, and unauthorized admin API access are blocked before reaching protected logic.

### Disguised File Upload Blocking
#### Summary
| Field | Value |
|---|---|
| Issue Type | File Upload Content Spoofing |
| Impact | Medium |
| Affected File | `server.ts:187`, `server.ts:645` |
| Test Scenario | `POST /api/admin/upload` sending `data:image/png;base64,PGh0bWw+PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==` (HTML disguised as PNG) |

#### How It Was Fixed
Added `hasValidImageMagicBytes` verifying PNG/JPEG/WebP binary headers and configured `Content-Security-Policy: default-src 'none'` on `/uploads`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Payload arrives at `/api/admin/upload` (`server.ts:645`) | Verified as admin via `requireAdmin` |
| 2 | Base64 buffer decoded (`server.ts:654`) and checked by `hasValidImageMagicBytes` (`server.ts:187`) | First bytes `0x3c 0x68 0x74 0x6d` (`<htm`) fail PNG `0x89 0x50 0x4e 0x47` check |
| 3 | Handler returns HTTP 400 before `fs.writeFileSync` | **Handled Safely** |

#### Conclusion
**Fix Verified** - Disguised non-image payloads are rejected before touching disk, and `/uploads` refuses script execution.
