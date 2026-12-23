/**
 * Build `client.js` for the dsh-rtl-fa plugin.
 *
 * Reads the two Vazirmatn woff2 files from `assets/`, base64-encodes them and
 * emits the single Client module that the DSH Web page fetches from
 * `/plugins/<package>/client.js`. The font bytes must live inside that module
 * because the plugin asset route serves images only.
 *
 * Usage: node scripts/build-client.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildCss } from '../src/css.js';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const packageName = '@local/dsh-rtl-fa';

const regular = readFileSync(join(root, 'assets', 'Vazirmatn-Regular.woff2')).toString('base64');
const bold = readFileSync(join(root, 'assets', 'Vazirmatn-Bold.woff2')).toString('base64');
const css = buildCss({ regular, bold });

/** Guard against breaking the emitted module: no template/quote characters leak in. */
if (!/^[A-Za-z0-9+/=]+$/.test(regular) || !/^[A-Za-z0-9+/=]+$/.test(bold)) {
  throw new Error('unexpected base64 payload');
}
if (css.includes('`') || css.includes('${')) {
  throw new Error('CSS payload contains characters that need escaping in the template literal');
}

const output = `window.__ModuleLoader__.load({
  id: ${JSON.stringify(packageName)},
  factory(require) {
    const React = require('react');

    const CSS = ${JSON.stringify(css)};

    /**
     * Owns one <style> element. Mounted in the root \`shell.overlay\` slot so
     * the rules exist for the whole page and disappear with the plugin; the
     * element itself is mounted from React rather than written into the DOM
     * outside a component. The CSS travels as a child argument so React creates
     * an ordinary text node instead of re-escaping a style children prop.
     */
    function ChatPersianStyle() {
      return React.createElement(
        'style',
        {
          'data-plugin': ${JSON.stringify(packageName)},
          'data-plugin-css': ${JSON.stringify(`${packageName}/chat-persian.css`)},
        },
        CSS,
      );
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'rtl-fa-persian-chat',
          order: 900,
        }, ChatPersianStyle));
      },
    };
  },
});
`;

writeFileSync(join(root, 'client.js'), output, 'utf8');
console.log(`client.js written (${output.length} bytes)`);