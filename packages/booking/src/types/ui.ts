import type { PublicBookingConfig, SlotsResponse } from './booking';

export type SlotsState =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly message: string }
  | { readonly status: 'ready'; readonly data: SlotsResponse };

export interface BookingFormValues {
  readonly name: string;
  readonly email: string;
  readonly note: string;
  readonly website: string;
}

export type SubmitState =
  | { readonly status: 'idle' }
  | { readonly status: 'submitting' }
  | { readonly status: 'error'; readonly message: string; readonly slotGone: boolean };

export type ConfigState =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly message: string }
  | { readonly status: 'ready'; readonly config: PublicBookingConfig };

export type WidgetTheme = 'dark' | 'light' | 'system';

export interface BookingWidgetProps {
  /** Where the API handlers are mounted. Defaults to "/api/booking". */
  readonly endpoint?: string;
  /** Pass `booking.publicConfig` from the server to skip the config request and render instantly. */
  readonly config?: PublicBookingConfig;
  /** Colour scheme. "system" follows the visitor's OS. Defaults to "dark". */
  readonly theme?: WidgetTheme;
  readonly className?: string;
}
