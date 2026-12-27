# MARINA TOWER --- PROJECT BRAIN

> **Purpose:** Persistent project context for Antigravity and future
> coding agents. Read this file before taking action. It exists to
> prevent repeated codebase exploration, unnecessary tool calls,
> duplicated implementation, architectural drift, and wasted development
> credits.
>
> **Project status:** Planning / initial implementation unless the
> Progress Log at the end says otherwise.
>
> **Source of truth:** This file records approved architecture and
> decisions. The actual repository, asset inventory, and explicitly
> approved changes remain authoritative where they contain newer
> verified information.

------------------------------------------------------------------------

## 1. Mission and product definition

Build **Marina Tower**, a premium, cinematic, interactive real-estate
website for an apartment tower.

This is not a generic property listing template. Its central experience
is:

1.  A full-screen dusk photograph of the actual tower.
2.  Interactive residential floors overlaid on the photograph.
3.  A visitor can hover, tap, click, or keyboard-select a floor.
4.  The selected floor is reflected in a synchronized information panel
    and slider.
5.  Pressing **Enter** triggers a cinematic approach to the selected
    floor.
6.  The experience continues into the supplied architectural frame
    sequence, then the visitor can explore supplied apartment
    photographs.
7.  The visitor can register interest in one floor.
8.  The site communicates clearly that registration is an expression of
    interest, not a booking or reservation.

The website must use the owner's supplied media. Never substitute stock
images, generated property images, invented architectural details, or
fabricated project facts.

### Product principles

-   Premium, restrained, architectural, cinematic.
-   Accurate before decorative.
-   Real media before placeholders.
-   Native browser scrolling.
-   Responsive and keyboard accessible.
-   Performance-conscious image rendering.
-   Privacy and security built into the registration flow.
-   No claim of completion without browser evidence.

------------------------------------------------------------------------

## 2. Critical operating rule: avoid wasting inspection time and credits

### Read this file first

At the beginning of every session: 1. Read this `BRAIN.md` / `brain.md`.
2. Read the Progress Log and Current Task section. 3. Check only the
files directly relevant to the current task. 4. Continue from the
recorded state.

Do **not** repeatedly inspect the whole repository.

### One-time initial inspection

A one-time inspection is required only if no verified inventory has been
recorded yet: - Inspect the relevant media directories. - Count frames
and room images. - Record actual dimensions, formats, filenames,
sequence order, and total sizes. - Identify the main dusk tower
photograph. - Identify the first frame that genuinely shows the
apartment interior. - Generate a contact sheet if it materially helps
identify the sequence. - Record the findings in this file or a dedicated
`docs/MEDIA_INVENTORY.md`.

After the inventory is recorded and verified, do not repeat it unless: -
files were added, removed, renamed, or replaced; - the inventory is
contradicted by runtime behaviour; - the user explicitly asks for a
re-audit.

### Targeted code inspection

When implementing a task: - Inspect only the relevant component,
utility, stylesheet, API route, config, and directly related types. -
Use search for a symbol or filename when the location is unknown. - Do
not dump or reread the entire codebase. - Do not inspect unrelated files
"for context". - Do not regenerate architecture plans after every small
change. - Do not reinstall dependencies if the lockfile and
`node_modules` already establish the installed state. - Do not rerun
expensive asset processing unless source assets, settings, or outputs
changed. - Do not regenerate contact sheets unless the media changed or
a new visual comparison is needed.

Before opening a file, state internally what question that file will
answer. If no concrete question exists, do not inspect it.

### Preserve knowledge

When a meaningful decision or verified result changes: - Update this
file's relevant section. - Update the Progress Log. - Record exact
filenames, commands, outcomes, and unresolved issues. - Do not record
guesses as facts.

Do not delete earlier decisions that explain why the architecture
exists. Mark them superseded and record the replacement.

------------------------------------------------------------------------

## 3. Mandatory workflow and approval gates

The user wants incremental work. Follow this sequence:

1.  Inspect supplied assets and report findings.
2.  Propose a concise implementation plan.
3.  **Wait for explicit approval before modifying the project.**
4.  Implement one approved stage.
5.  Run the relevant app or test.
6.  Verify in a real browser.
7.  Capture and show an actual screenshot when a visual stage changes.
8.  Report what passed, failed, or remains untested.
9.  **Wait for approval before starting the next major stage.**

Do not interpret silence as approval.

### Approval boundaries

Approval is required before: - initializing or replacing the application
architecture; - changing the approved stack; - bulk media conversion or
upscaling; - modifying or replacing original media; - changing floor
geometry assumptions; - changing registration/security architecture; -
moving to the next major implementation stage.

Small bug fixes within the currently approved stage may proceed without
a new approval, provided they do not expand scope or change
architecture. Still report the fix and its test evidence.

### Never

-   Claim something works without testing it.
-   Claim a screenshot exists if it was not captured.
-   Claim a test passed if it was not run.
-   Hide errors or weaken validation to make a test pass.
-   fabricate floor counts, dimensions, prices, availability, amenities,
    awards, reviews, contacts, developer details, or location
    information.
-   replace, overwrite, or delete original media.
-   silently add a second competing implementation.
-   add nonfunctional controls.
-   use fake registration success messages.
-   expose personal registration data.

If blocked, explain the exact blocker and ask only for the decision or
input that is genuinely required.

------------------------------------------------------------------------

## 4. Approved technology architecture

### Primary stack

**Frontend** - React - Vite - Strict TypeScript - HTML Canvas for frame
rendering - SVG or equivalent accessible interaction overlay for floor
polygons - Plain CSS

**Backend** - Node.js - TypeScript - API integrated with the Vite
development workflow - Upstash Redis in production - In-memory
registration store for local development when Redis credentials are
absent

**Libraries** - Zod 4.6.7 or newer, using a compatible patched release -
Sharp 0.35.6 or newer, using a compatible patched release - GSAP may be
used for the controlled camera/fly-in transition - A panorama viewer may
be used only if required for verified 360-degree images; keep the
dependency lightweight and justified

Verify package versions and compatibility before installation. Keep the
lockfile committed and reproducible.

### Explicitly prohibited

-   No Lenis.
-   No video element for the frame sequence.
-   No scroll hijacking.
-   No artificial scroll smoothing.
-   No mandatory 3D model files.
-   No `dangerouslySetInnerHTML`.
-   No monolithic application component.
-   No unnecessary animation framework.
-   No external font dependency at runtime.
-   No secrets in client-side code.

### Architecture principle

Use one shared floor configuration and one selected-floor state
across: - tower polygon interaction; - floor slider; - information
panel; - Enter transition; - tour context; - registration prefill; -
Back to tower restoration.

Do not build separate floor-selection systems for separate screens.

The optional calibration page must consume and export the same floor
data format as the main application.

### Suggested structure

Adapt to the actual repository rather than forcing this exact structure:

``` text
public/
  frames/
    desktop/
    mobile/
  images/
  fonts/
  floors.json

src/
  components/
    LoadingScreen/
    Navigation/
    TowerOpening/
    FloorSelector/
    FloorOverlay/
    CinematicTransition/
    TourCanvas/
    RoomExplorer/
    RoomGallery/
    Amenities/
    Registration/
    Footer/
  config/
  hooks/
  lib/
  styles/
  types/

server/
  api/
  middleware/
  services/
  validation/

scripts/
  convert-frames.ts
  validate-frames.ts
  generate-contact-sheet.ts

raw/                 # original source; excluded from Git/build
photos/              # original source; excluded from build unless explicitly needed
.env.example
.gitignore
package.json
vite.config.ts
tsconfig.json
vercel.json
README.md
brain.md
```

Do not create empty folders or boilerplate files without a current
implementation need.

------------------------------------------------------------------------

## 5. Media sources and their distinct roles

The project may contain some or all of:

``` text
raw/frames/           # sequential frames, expected about 480
raw/rooms/            # room images, if supplied here
photos/tower/         # dusk tower hero photograph
photos/rooms/         # apartment room photographs
```

The actual directory names may differ. Verify once and record the actual
paths in the Media Inventory.

### Do not confuse the assets

**Dusk tower photograph** - Main opening-screen image. - Base image for
floor polygons and hover lighting. - Used for the floor selection
experience.

**Sequential frame set** - Cinematic journey from outside the tower to
inside the apartment. - Used by the scroll-driven tour and, where
visually continuous, the fly-in transition.

**Room photographs** - Apartment room exploration. - Use original
filenames as navigation labels, excluding extensions. - Do not replace
with generated or stock photographs.

The tower photograph and frame sequence may show different camera
positions. Verify whether they depict the same building and whether
their visual perspectives can support a convincing transition. Never
hide a mismatch with an invented 3D effect.

### Media inventory record

Record: - Actual source path. - Filename. - File type. - Pixel width and
height. - File size. - Sequence index, where applicable. -
Decode/validity status. - Whether the image is a 360-degree panorama
candidate. - Notes on continuity or quality.

Once verified, refer to this inventory rather than rescanning all media.

------------------------------------------------------------------------

## 6. Frame conversion pipeline

Expected footage: approximately 480 sequential frames at 24 FPS, but the
actual count and rate must be measured rather than assumed.

Create a configurable conversion script.

### Rules

-   Preserve original files.
-   Preserve chronological ordering.
-   Default to using every second source frame.
-   Allow configurable frame skipping.
-   Convert to WebP.
-   Generate desktop and mobile variants.
-   Preserve aspect ratio.
-   Never upscale in the script.
-   Do not silently skip conversion errors.

### Resolution policy

-   Desktop target: 1920px wide.
-   If the source supports 2560px and the quality/size trade-off is
    worthwhile, use 2560px.
-   Mobile target: 960px wide.
-   Never enlarge an image beyond its original dimensions.

If source frames are below 1920px wide: - report the exact source
dimensions; - explain the quality limitation; - recommend Real-ESRGAN as
an optional separate preprocessing operation; - do not upscale
automatically; - wait for approval before external upscaling.

### Output convention

``` text
public/frames/
  desktop/
    frame-0001.webp
    frame-0002.webp
  mobile/
    frame-0001.webp
    frame-0002.webp
```

Use deterministic zero-padded names.

Generate a manifest containing source name, output name, index,
dimensions, byte size, and conversion status.

Run conversion only when: - source media changes; - conversion settings
change; - expected outputs are missing or invalid.

Do not repeatedly reconvert unchanged frames.

Exclude `raw/` and original source media from Git and production output.
Keep generated optimized assets in the build.

------------------------------------------------------------------------

## 7. Visual design system

### Colours

``` css
:root {
  --background: #050505;
  --text: #ffffff;
  --gold: #c7a56a;
  --line: #1a1a1a;
}
```

### Fonts

Self-host: - Tenor Sans for headings. - Figtree for body copy and
controls.

Do not load fonts from Google Fonts at runtime.

### Art direction

-   Quiet luxury.
-   Architectural editorial.
-   Cinematic photography.
-   Restrained gold.
-   Strong negative space.
-   Refined serif-like heading treatment using Tenor Sans.
-   Subtle frosted glass.
-   Calm, deliberate animation.
-   No generic property-template appearance.
-   No excessive gradients, glowing decorations, or gratuitous motion.

Do not invent property copy. Use only user-provided or source-verified
facts. Where facts are missing, use neutral descriptive wording or
clearly marked demo content.

------------------------------------------------------------------------

## 8. Loading screen and image readiness

Loading screen: - Text: `MARINA TOWER` - A subtle sweeping light across
the title. - Gold progress bar: 250px × 4px.

### Loading sequence

1.  Load the critical tower opening image and required interface assets.
2.  Begin progressive loading/decoding of the tour sequence.
3.  Once every eighth frame in the required preload sequence has
    successfully loaded and decoded, allow the opening screen to appear.
4.  Continue loading the remaining frames in the background.
5.  Display real progress.
6.  Provide a visible Retry action for failed critical assets.
7.  Never hang indefinitely.

Do not wait for every tour frame before showing the opening screen.

Do not count a frame as ready until it has actually loaded and decoded.

A non-critical tour-frame failure must not prevent the rest of the site
from opening. Handle missing frames gracefully and report them.

------------------------------------------------------------------------

## 9. Main tower opening screen

The supplied dusk tower photograph is the main hero image and fills the
viewport.

Use a cover-style composition without distorting the image. Preserve the
important building area on desktop and mobile.

### Header

Top-left: - `MARINA TOWER` - `Illustrative concept`

Top-right: - `Register interest`

Position text so it does not obscure important architectural features.

### Responsive behaviour

At mobile widths, including 390px: - Keep the tower visible and visually
central. - Move the floor panel to a compact bottom sheet. - Avoid
covering key building floors. - Ensure controls remain accessible. -
Account for safe-area insets.

------------------------------------------------------------------------

## 10. Floor geometry and interaction

Floor selection is a core feature. Accuracy is more important than
visual polish.

### Floor count

Identify every residential floor supported by the actual tower
photograph and project material. Do not assume the count.

If floor boundaries or the residential-floor count cannot be reliably
determined, show the relevant image/contact sheet and ask for
clarification. Do not invent a count.

### Polygon format

Use polygons in the original tower photograph's pixel coordinate system.

Polygons must: - follow visible slab edges; - include both visible faces
where appropriate; - remain within the building; - avoid gaps and
unintended overlap; - match the actual floor geometry.

Do not use rectangular hitboxes or rough guessed regions.

### Shared coordinate transform

Canvas drawing and SVG interaction must use the same coordinate
transform. Account for: - original image width and height; - displayed
image bounds; - viewport dimensions; - cover scaling and cropping; -
image positioning; - device pixel ratio.

Test alignment at 390px, 1440px, and 1920px.

### Interactions

Support: - mouse hover; - click; - touch; - keyboard navigation; - Enter
to confirm selection; - arrow keys to move between floors.

Hover: - illuminate only the hovered floor; - use a soft warm-gold
window glow; - apply a thin gold edge; - show a small level label; -
remove hover state when the pointer leaves.

Selected floor: - visibly distinguish the active floor; - update the
slider and information panel; - preserve the selected floor across the
experience.

### Optional manual calibration tool

`/mark-floors.html` is OPTIONAL, not a prerequisite.

Do not delay the main website because this tool has not been created or
used.

If useful, implement it as a small, separate calibration utility that: -
displays the original tower photograph; - lets the user click points
along each floor boundary; - finishes a line and begins the next with
Enter; - supports undo and export; - converts displayed click positions
to original image pixels; - works on touch devices; - exports valid
`floors.json`.

Required JSON shape:

``` json
{
  "image": [1920, 1080],
  "firstLevel": 8,
  "lines": [
    [[100, 200], [250, 190], [400, 200]],
    [[100, 240], [250, 230], [400, 240]]
  ]
}
```

Numbers are illustrative. Use actual source dimensions.

Lines are marked top-to-bottom. Each adjacent pair of lines represents
one floor. `firstLevel` is the level number of the lowest floor.
Validate an even number of lines, at least two points per line, and
coordinates within source image bounds.

If no verified calibration exists, use a clearly labelled
development-only sample so the site can run. Never claim sample geometry
is accurate. Do not present the sample as production-ready.

------------------------------------------------------------------------

## 11. Floor selection panel

Right-side desktop panel; compact bottom sheet on mobile.

Style: - translucent white; - 24px backdrop blur; - thin light border; -
refined typography; - subtle gold interaction states.

Content: - `Choose your floor` - selected level number; - home type; -
price; - availability; - floor slider; - `Enter` button.

The tower polygons, slider, selected-floor state, and panel must stay
synchronized.

### Demo data

Keep editable demo floor data in one clearly identifiable configuration
file. Example:

``` ts
export const FLOOR_CONFIGURATION = {
  8: {
    homeType: "Demo Residence",
    price: "Demo price"
  }
};
```

This is a schema example, not actual property information.

Do not scatter prices or home types across components. Clearly label all
unconfirmed prices and home types as illustrative. Never fabricate
availability.

------------------------------------------------------------------------

## 12. Enter transition and apartment entry

When Enter is pressed:

1.  Validate that a floor is selected.
2.  Capture the selected floor.
3.  Find its polygon and centre in source-image coordinates.
4.  Calculate the camera transform using the shared image transform.
5.  Zoom towards the selected floor.
6.  Move the floor towards the viewport centre.
7.  Apply a restrained warm flash.
8.  Transition into the supplied cinematic sequence/apartment
    experience.

GSAP may be used for this controlled transition. Do not create a fake 3D
model.

The transition must be visually coherent with the actual tower
photograph and the first relevant frame. If the image sequence does not
visually connect to the tower photograph, explain the mismatch and
propose the least misleading transition. Do not claim a continuous
camera movement if the media does not support it.

The footage is shared across all floor selections. Label it **Sample
residence**. Never imply that it is a verified interior of the selected
floor.

------------------------------------------------------------------------

## 13. Scroll-driven tour

Use the supplied frame sequence.

Requirements: - sticky full-screen canvas; - native scrolling; - tour
container height: 600vh; - render through `requestAnimationFrame`; -
draw only when the target frame changes; - no React state updates during
scroll; - no scroll hijacking; - no smoothing delay.

### Frame memory management

Keep approximately 30 decoded frames in memory.

Implement: - progressive decoding; - nearby-frame prioritization; -
bounded cache; - eviction of distant frames; - `ImageBitmap.close()`
when evicting ImageBitmap resources; - safe handling of rapid direction
changes; - cleanup of event listeners and animation loops.

Never decode and retain the entire sequence in RAM.

### Captions

Identify the first frame that genuinely shows the apartment interior.

Before that frame: - no captions; - no descriptive overlays; - no
promotional text.

After that frame: - introduce restrained captions; - use only
descriptions supported by the supplied footage; - do not invent
finishes, specifications, or amenities.

### Return navigation

`Back to tower` returns to the opening tower view and preserves the
selected floor.

### Reduced motion

Respect `prefers-reduced-motion`: - disable scroll-driven animation; -
show still frames; - provide Previous and Next controls; - retain access
to all sections.

------------------------------------------------------------------------

## 14. Apartment room explorer

Use every supplied room photograph.

Generate one room navigation control per image. Use the original
filename without the extension as its label. Do not invent room labels
if filenames are ambiguous.

### Image handling

-   Preserve aspect ratio.
-   Do not crop.
-   Do not stretch.
-   Maximum width: 900px.
-   Maximum height: 65vh.

### 360-degree images

An aspect ratio near 2:1 is only a panorama candidate, not proof that an
image is a valid 360-degree equirectangular panorama.

Use a panoramic viewer only when the image format and content support
it.

For verified panoramas: - support horizontal and vertical drag; -
support touch; - prevent accidental page scrolling while the panorama is
actively manipulated; - provide an accessible control alternative where
practical.

For normal photographs: - use a subtle, slow Ken Burns-style drift; -
pause when off-screen; - respect reduced-motion preferences.

Do not distort ordinary photos to imitate a panorama.

### Room navigation

-   One control per supplied image.
-   Original filename as label.
-   Clear active state.
-   No unnecessary image reloads.
-   Works on desktop and mobile.

### Back to tower

Return to the tower view, reverse the transition where appropriate, and
preserve the selected floor.

------------------------------------------------------------------------

## 15. Other site sections

Use normal document scrolling outside the cinematic tour.

### About

Use only supplied or confirmed facts. Do not invent developer,
architect, location, or project specifications.

### Rooms

Provide accessible room tabs where appropriate: Living, Bedroom,
Bathroom. Use the actual supplied photographs. Preserve aspect ratios.

### Proposed amenities

Mark unconfirmed amenities clearly as **To be confirmed**. Do not imply
that proposed amenities are confirmed facilities.

### Register

Provide a dedicated interest-registration section. State clearly that
registration is not a booking.

### Footer

Minimal luxury presentation. Do not invent phone numbers, email
addresses, office addresses, social accounts, or developer details.

------------------------------------------------------------------------

## 16. Floating bottom navigation

Create a floating, bottom-centred pill navigation: - Tower - About -
Rooms - Amenities - Register

Appearance: - dark background; - backdrop blur; - restrained gold hover
and active states; - rounded pill; - refined spacing.

Behaviour: - navigate to the correct section; - support keyboard
interaction; - do not cover buttons, form fields, or footer text; -
adapt on mobile; - account for safe-area insets.

------------------------------------------------------------------------

## 17. Registration system

Build a real backend, not a frontend-only simulation.

Fields: - floor, prefilled from the selected floor; - full name; -
email; - optional phone; - mandatory consent.

Changing the floor in the form must not alter the cinematic tour's
selected floor, tour height, or scroll position. Use separate state for
the registration form floor and the active tour floor.

### Storage

Production: Upstash Redis.

Retention: 30 days.

Local development: in-memory storage when Redis credentials are absent.

One successful registration per floor.

Use atomic Redis operations so simultaneous requests cannot register the
same floor twice.

### Visitor responses

The successful visitor may see:

`Level N is registered to [name].`

Other visitors must see only:

`Registered`

Never reveal another visitor's name, email, phone, or personal data
through a public API.

### Disclaimer

Display:

`Registering your interest does not constitute a property booking, reservation, allotment or purchase.`

Only show success after the server confirms storage.

------------------------------------------------------------------------

## 18. Security requirements

Use strict server-side Zod validation.

Enforce: - maximum field lengths; - valid email; - phone validation when
supplied; - floor membership in the configured floor list; - consent; -
strict request schema; - POST body under 10 KB.

Security controls: - honeypot; - Origin check; - server-side Cloudflare
Turnstile verification; - rate limit of 8 attempts per 15 minutes per
IP; - Redis-backed rate limiting in production.

Never trust client-side Turnstile validation or client-provided
availability.

### Production fail-closed behaviour

Production must refuse registrations when required security
configuration is missing. Do not silently bypass validation, Turnstile,
rate limiting, or secure storage.

### Secrets

-   Keep secrets only in server environment variables.
-   Commit `.env.example` only.
-   Never expose server secrets through Vite or client bundles.
-   Never log personal data, request payloads, secrets, or tokens.
-   Return generic safe error messages.

### Headers

Configure `vercel.json` with: - Content-Security-Policy; - HSTS; -
`X-Content-Type-Options: nosniff`; - Referrer-Policy; -
Permissions-Policy; - `frame-ancestors 'none'`.

Allow only required same-origin resources and Cloudflare Turnstile
resources. Avoid unrestricted wildcards.

### Documentation

Create: - privacy notice; - README; - environment setup; - deployment
instructions; - registration deletion instructions; - Redis key
structure and retention documentation.

------------------------------------------------------------------------

## 19. Performance, accessibility, and responsive verification

Required widths: - 390px; - 768px; - 1440px; - 1920px.

Check: - no horizontal overflow; - no clipped content; - tower remains
visible; - floor polygons align; - panel fits; - navigation does not
obstruct content; - image scaling is correct; - no unnecessary React
renders during scrolling; - frame cache remains bounded; - no memory
leaks; - no missing images.

Accessibility: - semantic HTML; - keyboard-accessible controls; -
visible focus; - accessible labels; - suitable contrast; -
touch-friendly controls; - reduced-motion support.

------------------------------------------------------------------------

## 20. Required verification

Run the relevant checks and report actual results.

Commands:

``` bash
npm run typecheck
npm run build
npm audit
```

Add or retain scripts for these commands in `package.json`. Do not claim
a command passed if it does not exist or was not run.

### Browser tests

**Tower** - opening image; - header placement; - panel placement; -
responsive behaviour.

**Floors** - lowest, middle, highest; - hover glow; - click; - touch; -
keyboard; - slider synchronization; - polygon alignment at 390px,
1440px, 1920px.

**Transition** - Enter; - selected floor centring; - camera movement; -
warm flash; - correct apartment entry; - Back to tower; - selected floor
preserved.

**Tour** - correct frame order; - forward and reverse scrolling; -
captions start at first genuine interior frame; - no captions outside; -
no stale frames; - bounded memory; - reduced-motion mode.

**Rooms** - every supplied image; - filename labels; - aspect ratios; -
panorama behaviour only where verified; - touch interactions; -
navigation and return.

**Registration** - valid registration; - duplicate rejection; -
concurrent duplicate attempts; - invalid email; - invalid floor; -
missing consent; - oversized body; - honeypot; - invalid Origin; -
invalid Turnstile; - repeated attempts and rate limiting; - missing
production configuration; - no personal data in public responses.

**Build and security** - raw media excluded from Git/build; - no secrets
in output; - no missing assets; - no unexpected production files; - no
console errors; - no failed network requests; - typecheck; - production
build; - npm audit.

Do not suppress audit findings merely to obtain a clean result.

If a test cannot be performed, mark it **NOT TESTED**, not PASS.

------------------------------------------------------------------------

## 21. Required delivery report

Use a concise PASS / FAIL / NOT TESTED table:

  Category                  Result
  ------------------------- --------
  Media inventory           
  Frame processing          
  Tower opening             
  Floor geometry            
  Hover lighting            
  Slider synchronization    
  Enter transition          
  Scroll tour               
  Frame memory management   
  Room explorer             
  Panorama viewer           
  Responsive design         
  Registration              
  Redis atomicity           
  Security validation       
  TypeScript                
  Production build          
  npm audit                 
  Browser verification      

For each failure or untested item, state the exact reason.

Also provide: - final project structure; - commands to install and
run; - environment variables required; - deployment steps; - known
limitations; - remaining work.

Never mark an item PASS without evidence.

------------------------------------------------------------------------

## 22. Current task and session handoff

Before beginning work, check this section.

**Current stage:** Initial media inspection and planning.

**Current approved implementation scope:** None until the user approves
the inspection report and plan.

**Next action:** 1. Read this brain file. 2. Inspect only the actual
media directories needed for the initial inventory. 3. Record verified
findings. 4. Present the implementation plan. 5. Wait for explicit
approval.

**Do not initialize the app, install packages, convert media, or modify
files before approval.**

### Session handoff format

At the end of each work session, update this section with:

-   Current stage.
-   Last user-approved scope.
-   Files created or changed.
-   Exact commands run.
-   Tests run and actual outcomes.
-   Browser screenshot location or evidence.
-   Known bugs.
-   Decisions awaiting approval.
-   Exact next action.

This handoff is intended to prevent the next agent/session from
repeating work.

------------------------------------------------------------------------

## 23. Progress log

Append concise dated entries. Do not rewrite history.

  ---------------------------------------------------------------------------
  Date           Stage          Work completed  Verification   Approval /
                                                               next action
  -------------- -------------- --------------- -------------- --------------
  2026-12-26     Planning       Master          Not yet        Inspect media,
                                requirements    implemented    report
                                consolidated;                  findings, wait
                                project brain                  for approval
                                established                    

  ---------------------------------------------------------------------------

------------------------------------------------------------------------

## Final instruction

**Read this file before acting. Do not rescan the whole repository. Do
not repeat completed work. Do not expand the task without approval.**

Use targeted inspection, preserve verified knowledge, implement only the
approved stage, and prove changes in the browser.


---

## 24. Progress Update — 2026-12-26 (Floor Selection & Scroll Tour Fixes)

- **Source of truth synced:** Copied root `floors.json` (`1280×720`, `firstLevel: 1`, 36 lines / 18 residential floors, no `calibration: "sample"` flag) to `public/floors.json`.
- **Right-side panel simplified:** Updated `src/components/FloorSelector/FloorSelector.tsx` to remove the slider/indicator line (`.floor-slider-group`) and the **Enter** button completely while keeping glass styling, typography, spacing, responsive layout, and selected floor details (`Selected level`, `Home type`, `Price`, `Availability`).
- **Direct floor click-to-tour:** Updated `src/components/FloorOverlay/FloorOverlay.tsx` and `src/components/TowerOpening/TowerOpening.tsx` so clicking/tapping any floor polygon immediately selects it and triggers the GSAP cinematic fly-in into the scroll-based house tour without requiring another click. Keyboard navigation (`Arrow` keys + `Enter`/`Space`) preserved.
- **Scroll-tour frame visibility fixes:**
  - **Root cause 1 (`global.css`):** Changed `html, body { overflow-x: hidden; }` to `overflow-x: clip;` so `position: sticky` on `.tour-sticky` remains pinned throughout the `600vh` tour section in Chromium/WebKit instead of scrolling off-screen. Added explicit `z-index: 1` on `.tour-canvas` and `z-index: 2` on `.tour-vignette`.
  - **Root cause 2 (`TourCanvas.tsx`):** Fixed the async decode race where `Math.abs(currentTarget - targetIndex) <= 1` skipped drawing during fast scrolling, leaving the canvas blank (`lastDrawnIndex === -1`). Now draws whenever the canvas is blank or the decoded frame is closer to the current scroll target than the last drawn frame, and sets `data-frame-index` on `<canvas>`.
  - **Root cause 3 (`frameCache.ts`):** Added fallback to `HTMLImageElement` when `createImageBitmap` fails or throws.
- **Frame asset verification:** Confirmed `public/frames/desktop/` has 120 `.webp` files and `public/frames/mobile/` has 120 `.webp` files matching `public/frames/manifest.json` (`frame-0001.webp`..`frame-0120.webp`).
- **Pending browser check:** Live screenshots and interactive verification at `390px`, `768px`, and `1440px` remain blocked until Chrome remote debugging is enabled (`chrome://inspect/#remote-debugging`).


---

## 25. Progress Update — 2026-12-27 (480-Frame Lossless Replacement & Post-Hero Redesign)

- **Locked areas preserved untouched:** `TowerOpening.tsx`, `FloorOverlay.tsx`, `FloorSelector.tsx`, `Header.tsx`, `FloatingNav.tsx`, and their existing CSS rules in `src/styles/global.css`.
- **New source frame sequences (untouched originals):**
  - Sequence 1: `Drone-jpg-frames/` — **288 frames** (`ezgif-frame-001.jpg`..`ezgif-frame-288.jpg`, `1280×720`, `71.23 MB`, 0 missing/corrupt).
  - Sequence 2: `Drone1-jpg-frames (1)/` — **192 frames** (`ezgif-frame-001.jpg`..`ezgif-frame-192.jpg`, `1280×720`, `39.22 MB`, 0 missing/corrupt).
  - **Combined total:** **480 continuous frames** (`frame-0001.jpg`..`frame-0480.jpg`, `110.46 MB`).
  - **Continuity verified:** `Drone-jpg-frames/ezgif-frame-288.jpg` and `Drone1-jpg-frames (1)/ezgif-frame-001.jpg` match seamlessly in the bedroom suite; Sequence 2 ends cleanly in the waterfront bathroom (`frame-0480.jpg`).
- **Quality restoration / processing:** Created `scripts/process-drone-frames.ts` performing direct byte-for-byte lossless `.jpg` copy into `public/frames/tour/` (zero downscaling, zero re-encoding loss, zero upscaling). Added `public/frames/tour/` and both source folders to `.gitignore`. Updated `public/frames/manifest.json` with `frameCount: 480`, `processingMethod: "direct-lossless-jpg-copy"`, `sequenceTwoStartIndex: 289`, and `firstInteriorFrameIndex: 193`.
- **Continuous 480-frame tour:** Updated `src/types/tower.ts`, `src/hooks/useFramePreloader.ts`, and `src/components/TourCanvas/TourCanvas.tsx` to resolve dynamic `tour/frame-XXXX.jpg` URLs, gate loading readiness across the entire 480-frame sequence (including opening, join, and final frames), use a 36-frame LRU `ImageBitmap` cache, render cleanly with DPR scaling and preserved aspect ratio, remove any 120-frame assumptions, and extend the scroll track to `900vh`.
- **Post-hero redesign (`src/styles/post-hero.css`, Villa Plazzo reference language):**
  - `AboutSection.tsx` — 2-column editorial layout with 4:5 image frame, inset gold border, and numbered feature strip.
  - `ProjectsSection.tsx` — alternating 16:10 asymmetric showcase using real Marina Tower perspectives (no fabricated project names).
  - `AmenitiesSection.tsx` — ambient gold glows, 3-column dark cards with animated corner brackets, inline icons, labelled `To be confirmed` / `Proposed`.
  - `GallerySection.tsx` — responsive masonry grid + fullscreen interactive lightbox (`object-fit: contain`, Prev/Next/Close, Escape/Arrow keys, `01 // 06` counter).
  - `HighlightsSection.tsx` — 4 factual non-numeric architectural highlight cards (no fabricated Villa Plazzo stats).
  - `PhilosophySection.tsx` — centered editorial presentation notes with ambient gold glow (no fake testimonials).
  - `RegistrationSection.tsx` — redesigned 2-column contact/inquiry layout still connected to the validated `/api/register` and `/api/registrations` backend (no invented phone/email/address).
  - `Footer.tsx` — multi-column luxury dark footer with safe bottom clearance above the locked floating pill nav.
- **Verification status:** Live browser screenshots remain pending Chrome remote debugging (`chrome://inspect/#remote-debugging`).


---

## 26. Progress Update — 2026-12-27 (Final UI, Scroll & Animation Refinements)

- **Protected components untouched:** Hero (`TowerOpening`, `FloorOverlay`, `FloorSelector`), top header (`Header`), and bottom floating nav (`FloatingNav`) layout/position/dimensions/links/behavior.
- **Removed scroll progress indicator:** Removed `"Scroll to explore"`, progress bar track/fill, and `"480 / 480"` counter from `src/components/TourCanvas/TourCanvas.tsx` (normal scrolling mode). Preserved full 480-frame scroll tour and reduced-motion Previous/Next controls.
- **Removed `Sample residence interiors` section:** Removed `RoomExplorer` usage and unused `rooms` state/imports from `src/App.tsx`, deleted `src/components/RoomExplorer/` and `src/lib/rooms.ts`, and removed `#rooms` anchor from `src/components/Footer/Footer.tsx`.
- **Reduced Amenities card sizing:** Updated `src/styles/post-hero.css` — card `min-height: 244px` (down from `290px`), tighter padding (`26px 24px`), `42px` icon box, 3-col desktop / 2-col tablet / 1-col mobile, animated gold corner brackets `0 → 32px` over `0.5s`, icon hover scale `1.1`, subtle gold border glow.
- **Post-hero cinematic animations (`cubic-bezier(0.16, 1, 0.3, 1)`):** Added lightweight `src/hooks/useRevealOnView.ts` (`IntersectionObserver`, `once: true`, `prefers-reduced-motion` aware). Wired reveal animations across `AboutSection.tsx`, `ProjectsSection.tsx`, `AmenitiesSection.tsx`, `GallerySection.tsx`, `HighlightsSection.tsx`, `PhilosophySection.tsx`, `RegistrationSection.tsx` (location marker pulse, input focus glow, confirmation reveal), and `Footer.tsx` (diagonal hover arrow).
- **Slower, more cinematic approach/scroll speed:** Identified the speed came from the GSAP enter transition duration (`1.05s`) and the `900vh` scroll-tour track height. Adjusted GSAP enter duration to `1.55s` (`src/App.tsx`) and `.tour-section--extended` height from `900vh` to `1350vh` (`src/styles/post-hero.css`) without adding Lenis or altering hero layout/content/image.
- **Glassmorphic bottom navigation (visual only):** Updated `.floating-nav-pill` in `src/styles/global.css` to `background: rgba(10, 10, 10, 0.55)`, `backdrop-filter: blur(22px) saturate(140%)`, `border: 1px solid rgba(255, 255, 255, 0.12)`, `box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45)`. Position, dimensions, border-radius, links, and active state logic remain untouched.


---

## 27. Progress Update — 2026-12-27 (Tour State Machine, Application Security & CI/CD)

- **Floor-to-tour transition state machine (`src/App.tsx`):**
  - Replaced loose view flags with explicit state machine: `tower → floorSelected → zooming → tourReady → tourActive → exiting`.
  - Added synchronous `tourStateRef` guard preventing double-clicks / keyboard re-entry / duplicate GSAP timelines.
  - Clicking a floor zooms directly into that floor polygon and reveals `TourCanvas` directly with zero intermediate return-to-tower step and zero duplicate entrance animation.
  - `Back to tower` cleanly kills active tweens, resets tour state deliberately, and preserves `selectedLevel`.
- **Single-initialization `TourCanvas` (`src/components/TourCanvas/TourCanvas.tsx`):**
  - Removed `stillIndex` from the main `useEffect` dependency array so `FrameCache` and scroll listeners initialize **exactly once** per tour mount.
  - Preserved continuous 480-frame sequence (`Drone-jpg-frames` 288 + `Drone1-jpg-frames (1)` 192 = 480 frames, lossless copy in `public/frames/tour/`), monotonic down/up scroll mapping, and reduced-motion `Previous`/`Next` via custom event.
- **Security hardening:**
  - Client validation (`src/components/Registration/RegistrationSection.tsx`): Zod schema matching server rules, field-specific accessible errors (`aria-invalid`, `aria-describedby`, `role="alert"`), preserves valid user input on error.
  - Server validation (`server/validation/registration.ts`): strict Zod `.strict()`, ASCII control-char rejection, whitespace rejection, dynamic floor bounds, optional `phone` & `comments`, literal `consent: true`.
  - Middleware (`server/middleware/security.ts`): `Host` validation, `Content-Type: application/json` enforcement (`415`), trusted-proxy IP extraction gated by `TRUST_PROXY=true`, safe structured logger (zero PII/secrets), SHA-256 IP hashing.
  - API (`server/api/register.ts`): `Cache-Control: no-store, no-cache, must-revalidate, private`, `Pragma: no-cache`, `Vary: Origin`, `Retry-After: 900` on `429`.
  - Headers (`vercel.json`): hardened CSP (`object-src 'none'`, `upgrade-insecure-requests`, `X-Frame-Options: DENY`), `no-store` for `/api/*`, immutable cache for `/assets/*` and `/fonts/*`.
- **Automated security tests:** Added `scripts/test-security.ts` (`npm run test:security`) — 11 tests covering validation, control chars, unexpected keys, concurrent duplicate claims, PII-safe public statuses, and rate limiting.
- **GitHub CI/CD:** Created `.github/workflows/ci-cd.yml` (least-privilege permissions, `npm ci`, typecheck, `test:security`, `build`, `npm audit --audit-level=high`, gated Vercel production deploy on `main`). Updated `.env.example` and `README.md` with deployment & rollback instructions.
- **Git status note:** Workspace is not yet initialized as a Git repository (`.git` missing), so live GitHub Actions execution & production deployment remain **BLOCKED** pending `git init` / remote connection / hosting secrets.


---

## 28. Progress Update — 2026-12-27 (One-Way Floor-to-Interior Tour & Back-to-Tower Removal)

- **Removed `"← BACK TO TOWER"` button completely:** Deleted the button from `src/components/TourCanvas/TourCanvas.tsx`, removed `handleBackToTower` / `onBackToTower` prop and `exiting` state from `src/App.tsx`, and removed `.tour-back-btn` CSS from `src/styles/global.css`. Kept `Level NN` and `Sample Residence` pills right-aligned in `.tour-topbar` (`justify-content: flex-end`).
- **Removed reverse / return-to-tower transition:** Consolidated `TourState` into the strict one-way machine:
  `tower → floorSelected → zoomingToFloor → tourReady → tourActive`.
  Once inside the home tour, scrolling up reverses back to the first interior frame (`frame-0140.jpg`) and never transitions back to the exterior tower or replays tower footage.
- **Root cause of duplicate tower footage resolved:** Visually inspected `public/frames/tour/frame-0120.jpg` (sliding balcony door) and `frame-0140.jpg` (passing into the warm living room). Updated `firstInteriorFrameIndex` in `public/frames/manifest.json` from `193` to `140` and sliced `TourCanvas` to start directly at `frame-0140.jpg` → `frame-0288.jpg` (`Drone-jpg-frames`) → `frame-0289.jpg`..`frame-0480.jpg` (`Drone1-jpg-frames (1)`) as one continuous **341-frame** interior sequence with zero exterior tower replay.


---

## 29. Progress Update — 2026-12-27 (Natural Scroll-Back from Home Tour to Tower)

- **Root cause fixed:** Previously `<TowerOpening />` was conditionally unmounted during `tourActive`, so scrolling to `scrollY = 0` trapped the user on the first interior frame with no tower section above it in the DOM.
- **Native document flow architecture:**
  - Kept both `.tower-wrapper` (`<Header />` + `<TowerOpening />`, `100vh`) and `<TourCanvas />` (`#tour`, `1350vh`) permanently mounted in vertical document flow.
  - Changed `.site-header` and `.floor-panel` from `position: fixed` to `position: absolute` inside `.tower-wrapper` / `#tower` so they stay pixel-identical on the tower hero and scroll away naturally when entering `#tour` or lower sections.
  - On floor click: one GSAP zoom runs into the selected floor polygon (guarded by `isZoomingRef`), then scrolls straight to `#tour.offsetTop` (first interior frame `frame-0140.jpg`) while quietly resetting the tower camera offscreen (`x: 0, y: 0, scale: 1`).
  - When scrolling backward through `#tour`: interior frames reverse naturally to `frame-0140.jpg` (clamped at progress `0`). Continuing to scroll upward naturally releases the sticky canvas and reveals the normal `<TowerOpening />` with floor selection ready again — zero reverse zoom, zero flash, zero replay.
