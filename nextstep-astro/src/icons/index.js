// Inline Phosphor icons (regular weight, MIT license). Only the icons the site uses are bundled.
import arrowUp from './arrow-up.svg?raw';
import arrowUpRight from './arrow-up-right.svg?raw';
import check from './check.svg?raw';
import list from './list.svg?raw';
import minus from './minus.svg?raw';
import plus from './plus.svg?raw';
import whatsapp from './whatsapp-logo.svg?raw';
import x from './x.svg?raw';

const RAW = { 'arrow-up': arrowUp, 'arrow-up-right': arrowUpRight, check, list, minus, plus, whatsapp, x };

/** SVG markup for an icon, hidden from screen readers (the control carries the label). */
export function iconSvg(name) {
  const svg = RAW[name];
  if (!svg) throw new Error(`Unknown icon: ${name}`);
  return svg.replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
}
