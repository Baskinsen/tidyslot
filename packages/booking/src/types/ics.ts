/** One event for an iCalendar (.ics) file. */
export interface IcsEvent {
  readonly uid: string;
  readonly start: number;
  readonly end: number;
  readonly summary: string;
  readonly description?: string;
  /** Joining link; used as LOCATION and URL so Apple Calendar and others show it. */
  readonly url?: string;
  /** Minutes before the start for a reminder alert. */
  readonly reminderMinutes?: number;
}
