# Course Platform Implementation Plan

## Product and stack

Build a single-instructor course platform for students to discover courses, purchase access, watch lessons, and track progress. The only admin is configured by email. Students can sign up with email/password or Google, and must verify their email before checkout.

Continue in the existing Next.js 16.5.3 App Router project with TypeScript. Use shadcn/ui throughout the public site, student experience, and admin screens. Support desktop, tablet, and mobile with a neutral visual style. Deploy on Vercel. Use Neon Postgres and Neon Managed Better Auth, ImageKit for media, Polar for checkout and billing, and Sentry for error monitoring.

Use Drizzle as the TypeScript database and migration layer. This is a plan default because no ORM was selected. Read the installed Next.js documentation and current official integration guides before implementation.

## Implementation sequence

### 1. Foundation and authentication

- Configure the existing Tailwind v4 project with the current shadcn/ui CLI and neutral theme.
- Set up Neon branches and environment variables for local development, Vercel previews, and production.
- Configure Neon Auth with email/password, Google sign-in, and required email verification. Keep admin authorization server-side and allow only the configured admin email to receive the admin role.
- Use Neon shared email delivery during development and testing. Configure a dedicated email sender before public production use.
- Add Sentry and verify that server and client errors are reported without exposing secrets.

### 2. Data model and admin content tools

Create migrations for users and roles, courses, ordered sections, ordered lessons, lesson attachments, media references, progress, purchase and subscription state, webhook event IDs, and account status.

Courses have draft, published, and archived states. Lessons store Markdown, video references, preview status, and downloadable files. Each course stores its own starting price, initially $25 USD. The global monthly plan starts at $50 USD per month. Lifetime access starts at $250 USD once.

Build admin screens for creating and editing courses, sections, and lessons. Include Markdown editing with preview, student-view previews for drafts, publish and archive actions, drag-and-drop ordering with keyboard support, and direct browser uploads to ImageKit. An admin-only server route creates short-lived upload credentials. Keep the ImageKit private key on the server.

Treat removed content as archived content. Hide it from public listings and students who gain access after removal. Students who were entitled when it was removed continue to see the content and keep their progress while they retain a qualifying entitlement. Preserve referenced media assets for those students.

### 3. Public site, student area, and player

- Build a landing page with all published courses and all three pricing options.
- Build public, indexable course sales pages with description, preview video, curriculum, visible locked lessons, and purchase buttons based on the student’s entitlements.
- Make free preview lessons available without sign-in. Protect all other lesson content and attachments with server-checked access.
- Build a student dashboard with My Courses, Continue Watching, and progress bars.
- Build the responsive lesson player with video, Markdown content, downloads, curriculum navigation, and next/previous lesson navigation.
- Let students mark a lesson complete. Save video position every five seconds and on pause or lesson exit. Sync progress across devices.
- Add metadata and sitemap entries for public pages. Keep dashboard, admin, and protected lesson routes out of search results.

### 4. Polar billing and access control

Create checkout sessions on the server for authenticated, verified students, linked to their app user ID. Use Polar’s hosted customer portal for billing, invoices, and subscription management. The checkout return page shows status only. Verified webhooks grant or remove access.

Track webhook event IDs for idempotency and process events against current customer and subscription state so repeated or late events cannot duplicate entitlements. Keep an app-side projection of Polar state for fast lesson access checks.

Apply these access rules:

- A free preview is available without sign-in.
- A paid single-course purchase gives permanent access to that course. Changing the price does not remove access.
- An active monthly subscription gives access to all published courses, including courses published later.
- Lifetime access gives access to all published courses, including courses published later.
- A scheduled cancellation keeps monthly access through the end of the paid period.
- A failed renewal removes access immediately in the app. A recovered payment restores access.
- A refund removes access tied to the refunded purchase. A full refund removes that purchase’s access. A partial refund preserves access.
- When a lifetime purchase is confirmed by webhook, grant lifetime access and immediately cancel the active monthly subscription with no refund or credit for unused time.
- Monthly subscribers do not see per-course purchase buttons, but they can see the lifetime upgrade. Hide the lifetime purchase option from lifetime owners.
- A blocked or deleted account cannot use the app even if Polar still reports an entitlement.

### 5. Media protection, account controls, and release

Mark paid videos and downloadable files private in ImageKit. For every protected resource request, verify the signed-in user and entitlement before signing or issuing access. Use ImageKit’s adaptive HLS player where practical, with server-generated signed URLs refreshed as resources load. Start with a one-hour expiry. If adaptive streaming is still processing after upload, show a processing state and allow retry.

Add an admin student list with ownership details and Block, Unblock, and Delete Account actions. Blocking is reversible, denies sign-in and course access, and preserves records. Deleting removes the app account and access, while leaving the Polar subscription active. Show that billing consequence in the confirmation and provide the Polar customer portal link. Keep a minimal deletion record so later webhooks cannot restore access. Students cannot delete their own accounts.

Configure Vercel preview and production environments with separate credentials. Before public launch, configure the production domain, trusted Neon Auth origins, the admin email, Google OAuth credentials, a production email sender, ImageKit settings, Polar products and webhooks, Sentry, and Polar’s merchant review and payout details.

## Acceptance checks

- Verify sign-up, email verification, Google sign-in, password reset, and server-side admin protection.
- Verify the full access matrix for previews, single-course purchases, monthly access, lifetime access, refunds, failed renewals, payment recovery, and scheduled cancellation.
- Verify duplicate and out-of-order Polar webhooks do not grant or remove access incorrectly. Verify a checkout redirect alone never grants access.
- Verify lifetime purchase cancels monthly billing immediately after the paid webhook, without refunding unused time.
- Verify block, unblock, and account deletion. A deleted student loses app access while their subscription remains active in Polar.
- Verify archived content and lesson progress remain available to students who were entitled when content was archived.
- Verify unauthorized students cannot get signed video or attachment URLs, and no private ImageKit key reaches the browser.
- Verify progress saving, cross-device resume, manual completion, responsive layouts, and keyboard access to admin ordering controls.

## Assumptions and unresolved setup

- Drizzle is the database layer default. No ORM preference was specified.
- A one-hour signed URL lifetime and five-second progress save interval are implementation defaults.
- Neon shared email is for development and testing. A production email sender and domain still need setup.
- Expected student count and launch date are unknown, so the plan targets an early-stage deployment.
- Check ImageKit upload and video-processing limits against the actual course file sizes before publishing.
- Deleting a student account does not cancel or refund the Polar subscription. The student can still cancel it through Polar’s portal.
