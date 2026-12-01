'use client';

import { BookingWidget, type PublicBookingConfig } from 'tidyslot/react';
import { useTheme } from '@/hooks/use-theme';

interface DemoWidgetProps {
  readonly endpoint: string;
  readonly config: PublicBookingConfig;
}

/** The real widget, on the sandboxed demo API, following the site's theme toggle. */
export function DemoWidget({ endpoint, config }: DemoWidgetProps) {
  const theme = useTheme() ?? 'dark';
  return <BookingWidget endpoint={endpoint} config={config} theme={theme} />;
}
