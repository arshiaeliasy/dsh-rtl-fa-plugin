/**
 * Stylesheet template for the Persian chat font plugin.
 *
 * `__FONT_REGULAR__` / `__FONT_BOLD__` are replaced by the build script with
 * base64-encoded Vazirmatn woff2 data. The plugin serves no font files of its
 * own: the DSH plugin asset route only serves images, so the two faces travel
 * inside the Client module as data URLs.
 *
 * Scope: the chat media only (transcript text, user bubbles, assistant marks,
 * composer input). Menus, panels, sidebars and other chrome keep the host font
 * and the host LTR layout, as requested.
 */

export const FONT_FAMILY = '"DSH Vazirmatn"';

// Kept outside the template literal so its own CSS identifiers cannot be read
// as JS template syntax.
const RTL_NOTE = [
  '/* --- Persian right-to-left text -------------------------------------------',
  "   Direction is inferred per text block instead of forced, so one chat can hold",
  '   Persian (right-aligned) and English (left-aligned) messages side by side.',
  "   'unicode-bidi: plaintext' is inherited by every block descendant and the",
  "   spec reduces it to 'normal' on inline boxes, which is exactly what a",
  '   standard bidi algorithm wants; code blocks keep their own LTR direction.',
  "   'text-align: start' follows that inferred direction. */",
].join('\n');

export function buildCss({ regular, bold }) {
  return `/* dsh-rtl-fa: local Vazirmatn faces (Regular 400, Bold 700). */
@font-face {
  font-family: "DSH Vazirmatn";
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url(data:font/woff2;base64,${regular}) format("woff2");
}
@font-face {
  font-family: "DSH Vazirmatn";
  font-style: normal;
  font-weight: 700;
  font-display: swap;
  src: url(data:font/woff2;base64,${bold}) format("woff2");
}

/* --- Chat media font -------------------------------------------------------
   The host publishes the chat font through --dsh-font-family-text, which
   feeds --dsw-font-family (body text). Re-declaring both inside the chat
   scopes keeps code, terminal and UI chrome on their own stacks while every
   letter inside the transcript and composer uses Vazirmatn. Latin, digits and
   punctuation that Vazirmatn covers keep its look; anything else falls back to
   the host stack. */
[data-slot="conversation.chat.flow"],
[data-composer-input],
[data-composer-placeholder] {
  --dsh-font-family-text: ${FONT_FAMILY};
  --dsw-font-family: ${FONT_FAMILY};
}
/* The composer's editable surface names --dsw-font-family explicitly, so set
   the family on it as well as on the token. The placeholder is a sibling of
   the editable surface in the hero state, outside the card, hence its own
   rule. */
[data-composer-input],
[data-composer-placeholder] {
  font-family: ${FONT_FAMILY};
}

${RTL_NOTE}
/* The attribute lands on the user bubble and on reasoning text; assistant
   prose keeps it on its own markdown container. The block selector below
   covers both: a paragraph inside a flex column decides its direction from its
   own text instead of inheriting the direction of the container's first line. */
[data-message-bubble][data-text-interaction-source],
[data-chat-group-part] [data-text-interaction-source],
[data-slot="conversation.chat.flow"] [data-text-interaction-source],
[data-message-bubble] [data-text-interaction-source] :is(p, li, h1, h2, h3, h4, h5, h6, blockquote, dd, dt),
[data-chat-group-part] [data-text-interaction-source] :is(p, li, h1, h2, h3, h4, h5, h6, blockquote, dd, dt),
[data-slot="conversation.chat.flow"] [data-text-interaction-source] :is(p, li, h1, h2, h3, h4, h5, h6, blockquote, dd, dt) {
  unicode-bidi: plaintext !important;
  text-align: start !important;
}

/* --- Composer -------------------------------------------------------------
   The host keeps one contenteditable div for the whole composer. Direction is
   rtl so an empty composer starts typing Persian from the right; plaintext
   then lets an English or code line start on the left. The host pads the input
   asymmetrically (start side light, end side wide) for a left-to-right tip;
   mirror that padding so right-aligned Persian does not touch the card edge.
   The placeholder is absolutely positioned with the same asymmetric insets, so
   it gets the mirrored insets and an explicit start alignment. */
[data-composer-input] {
  direction: rtl;
  unicode-bidi: plaintext !important;
  text-align: start !important;
  padding: 4px 14px 0 8px;
}

[data-composer-placeholder] {
  direction: rtl;
  text-align: start !important;
  inset: 4px 14px auto 8px;
}

/* Code, inline code and terminal snippets stay left-to-right inside the chat.
   Tables are left out on purpose: the host breaks a wide table out of the
   message column with physical left margin/padding, so forcing LTR on its
   wrapper would misplace that break-out. Their cells already infer direction. */
[data-slot="conversation.chat.flow"] pre,
[data-slot="conversation.chat.flow"] code,
[data-slot="conversation.chat.flow"] kbd {
  direction: ltr;
  unicode-bidi: isolate;
  text-align: start;
}
`;
}