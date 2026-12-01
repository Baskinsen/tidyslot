'use client';

import { CalendarDays, LoaderCircle } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { createBooking } from './api-client';
import { ApiRequestError } from './api-error';
import { Confirmation } from './confirmation';
import { DetailsForm } from './details-form';
import { HostPanel } from './host-panel';
import { LengthPicker } from './length-picker';
import { MonthCalendar } from './month-calendar';
import { TimeList } from './time-list';
import { TimeZoneSelect } from './time-zone-select';
import { useBookingConfig } from './use-booking-config';
import { useSlots } from './use-slots';
import { useVisitorTimeZone } from './use-visitor-time-zone';
import { groupByDay, monthOf } from '../core/calendar-grid.util';
import { dayKey, formatRange } from '../core/format.util';
import type { ConfirmedBooking, MeetingLength, PublicBookingConfig } from '../types/booking';
import type { BookingFormValues, BookingWidgetProps, SubmitState, WidgetTheme } from '../types/ui';

const DEFAULT_ENDPOINT = '/api/booking';

/** The whole booking flow: pick a length and time, enter details, see the confirmation. */
export function BookingWidget({ endpoint = DEFAULT_ENDPOINT, config, theme = 'dark', className }: BookingWidgetProps) {
  const state = useBookingConfig(endpoint, config);
  return (
    <Root theme={theme} className={className}>
      {state.status === 'ready' ? (
        <BookingFlow endpoint={endpoint} config={state.config} />
      ) : state.status === 'error' ? (
        <Card>
          <div className="ts:grid ts:min-h-[480px] ts:place-items-center ts:px-6 ts:text-center ts:text-[15px] ts:text-muted">{state.message}</div>
        </Card>
      ) : (
        <CardSkeleton />
      )}
    </Root>
  );
}

interface BookingFlowProps {
  readonly endpoint: string;
  readonly config: PublicBookingConfig;
}

function BookingFlow({ endpoint, config }: BookingFlowProps) {
  const visitorZone = useVisitorTimeZone();
  const [chosenZone, setChosenZone] = useState<string | null>(null);
  const [length, setLength] = useState<MeetingLength>(config.meeting.defaultLength);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [viewMonth, setViewMonth] = useState<string | null>(null);
  const [pickedStart, setPickedStart] = useState<number | null>(null);
  const [submit, setSubmit] = useState<SubmitState>({ status: 'idle' });
  const [booked, setBooked] = useState<{ booking: ConfirmedBooking; email: string } | null>(null);
  const { state: slots, reload } = useSlots(endpoint, length);

  const timeZone = chosenZone ?? visitorZone;
  const days = useMemo(
    () => (slots.status === 'ready' && timeZone ? groupByDay(slots.data.slots, timeZone) : new Map<string, number[]>()),
    [slots, timeZone],
  );

  if (!timeZone) return <CardSkeleton />;

  if (booked) {
    return (
      <Card>
        <Confirmation endpoint={endpoint} config={config} booking={booked.booking} email={booked.email} timeZone={timeZone} />
      </Card>
    );
  }

  const dayKeys = [...days.keys()].sort();
  const today = slots.status === 'ready' ? dayKey(Date.parse(slots.data.generatedAt), timeZone) : '';
  const activeDay = selectedDay && days.has(selectedDay) ? selectedDay : (dayKeys[0] ?? null);
  const firstMonth = monthOf(today);
  const lastMonth = dayKeys.length > 0 ? monthOf(dayKeys[dayKeys.length - 1] ?? today) : firstMonth;
  const month = viewMonth ?? (activeDay ? monthOf(activeDay) : firstMonth);

  function changeLength(next: MeetingLength): void {
    setLength(next);
    setPickedStart(null);
    setSubmit({ status: 'idle' });
  }

  async function book(values: BookingFormValues): Promise<void> {
    if (pickedStart === null || !timeZone) return;
    setSubmit({ status: 'submitting' });
    try {
      const booking = await createBooking(endpoint, {
        start: new Date(pickedStart).toISOString(),
        length,
        name: values.name,
        email: values.email,
        note: values.note,
        timeZone,
        website: values.website,
      });
      setBooked({ booking, email: values.email });
    } catch (err) {
      const slotGone = err instanceof ApiRequestError && (err.code === 'SLOT_TAKEN' || err.code === 'SLOT_NOT_OFFERED');
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setSubmit({ status: 'error', message, slotGone });
      if (slotGone) reload();
    }
  }

  const picked = pickedStart === null ? null : { start: pickedStart, end: pickedStart + length * 60_000 };

  return (
    <Card>
      <div className="ts:grid ts:@2xl:grid-cols-[300px_1fr]">
        <HostPanel
          config={config}
          length={
            picked || config.meeting.lengths.length === 1 ? (
              <span className="ts:leading-8">{length} min</span>
            ) : (
              <LengthPicker lengths={config.meeting.lengths} value={length} onChange={changeLength} />
            )
          }
          timeZone={<TimeZoneSelect value={timeZone} onChange={setChosenZone} />}
        >
          {picked ? (
            <li className="ts:flex ts:items-start ts:gap-3 ts:text-fg">
              <CalendarDays className="ts:mt-0.5 ts:size-4 ts:shrink-0 ts:text-accent" strokeWidth={1.5} aria-hidden />
              <span>{formatRange(picked, timeZone)}</span>
            </li>
          ) : null}
        </HostPanel>

        <div className="ts:p-6">
          {picked ? (
            <div className="ts:max-w-[440px]">
              <DetailsForm
                limits={config.limits}
                submit={submit}
                onBack={() => {
                  setPickedStart(null);
                  setSubmit({ status: 'idle' });
                }}
                onSubmit={(values) => void book(values)}
              />
            </div>
          ) : slots.status === 'loading' ? (
            <div className="ts:grid ts:min-h-[360px] ts:place-items-center ts:text-muted">
              <LoaderCircle className="ts:size-5 ts:animate-spin" strokeWidth={1.5} aria-label="Loading free times" />
            </div>
          ) : slots.status === 'error' ? (
            <div className="ts:grid ts:min-h-[360px] ts:place-items-center ts:text-center">
              <div>
                <p className="ts:text-[15px] ts:text-muted">{slots.message}</p>
                <button type="button" onClick={reload} className="ts:mt-3 ts:font-mono ts:text-[13px] ts:text-accent ts:hover:underline">
                  try again
                </button>
              </div>
            </div>
          ) : (
            <div className="ts:grid ts:gap-8 ts:@4xl:grid-cols-[1fr_200px]">
              <MonthCalendar
                month={month}
                firstMonth={firstMonth}
                lastMonth={lastMonth}
                availableDays={new Set(dayKeys)}
                selectedDay={activeDay}
                today={today}
                onMonthChange={setViewMonth}
                onSelectDay={(day) => {
                  setSelectedDay(day);
                  setViewMonth(monthOf(day));
                }}
              />
              {activeDay ? (
                <TimeList
                  day={activeDay}
                  starts={days.get(activeDay) ?? []}
                  timeZone={timeZone}
                  onPick={(start) => {
                    setSubmit({ status: 'idle' });
                    setPickedStart(start);
                  }}
                />
              ) : (
                <p className="ts:text-[15px] ts:text-muted">No free times right now. Please check back soon.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

interface RootProps {
  readonly theme: WidgetTheme;
  readonly className: string | undefined;
  readonly children: ReactNode;
}

/** Scopes the widget's styles and colour tokens; `@container` lets the layout follow its own width. */
function Root({ theme, className, children }: RootProps) {
  return (
    <div data-ts-theme={theme} className={`ts-root ts:@container ${className ?? ''}`}>
      {children}
    </div>
  );
}

function Card({ children }: { readonly children: ReactNode }) {
  return <div className="ts:overflow-hidden ts:rounded-xl ts:border ts:border-line ts:bg-raised">{children}</div>;
}

function CardSkeleton() {
  return (
    <Card>
      <div className="ts:grid ts:min-h-[480px] ts:place-items-center ts:text-muted">
        <LoaderCircle className="ts:size-5 ts:animate-spin" strokeWidth={1.5} aria-label="Loading" />
      </div>
    </Card>
  );
}
