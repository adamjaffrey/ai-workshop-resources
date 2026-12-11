---
name: website-url-reference
description: Define canonical website URLs, redirect aliases, query parameters and authentication behaviour.
metadata:
  doc_schema: "doc/v3"
  doc_revision: "26.12.39"
  update_summary: "List both login options for every canonical page"
  updated_at: "Fri 11 Dec 2026 at 11:11:48 pm AEDT (+11:00)"
  updated_by: "Adam Jaffrey"
  update_assisted_by_agent: "ChatGPT Codex"
---

# Website URL Reference

This document describes the repository implementation. Application changes take effect on hosted Sites only after publication; a local build or Git commit does not deploy them. The site slug has already been changed to `workshop`. The Sources section identifies the implementation authorities.

## Canonical Addresses and Page Titles

All paths in this document are relative to `https://workshop.adamjaffrey.chatgpt.site`.

| Purpose | Canonical Address or Path | Browser Title |
| --- | --- | --- |
| Root and Home Redirects | `/`, `/home`, `/homes`, `/index.html` → `/ai-workshop-resources` | AI Workshop Resources |
| Main Page Redirects | `/day-1-resources`, `/ai-workshop-resources-v2` → `/ai-workshop-resources` | AI Workshop Resources |
| QR Code and Copy Link | `https://workshop.adamjaffrey.chatgpt.site` → `/ai-workshop-resources` | AI Workshop Resources |
| Resources | `/ai-workshop-resources` | AI Workshop Resources |
| Resources — Use Existing Session or Show Login | `/ai-workshop-resources?login=true` | AI Workshop Resources |
| Resources — Sign Out and Show Login | `/ai-workshop-resources?login=false` | AI Workshop Resources |
| Original Resources (v1) | `/ai-workshop-resources-v1` | AI Workshop Resources |
| Original Resources (v1) — Use Existing Session or Show Login | `/ai-workshop-resources-v1?login=true` | AI Workshop Resources |
| Original Resources (v1) — Sign Out and Show Login | `/ai-workshop-resources-v1?login=false` | AI Workshop Resources |
| Playground | `/component-playground` | Component Playground |
| Playground — Use Existing Session or Show Login | `/component-playground?login=true` | Component Playground |
| Playground — Sign Out and Show Login | `/component-playground?login=false` | Component Playground |
| Components — Use Existing Session or Show Login | `/component-playground/components?login=true` | Component Playground |
| Components — Sign Out and Show Login | `/component-playground/components?login=false` | Component Playground |
| Typography — Use Existing Session or Show Login | `/component-playground/typography?login=true` | Component Playground |
| Typography — Sign Out and Show Login | `/component-playground/typography?login=false` | Component Playground |
| Colours — Use Existing Session or Show Login | `/component-playground/colours?login=true` | Component Playground |
| Colours — Sign Out and Show Login | `/component-playground/colours?login=false` | Component Playground |
| Blocks and Blur — Use Existing Session or Show Login | `/component-playground/blocks-and-blur?login=true` | Component Playground |
| Blocks and Blur — Sign Out and Show Login | `/component-playground/blocks-and-blur?login=false` | Component Playground |
| Icons — Use Existing Session or Show Login | `/component-playground/icons?login=true` | Component Playground |
| Icons — Sign Out and Show Login | `/component-playground/icons?login=false` | Component Playground |
| Status States — Use Existing Session or Show Login | `/component-playground/status-states?login=true` | Component Playground |
| Status States — Sign Out and Show Login | `/component-playground/status-states?login=false` | Component Playground |
| Focus and Selection — Use Existing Session or Show Login | `/component-playground/focus-and-selection?login=true` | Component Playground |
| Focus and Selection — Sign Out and Show Login | `/component-playground/focus-and-selection?login=false` | Component Playground |
| Branding — Use Existing Session or Show Login | `/component-playground/branding?login=true` | Component Playground |
| Branding — Sign Out and Show Login | `/component-playground/branding?login=false` | Component Playground |
| URL Reference — Use Existing Session or Show Login | `/component-playground/url-reference?login=true` | Component Playground |
| URL Reference — Sign Out and Show Login | `/component-playground/url-reference?login=false` | Component Playground |
| Easter Egg — Use Existing Session or Show Login | `/component-playground/easter-egg?login=true` | Component Playground |
| Easter Egg — Sign Out and Show Login | `/component-playground/easter-egg?login=false` | Component Playground |

Both Resources pages require a valid session and begin with Node.js Setup and Python Setup. The main page continues with System Brick Builder. The original page at `/ai-workshop-resources-v1` continues with System Blueprint Creator and System Build Assistant. Signing in returns to the requested page with its display preferences and step fragment.

Every supported Playground section uses the same browser title as the Playground root. Page titles do not select or rename URL paths.

## Hostname Redirects

| Source Hostname | Destination Hostname | Status and Owner |
| --- | --- | --- |
| `ai-implementation-workshop-resources.adamjaffrey.chatgpt.site` | `workshop.adamjaffrey.chatgpt.site` | 307 Temporary Redirect, controlled by Sites |
| `ai-workshop-resources.adamjaffrey.chatgpt.site` | `workshop.adamjaffrey.chatgpt.site` | 307 Temporary Redirect, controlled by Sites |
| Leading `www.` on a hostname accepted by hosting | Same hostname without `www.` | 301 Moved Permanently, application rule |

Both legacy Sites hostnames have been observed redirecting to the new hostname while preserving the path and query string. Sites does not expose a status-code option for these hostname redirects. A 307 is temporary and preserves the request method; a 301 signals a permanent move. The application cannot override a redirect issued before its code receives the request.

The `www` rule requires hosting to accept that hostname and supply its HTTPS certificate. It does not create DNS records or certificates. Sites rejected registration of `www.ai-workshop-resources.adamjaffrey.chatgpt.site` because it is a Sites-owned hostname; the application rule does not make that hostname available.

## Global Canonicalisation

- Apply application URL canonicalisation to GET and HEAD requests; leave POST paths unchanged.
- Lowercase paths and recognised public query parameter names/values. Resolve recognised value aliases to their canonical values.
- Remove trailing slashes, including on otherwise unknown lowercase paths. All application canonical redirects use 301.
- Combine hostname, path, alias and query corrections into one application redirect. A separate Sites hostname redirect can add a hop.
- Preserve unrelated query components exactly, including their case and encoding.
- Preserve descendants beneath every registered path alias, with complete path-segment matching. `/resources/example` matches; `/resources-example` does not.
- Treat `/` as an exact-only alias, never a catch-all for unknown paths.
- Leave already canonical URLs unchanged. Redirecting to a future descendant does not create a page: unimplemented destinations remain 404.

## Resources Aliases

The root and home paths `/`, `/home`, `/homes` and `/index.html` redirect with 301 to `/ai-workshop-resources`, including case and trailing-slash variants. The root is exact-only; named home aliases preserve descendants. Query parameters follow the shared canonicalisation rules. The existing QR code and root-domain copy links therefore open the main Resources page.

Every workshop/resource alias below continues to redirect with 301 to `/ai-workshop-resources`. Named aliases also preserve descendants. The canonical path itself does not redirect.

| Group | Incoming Paths | Redirect Destination |
| --- | --- | --- |
| Root and Home | `/`, `/home`, `/homes`, `/index.html` | `/ai-workshop-resources` |
| Main Page Aliases | `/day-1-resources`, `/ai-workshop-resources-v2` | `/ai-workshop-resources` |
| Workshop | `/workshop`, `/workshops` | `/ai-workshop-resources` |
| Resources | `/resource`, `/resources` | `/ai-workshop-resources` |
| Workshop/Resource Combinations | `/workshop-resource`, `/workshop-resources`, `/workshops-resource`, `/workshops-resources` | `/ai-workshop-resources` |
| AI | `/ai`, `/ais` | `/ai-workshop-resources` |
| AI Combinations | `/ai-workshop-resource`, `/ai-workshops-resource`, `/ai-workshops-resources` | `/ai-workshop-resources` |
| AIs Combinations | `/ais-workshop-resource`, `/ais-workshop-resources`, `/ais-workshops-resource`, `/ais-workshops-resources` | `/ai-workshop-resources` |

Together with the canonical path, the table covers every ai/ais × workshop/workshops × resource/resources combination.

```text
/resources/example
→ /ai-workshop-resources/example

/AIS-WORKSHOPS-RESOURCE/Example/
→ /ai-workshop-resources/example
```

The example descendant remains 404 until implemented.

## Playground Root Aliases

These top-level aliases use 301 redirects and preserve descendants. The URL Reference shortcuts open that tab directly.

| Group | Incoming Paths | Redirect Destination |
| --- | --- | --- |
| Component | `/component`, `/components` | `/component-playground` |
| Playground | `/playground`, `/playgrounds` | `/component-playground` |
| Combined | `/components-playground`, `/component-playgrounds`, `/components-playgrounds` | `/component-playground` |
| Style and Guide | `/style`, `/styles`, `/guide`, `/guides` | `/component-playground` |
| Style Guide Combinations | `/style-guide`, `/style-guides`, `/styles-guide`, `/styles-guides` | `/component-playground` |
| URL Reference Shortcuts | `/url`, `/urls`, `/reference`, `/references`, `/url-reference`, `/url-references`, `/urls-reference`, `/urls-references` | `/component-playground/url-reference` |

## Playground Sections

Append an incoming slug to `/component-playground/` or any alias for the Playground root. For example, `/playground/colors` redirects to `/component-playground/colours`. Section aliases use 301 and preserve descendants.

| Incoming Section Slugs | Redirect Destination |
| --- | --- |
| `component` | `/component-playground/components` |
| `typographies` | `/component-playground/typography` |
| `colour`, `color`, `colors` | `/component-playground/colours` |
| `block`, `blocks`, `blur`, `blurs`, `block-and-blur`, `block-and-blurs`, `blocks-and-blurs` | `/component-playground/blocks-and-blur` |
| `icon` | `/component-playground/icons` |
| `error`, `errors`, `status`, `statuses`, `state`, `states`, `status-state`, `statuses-state`, `statuses-states` | `/component-playground/status-states` |
| `focus`, `focuses`, `foci`, `selection`, `selections`, `focus-and-selections`, `focuses-and-selection`, `focuses-and-selections`, `foci-and-selection`, `foci-and-selections` | `/component-playground/focus-and-selection` |
| `brand`, `brands`, `brandings` | `/component-playground/branding` |
| `url`, `urls`, `reference`, `references`, `url-references`, `urls-reference`, `urls-references` | `/component-playground/url-reference` |
| `discovery`, `discoveries`, `easter`, `easters`, `egg`, `eggs`, `easter-eggs`, `easters-egg`, `easters-eggs` | `/component-playground/easter-egg` |

```text
/styles-guides/foci-and-selections/example
→ /component-playground/focus-and-selection/example

/guide/easters-eggs/example
→ /component-playground/easter-egg/example
```

Top-level URL Reference shortcuts also preserve descendants. For example, `/URLS-REFERENCES/Example` redirects to `/component-playground/url-reference/example`.

Only the root and listed canonical section pages currently exist. Pluralisation uses explicit mappings; it does not rewrite arbitrary descendant words.

## Anchor Links

### Resource Anchors

Step links use each page’s canonical path with these fragments:

| Section | Heading | Canonical Anchor URL | Short Fragment Alias |
| --- | --- | --- | --- |
| Resources / Node.js Setup | Step 1 | `/ai-workshop-resources`**`#step-1-node-js-setup`** | **`#step-1`** |
| Resources / Python Setup | Step 2 | `/ai-workshop-resources`**`#step-2-python-setup`** | **`#step-2`** |
| Resources / System Brick Builder | Step 3 | `/ai-workshop-resources`**`#step-3-system-brick-builder`** | **`#step-3`** |
| Resources v1 / Node.js Setup | Step 1 | `/ai-workshop-resources-v1`**`#step-1-node-js-setup`** | **`#step-1`** |
| Resources v1 / Python Setup | Step 2 | `/ai-workshop-resources-v1`**`#step-2-python-setup`** | **`#step-2`** |
| Resources v1 / System Blueprint Creator | Step 3 | `/ai-workshop-resources-v1`**`#step-3-system-blueprint-creator`** | **`#step-3`** |
| Resources v1 / System Build Assistant | Step 4 | `/ai-workshop-resources-v1`**`#step-4-system-build-assistant`** | **`#step-4`** |

Fragments stay in the browser and are not sent to the server. Opening a short alias scrolls to the same destination and rewrites the address bar to the descriptive fragment with `history.replaceState`, without an extra Back-button stop. JavaScript login retains the requested fragment. Unknown fragments remain unchanged.

Clicking Step N or its exterior Hash icon copies the full canonical step URL without scrolling or changing the address bar. Copying preserves the current query parameters except `login`. For example, `/ai-workshop-resources-v1?agent=claude&theme=dark`**`#step-3-system-blueprint-creator`** retains those display preferences.

Opening, reloading or re-entering a recognised step URL (including same-URL replacement navigation) scrolls the text to 60px below the floating selectors, or 30px on mobile. Travel uses a baseline 1200 CSS px/s with eased 300ms acceleration/deceleration and increases speed to cap long journeys at three seconds; selectors become sticky naturally during travel. Earlier step/card pairs fade out over the final 600ms of scrolling while the selector shadows and floating Wavelength mark fade in; all finish together. Earlier pairs fade back in only when scrolling upwards, retaining their layout space. Near-footer anchors may require extra bottom scroll room. Reduced-motion preferences are respected. The first three Tab stops after arrival are the agent selector, theme selector and target-card content.

### Playground Anchors

Every collapsible outer H2/H3 also has a copyable heading anchor. The inventory follows visible tab order, then heading order within each tab; H3 rows name their enclosing H2 section. The two Anchor Links subsections and five query-parameter subsections are H3 targets; embedded specimens do not receive anchors. When an anchored heading is renamed, its canonical slug follows the new heading and the former fragment remains a legacy alias. Legacy fragments land on the current section and replace the address-bar fragment without adding a history entry; unknown fragments remain unchanged.

| Section | Heading | Canonical Anchor URL | Legacy Fragment Alias |
| --- | --- | --- | --- |
| Components | Login and Password Field (H2) | `/component-playground/components`**`#login-and-password-field`** | — |
| Components | Resource Page and Controls (H2) | `/component-playground/components`**`#resource-page-and-controls`** | — |
| Typography | Typography and Text Styles (H2) | `/component-playground/typography`**`#typography-and-text-styles`** | — |
| Typography | Hyperlink Styles (H2) | `/component-playground/typography`**`#hyperlink-styles`** | **`#defined-styles-used-in-playground`** |
| Typography | External Links (H3) | `/component-playground/typography`**`#external-links`** | — |
| Typography | Internal Links (H3) | `/component-playground/typography`**`#internal-links`** | — |
| Typography | Link Colours (H3) | `/component-playground/typography`**`#link-colours`** | — |
| Typography | Lists and Inline Code (H2) | `/component-playground/typography`**`#lists-and-inline-code`** | — |
| Typography | Text Styles Not Used in the App (H2) | `/component-playground/typography`**`#text-styles-not-used-in-the-app`** | — |
| Colours | Shared Colour Tokens (H2) | `/component-playground/colours`**`#shared-colour-tokens`** | — |
| Colours | All App Colour Rules (H2) | `/component-playground/colours`**`#all-app-colour-rules`** | — |
| Colours | Source Coverage (H2) | `/component-playground/colours`**`#source-coverage`** | — |
| Blocks and Blur | Blocks and Blur (H2) | `/component-playground/blocks-and-blur`**`#blocks-and-blur`** | — |
| Icons | App Icons and Symbols (H2) | `/component-playground/icons`**`#app-icons-and-symbols`** | — |
| Icons | Link Icons (H2) | `/component-playground/icons`**`#link-icons`** | — |
| Icons | Playground Icons (H2) | `/component-playground/icons`**`#playground-icons`** | — |
| Icons | Lucide Licence · ISC and MIT (H2) | `/component-playground/icons`**`#lucide-licence-isc-and-mit`** | — |
| Icons | Lobe Icons Licence · MIT (H2) | `/component-playground/icons`**`#lobe-icons-licence-mit`** | — |
| Status States | Status States and Fallbacks (H2) | `/component-playground/status-states`**`#status-states-and-fallbacks`** | — |
| Focus and Selection | Focus Rings and Text Selection (H2) | `/component-playground/focus-and-selection`**`#focus-rings-and-text-selection`** | — |
| Branding | Floating Brand Blur (H2) | `/component-playground/branding`**`#floating-brand-blur`** | — |
| URL Reference | Canonical Addresses and Page Titles (H2) | `/component-playground/url-reference`**`#canonical-addresses-and-page-titles`** | — |
| URL Reference | Hostname Redirects (H2) | `/component-playground/url-reference`**`#hostname-redirects`** | — |
| URL Reference | Global Canonicalisation (H2) | `/component-playground/url-reference`**`#global-canonicalisation`** | — |
| URL Reference | Resources Aliases (H2) | `/component-playground/url-reference`**`#resources-aliases`** | — |
| URL Reference | Playground Root Aliases (H2) | `/component-playground/url-reference`**`#playground-root-aliases`** | — |
| URL Reference | Playground Sections (H2) | `/component-playground/url-reference`**`#playground-sections`** | — |
| URL Reference | Anchor Links (H2) | `/component-playground/url-reference`**`#anchor-links`** | — |
| URL Reference / Anchor Links | Resource Anchors (H3) | `/component-playground/url-reference`**`#resource-anchors`** | — |
| URL Reference / Anchor Links | Playground Anchors (H3) | `/component-playground/url-reference`**`#playground-anchors`** | — |
| URL Reference | Public Query Parameters (H2) | `/component-playground/url-reference`**`#public-query-parameters`** | — |
| URL Reference / Public Query Parameters | Summary (H3) | `/component-playground/url-reference`**`#summary`** | — |
| URL Reference / Public Query Parameters | Agent and Theme Aliases (H3) | `/component-playground/url-reference`**`#agent-and-theme-aliases`** | — |
| URL Reference / Public Query Parameters | Login Aliases and Validation (H3) | `/component-playground/url-reference`**`#login-aliases-and-validation`** | — |
| URL Reference / Public Query Parameters | Local and Hosted Behaviour (H3) | `/component-playground/url-reference`**`#local-and-hosted-behaviour`** | — |
| URL Reference / Public Query Parameters | Combined Example (H3) | `/component-playground/url-reference`**`#combined-example`** | — |
| URL Reference | Other Authentication Navigation and Internal Parameters (H2) | `/component-playground/url-reference`**`#other-authentication-navigation-and-internal-parameters`** | — |
| URL Reference | Playground Reference and Logo Navigation (H2) | `/component-playground/url-reference`**`#playground-reference-and-logo-navigation`** | — |
| URL Reference | Sources (H2) | `/component-playground/url-reference`**`#sources`** | — |
| Easter Egg | Easter Egg (H2) | `/component-playground/easter-egg`**`#easter-egg`** | — |

Clicking the heading or its assigned icon copies the canonical URL without moving the page. The separate chevron and the empty right-hand header region toggle the section; a 20px neutral gap separates that region from the heading copy area. Copied links retain the current query except `login`. Opening, reloading or re-entering an anchor selects its tab, opens the enclosing section and scrolls to 16px below the settled sticky tab bar. H2 targets use the card edge; H3 targets use the heading row. Earlier cards/content fade during the final 600ms of travel, retain layout space and return on upward scrolling. Fragments remain client-side and survive login. Unknown fragments remain unchanged. Selecting another tab clears the previous fragment. If the header above the tabs is still visible, ordinary and same-document cross-tab anchor changes preserve the current scroll depth rather than forcing the tab bar to pin.

## Public Query Parameters

### Summary

The portion after `?` is the query string. Each name/value pair is a query parameter. Parameter names and recognised values are case-insensitive through canonical redirects. Lists put the canonical name or value first, then aliases alphabetically, except for the explicitly ordered agent values and login parameter names below.

| Canonical Parameter | Effect |
| --- | --- |
| `agent=codex` | Select Codex and blue branding |
| `agent=claude` | Select Claude Code and orange branding |
| `theme=light` | Select light theme |
| `theme=dark` | Select dark theme |
| `login=true` | Reuse a valid session or show login; never authenticate automatically |
| `login=false` | Revoke the current session, clear its cookie and show the requested login form |

### Agent and Theme Aliases

Use `agent` or its name alias `ai`, and `theme` or its name alias `mode`. Each alias accepts every value of its canonical parameter. All recognised aliases redirect with 301 to the canonical name and value.

| Parameter Names | Accepted Values | Canonical Parameter |
| --- | --- | --- |
| `agent`, `ai` | `codex`, `chatgpt`, `chatgpt-codex` | `agent=codex` |
| `agent`, `ai` | `claude`, `code`, `claude-code` | `agent=claude` |
| `theme`, `mode` | `light`, `day`, `sun` | `theme=light` |
| `theme`, `mode` | `dark`, `moon`, `night` | `theme=dark` |

Valid values override saved preferences before paint and become the saved preference. When no valid parameter remains, the saved preference is retained; without one, the agent defaults to Codex and the theme follows the system. Playground tab navigation preserves parameters. Changing a selector updates its corresponding parameter when present.

Unsupported or empty `agent`, `ai`, `theme` and `mode` values are removed by 301 redirect, including values such as `agent=unknown`, `theme=`, `agent=__proto__` or a bare `theme` parameter. This is URL cleanup, not an HTTP error. Unknown parameter names remain untouched. Duplicate valid parameters retain their order; after invalid entries are removed, the first remaining value wins.

The Playground favicon and its login-page favicon follow the selected agent and theme: light mode uses an agent-coloured tile with white strokes; dark mode uses a dark tile with agent-coloured strokes. Resources retains its static favicon.

### Login Aliases and Validation

Every login parameter accepts these equivalent values:

| Boolean Value | Accepted Spellings |
| --- | --- |
| `true` | `true`, `1`, `yes` |
| `false` | `false`, `0`, `no` |

Choose the final canonical URL in a column heading, then use the value in that column with any parameter name in the row. Each cell is an input value; the column heading is the exact resulting URL component. Equivalent spellings from the table above work in every cell.

| Parameter Names | Value for `login=true` | Value for `login=false` |
| --- | --- | --- |
| `login`, `loggedin`, `logged-in`, `hide-login` | `true` | `false` |
| `logout`, `loggedout`, `logged-out`, `show-login` | `false` | `true` |

All input names and boolean spellings above resolve to the two canonical column headings. Their effects follow in the same order:

| Final Canonical Component | Result |
| --- | --- |
| `login=true` | Show the page if a valid session exists; otherwise show the password form. Never authenticate automatically. |
| `login=false` | Revoke the current session, clear its cookie and show the password form. |

For example, `show-login=true` uses the second row and the `login=false` column. It redirects to `login=false` and logs out. Conversely, `login=1` and `hide-login=yes` redirect to `login=true` and keep an existing valid session. `logout=1` redirects to `login=false`. All aliases are redirect inputs; authentication reads only canonical `login`.

Similarly, agent aliases end at `agent=codex` or `agent=claude`, and theme aliases end at `theme=light` or `theme=dark`.

Unsupported or empty values, such as `login=2` or `show-login=maybe`, are removed by 301 redirect. Valid duplicates retain their order across canonical names and aliases, with the first resulting `login` value taking effect. Boolean values apply only to login selectors; agent and theme selectors use the named values above.

Successful login removes `login` before navigation, preventing a logout loop while preserving the requested section and unrelated query parameters. These actions affect the current session only; they do not authenticate users or revoke unrelated browser sessions.

### Local and Hosted Behaviour

| Request | Automatic Local Preview | Hosted Application |
| --- | --- | --- |
| Resources without `login` | Obtain a real local session automatically if needed | Require a valid session or password |
| Playground without `login` | Allow anonymous preview access | Require a valid session or password |
| Any supported page with `login=true` | Require a valid session or show login | Same |
| Any supported page with `login=false` | Revoke the current session and show login | Same |

The explicit boolean behaviour applies to Resources, the Playground root and every supported Playground section. Future or unknown paths remain 404. Low-level local tests may disable automatic sign-in and protect the Playground explicitly.

### Combined Example

```text
/STYLES/FOCI-AND-SELECTIONS/?AI=Claude&Mode=MOON&LoggedIn=NO&Token=AbC
→ /component-playground/focus-and-selection?agent=claude&theme=dark&login=false&Token=AbC
```

This is one application 301. It selects Claude Code and dark theme, revokes the current session and shows the Playground login form. `Token=AbC` is preserved.

## Other Authentication Navigation and Internal Parameters

| Action | Result |
| --- | --- |
| Successful non-JavaScript login POST | 303 See Other to `/ai-workshop-resources` |
| Logout POST | 303 to `/ai-workshop-resources`; automatic local preview adds `?login=false` |
| Successful JavaScript login | Browser navigation to the requested destination, removing `login` |
| Local ChatGPT sign-in/out tooling | `return_to` selects a validated same-origin destination; GET uses 302 and sign-out POST uses 303 |

`return_to` is internal tooling, not a public display selector. Invalid or external destinations fall back to `/`. The decorative `/login-backdrop/components` endpoint retains its compatibility name and serves the selected anonymous Colours backdrop. It uses canonical `theme` and `agent` values to render anonymous geometry; it cannot grant access. No query parameter carries a password or grants a hosted session.

## Playground Reference and Logo Navigation

The Playground’s URL Reference tab at `/component-playground/url-reference` renders this document, including URL mappings and query parameter strings. Examples do not navigate, so inspecting `login=false` cannot accidentally log you out. Fenced code examples have a Copy Text button using the Resources copy-control styling, with brief Text Copied or Copy Failed feedback. Future URL or query changes must update this document and its Playground representation together.

Three primary-button clicks or taps on the Wavelength header brand within three seconds open the other page in a new tab/window (`_blank`, `noopener,noreferrer`). Resources opens `/component-playground`; Playground opens `/ai-workshop-resources`. Both use canonical paths and the same gesture handler. The original page stays open. Other clicks, window blur or visibility changes reset the sequence.

The shortcut works while signed in and on both login screens, using the blurred logo’s actual bounds through the scrim. Clicks on the login panel never activate it. The Components backdrop stays anonymous, inert and script-disabled; the parent reads only its geometry. Navigation does not sign anyone in or bypass hosted authentication. Playground specimens simulate activation without opening a window.

## Sources

- [Canonical Redirects and Path Aliases](lib/workshop-playground-routes.mjs)
- [Shared Agent and Theme Alias Vocabulary](lib/workshop-url-preferences.mjs)
- [Authentication and Login Navigation](lib/workshop-handler.mjs)
- [Local Preview Behaviour](scripts/phone-preview.mjs)
- [Resources and Login Documents](lib/workshop-pages.mjs)
- [Playground Document](scripts/playground.mjs)
- [Playground Favicon](lib/workshop-playground-brand.mjs)
- [Internal Local Sign-In Tooling](build/sites-vite-plugin.ts)
