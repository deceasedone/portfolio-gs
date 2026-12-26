'use client';

import { Analytics } from '@vercel/analytics/next';

/** Counts page views on the live site, without cookies. The mode picker's small previews are pages too, so they are left out. */
export function Stats() {
  return <Analytics beforeSend={event => (window.self === window.top ? event : null)} />;
}
