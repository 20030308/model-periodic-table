# DSH Plugin Failure Atlas

Use this atlas to identify the failed boundary before editing code.

## Data contract

### “Large JSON is truncated; make spill understand JSON”

- **Wrong model:** every Tool outcome is one text blob.
- **Likely reality:** canonical JSON, model content, UI metadata, and nested Code
  values cross different boundaries.
- **Correct move:** identify which projection is actually too large. Prefer a
  bounded renderer or high-level aggregate before changing generic spill.

### Upstream returns HTTP 200 but DSH rejects the Tool result

- **Boundary:** canonical value versus `output.schema`.
- **Cause:** required/nullability fields came from an assumed or older contract.
- **Correct move:** validate a sanitized real response against the exact schema.

### The Agent loops pages, greps output, or consumes huge context

- **Wrong model:** atomic list APIs are sufficient because Code Mode can program.
- **Correct move:** retain atomic reads, add authoritative aggregation, and expose
  a high-level Tool owning pagination, joins, limits, and gap semantics.

### A fallback makes errors look like valid empty results

- **Cause:** compatibility fallback catches every exception.
- **Correct move:** fallback only on a named signal such as a missing endpoint;
  propagate authorization, validation, and server errors.

## Scope and upstream API

### A real tenant appears empty

- **Likely cause:** the plugin added a narrower scope dimension that the deployed
  resource does not own.
- **Correct move:** compare current service code, read-only deployed behavior,
  and product ownership semantics before changing the Tool schema.

### The plugin shells out to a CLI instead of using its Tool

- **Wrong model:** credential reuse implies CLI transport.
- **Correct move:** reuse the credential store if appropriate, but call the typed
  API directly. Do not route the Agent through Bash when a Tool owns the contract.

### A local test profile hides production resources

- **Cause:** a base-URL override changed discovery and data requests together.
- **Correct move:** make environment identity visible and isolate test profiles.

## Cordis lifecycle

### Plugin is configured but no Tool appears

- **Boundary:** capability graph activation.
- **Evidence:** missing provider, pending plugin, or wrong context branch.
- **Correct move:** inspect `--dump-config`, providers, and activation state. Do
  not reorder configuration blindly.

### HMR duplicates Tools, routes, or listeners

- **Cause:** registrations were not attached to effect scopes/disposers.
- **Correct move:** make every external registration reversible and test unload.

### Headless boot fails because browser HTTP is absent

- **Cause:** an optional provider was declared as a hard dependency.
- **Correct move:** hard-inject the core registry and dynamically inject UI/HTTP.

### An event hook makes downstream behavior disappear

- **Cause:** an around/waterfall listener did not call `next()`.
- **Correct move:** identify event semantics before implementing the listener.

## Code Mode and replay

### Direct Tool cards work; Code Mode stays “waiting”

- **Cause:** nested calls do not necessarily use the top-level presentation path.
- **Correct move:** inspect Code-dispatch events and persist a bounded business
  projection when the nested outcome must drive replay/UI.

### A live result disappears after reload

- **Boundary:** transient execution/component memory versus durable session log.
- **Correct move:** reconstruct the view from the explicit durable event.

### A large nested result makes session history enormous

- **Cause:** complete canonical values were copied into UI/session events.
- **Correct move:** preserve lossless execution, but persist a separately bounded
  projection with limited previews and no heavy or secret fields.

## UI composition

### “Open details” produces an empty panel

- **Cause:** the renderer exists but the real owner/selection does not reach the
  keyed slot, or the slot lacks a fallback.
- **Why SSR missed it:** isolated rendering did not exercise the shared shell.
- **Correct move:** browser-test card click → owner → selection → layout → keyed
  renderer → non-empty view/fallback.

### New Conversation lacks a selector shown in existing sessions

- **Cause:** the control was registered only in a session-owned seam.
- **Correct move:** model default/pre-session and pinned/session state separately.

### The UI is populated but users cannot make a decision

- **Symptom:** Tool names, IDs, cells, JSON fields, and generic “view resource”.
- **Wrong model:** UI is a debugger for Tool output.
- **Correct move:** design the business decision first and have the high-level
  Tool return its visual structure. Keep atomic views secondary.

### Auto-open makes details flicker

- **Cause:** parallel results settle nondeterministically and compete for focus.
- **Correct move:** summarize inline and require explicit selection when several
  results can own one details surface.

### Media metadata appears but playback fails

- **Boundary:** browser auth, CORS, signing, or proxying—not component rendering.
- **Correct move:** inspect the browser request and provide a playable authorized
  path with the correct lifetime.

## Packaging and deployment

### Works in a monorepo; installed plugin cannot resolve a DSH package

- **Cause:** hoisted/linked dependencies hide missing runtime peers.
- **Correct move:** resolve peers from the installed plugin location and boot a
  clean profile without the source checkout on the module path.

### Production cannot resolve a source loader or loads the wrong code

- **Cause:** production launches a TypeScript/source entrypoint from a different
  working directory.
- **Correct move:** build first and launch DSH's built CLI.

### Extracted plugin root has no `package.json`

- **Cause:** archive layout contains an unexpected top-level directory.
- **Correct move:** inspect package contents and installed root before restart.

### UI seams disappear after a DSH upgrade

- **Cause:** the plugin depended on a host patch or slot contract from another
  revision.
- **Correct move:** make the version/seam prerequisite explicit, verify patch
  applicability, and retain a generic non-empty fallback.

## Diagnostic order

1. installed profile and active Cordis graph;
2. upstream authentication, scope, and raw response;
3. canonical schema validation;
4. direct versus Code Mode durable event;
5. real owner/slot UI composition;
6. browser media boundary;
7. clean-package dependency and entrypoint closure.

This order follows causality. Styling cannot activate a pending plugin; JSON
spill cannot fix a schema mismatch; reinstalling cannot make transient state
replayable.

