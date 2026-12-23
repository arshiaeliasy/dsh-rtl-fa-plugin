# Persian chat font (RTL) — `@local/dsh-rtl-fa`

A local DeepSeek Harness Web plugin that sets the chat transcript and the
message composer to a bundled [Vazirmatn](https://github.com/rastikerdar/vazirmatn)
font and lets every message infer its own right-to-left or left-to-right
direction. Menus, panels, sidebars and settings keep the host font and layout.

![Persian message bubbles aligned to the right in Vazirmatn, an English reply aligned to the left, and a right-aligned composer placeholder](docs/preview.svg)

## Behavior

- **Font.** Vazirmatn Regular (400) and Bold (700) are embedded in `client.js`
  as woff2 data URLs and registered as `DSH Vazirmatn`; no network access or
  Windows font install is needed. The host token `--dsh-font-family-text` (and
  `--dsw-font-family`) is re-declared only inside the transcript and composer
  scopes, so code and UI chrome keep their stacks. Font size still follows
  **Settings → General → Font size**.
- **Direction.** Text blocks in chat use `unicode-bidi: plaintext`, so a Persian
  paragraph starts at the right and an English paragraph in the same chat
  still starts at the left. Alignment is `text-align: start`, which follows the
  inferred direction.
- **Composer.** The editable surface and placeholder default to right-to-left
  with mirrored padding, then follow the text's own direction.
- **Left-to-right islands.** Chat `pre`, `code` and `kbd` stay LTR. Tables are
  left alone because the host breaks a wide table out of the message column
  with physical left margin/padding.

## Files

| File | Purpose |
|---|---|
| `package.json` | Bundle manifest: `dsh.bundle.patch`, `dsh.client`, exports, packaged files. |
| `cordis.patch.yml` | Inserts the single Host row `local-rtl-fa`. |
| `index.js` | Host half; intentionally empty because all behavior is client-side. |
| `src/css.js` | Stylesheet template (the authored source of the injected CSS). |
| `scripts/build-client.mjs` | Reads `assets/*.woff2`, base64-embeds them, emits `client.js`. |
| `client.js` | Generated Client module: two `@font-face` rules plus the scoped stylesheet, mounted from React in `shell.overlay`. |
| `locale/en.json`, `locale/fa.json` | Plugin Manager title and description. |
| `icon.svg`, `docs/DETAIL.md`, `docs/preview.svg` | Plugin Manager icon and detail page. |
| `assets/Vazirmatn-Regular.woff2`, `assets/Vazirmatn-Bold.woff2` | Unmodified faces from `vazirmatn@33.0.3`. |

Rebuild after editing `src/css.js`:

```powershell
node scripts/build-client.mjs
```

## Install, verify, remove

Install with **Plugins → Add plugin** and this directory, or with the plugin
manager's `install_bundle` action and the absolute path to this directory.
A page reload composes the new Client module. Disable or remove the bundle in
**Plugins** to return the chat to the host font; the stylesheet disappears with
the plugin because it is mounted as a React element.

Verification performed: the module parses as a Client module, registers
`rtl-fa-persian-chat` into `shell.overlay`, and emits two `@font-face` rules
with both data URLs. Visual rendering in the running page was not verified by
the author (no authenticated browser control in that session).

## Attribution

Vazirmatn is by Saber Rastikerdar and is licensed under the SIL Open Font
License 1.1. The bundled binary faces are unmodified copies from the
`vazirmatn@33.0.3` npm package (`fonts/webfonts/Vazirmatn-Regular.woff2` and
`fonts/webfonts/Vazirmatn-Bold.woff2`). License text: `assets/OFL.txt`;
authors: `assets/AUTHORS.txt`.