import { connection } from 'next/server';
import { demoBooking } from '@/server/demo-booking';

// The landing page demo: the real tidyslot handlers on a pretend calendar.
export async function GET(request: Request): Promise<Response> {
  await connection();
  return demoBooking.GET(request);
}

export async function POST(request: Request): Promise<Response> {
  return demoBooking.POST(request);
}
