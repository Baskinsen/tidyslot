import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { CodeBlock } from '@/components/code-block';
import { DemoWidget } from '@/components/demo-widget';
import { GithubIcon } from '@/components/github-icon';
import { InstallCommand } from '@/components/install-command';
import { SectionHeading } from '@/components/section-heading';
import { FAQ, FEATURES, FLOW_STEPS, QUICKSTART } from '@/constants/content';
import { SITE } from '@/constants/site';
import { demoBooking } from '@/server/demo-booking';

const CONTAINER = 'mx-auto w-full max-w-[1120px] px-5 sm:px-8';

// Next.js requires pages to be default exports. Static shell; the demo's free times load in the browser.
export default function LandingPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden className="dot-grid pointer-events-none absolute inset-x-0 top-0 h-[520px]" />
        <div className={`${CONTAINER} relative pb-16 pt-16 sm:pb-20 sm:pt-24`}>
          <InstallCommand command={SITE.install} />
          <h1 className="mt-7 max-w-[820px] text-[40px] font-medium leading-[1.05] tracking-tight text-fg sm:text-[64px]">
            {SITE.tagline}
            <span aria-hidden className="ml-2 inline-block h-[0.8em] w-[0.42em] translate-y-[0.08em] animate-blink bg-accent" />
          </h1>
          <p className="mt-6 max-w-[640px] text-[17px] leading-[1.65] text-muted">{SITE.description}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#demo"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 font-mono text-[14px] font-medium text-accent-ink transition-opacity hover:opacity-90"
            >
              Try the demo <ArrowDown className="size-4" strokeWidth={1.75} />
            </a>
            <a
              href={SITE.github}
              className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 font-mono text-[14px] text-fg transition-colors hover:border-line-strong hover:bg-raised"
            >
              <GithubIcon className="size-4" /> GitHub
            </a>
          </div>
          <p className="mt-8 font-mono text-[12px] text-faint">
            MIT · React 18 & 19 · Next.js, Remix, Hono · Google Calendar + Meet · no database
          </p>
        </div>
      </section>

      <section id="demo" className={`${CONTAINER} scroll-mt-20 py-16`}>
        <SectionHeading
          kicker="demo"
          title="Book a pretend call"
          lead="The real widget and API, on a pretend calendar. Nothing is booked and no emails go out. Try booking the same time twice."
        />
        <div className="mt-8">
          <DemoWidget endpoint={SITE.demoEndpoint} config={demoBooking.publicConfig} />
        </div>
      </section>

      <section id="features" className={`${CONTAINER} scroll-mt-20 py-16`}>
        <SectionHeading kicker="features" title="Everything a booking page needs, nothing it doesn’t" />
        <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="bg-bg p-6">
              <Icon className="size-[18px] text-muted" strokeWidth={1.5} aria-hidden />
              <h3 className="mt-4 text-[15px] font-medium text-fg">{title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className={`${CONTAINER} scroll-mt-20 py-16`}>
        <SectionHeading
          kicker="how-it-works"
          title="What happens when someone books"
          lead="Two layers keep a slot from being sold twice: an atomic lock in Redis, then a fresh look at your calendar."
        />
        <ol className="mt-10 grid gap-4 md:grid-cols-4">
          {FLOW_STEPS.map((step, i) => (
            <li key={step.title} className="rounded-xl border border-line bg-raised p-5">
              <span className="font-mono text-[12px] text-accent">0{i + 1}</span>
              <h3 className="mt-2 text-[15px] font-medium text-fg">{step.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="quickstart" className={`${CONTAINER} scroll-mt-20 py-16`}>
        <SectionHeading
          kicker="quickstart"
          title="Three files and you’re taking bookings"
          lead="Shown for the Next.js App Router. The handlers are plain Request → Response, so other frameworks mount them the same way."
        />
        <div className="mt-10 grid gap-10">
          {QUICKSTART.map((step, i) => (
            <div key={step.file} className="grid gap-4 lg:grid-cols-[260px_1fr]">
              <div>
                <span className="font-mono text-[12px] text-accent">0{i + 1}</span>
                <h3 className="mt-2 text-[17px] font-medium text-fg">{step.title}</h3>
              </div>
              <CodeBlock code={step.code} lang={step.lang} file={step.file} />
            </div>
          ))}
          <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
            <div>
              <span className="font-mono text-[12px] text-accent">04</span>
              <h3 className="mt-2 text-[17px] font-medium text-fg">Connect Google, once</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                Create an OAuth client (the{' '}
                <a href={SITE.docs} className="link-draw text-fg">
                  README
                </a>{' '}
                walks through it), then sign in. The token is saved to <code className="font-mono">.env.local</code>.
              </p>
            </div>
            <CodeBlock code="npx tidyslot-google-auth" lang="bash" file="terminal" />
          </div>
        </div>
      </section>

      <section className={`${CONTAINER} py-16`}>
        <a
          href={SITE.liveExample}
          className="group flex flex-col gap-4 rounded-xl border border-line bg-raised p-6 transition-transform hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between sm:p-8"
        >
          <div>
            <p className="font-mono text-[13px] text-muted">
              <span className="text-live">●</span> In production
            </p>
            <p className="mt-2 text-[20px] font-medium tracking-tight text-fg">
              book.ayooluwa.me runs on Tidyslot
            </p>
            <p className="mt-1 text-[15px] text-muted">Evenings and Saturdays in Lagos, on a real Google Calendar.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[14px] text-fg">
            Visit
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </a>
      </section>

      <section id="faq" className={`${CONTAINER} scroll-mt-20 py-16`}>
        <SectionHeading kicker="faq" title="Questions" />
        <div className="mt-8 max-w-[760px] divide-y divide-line border-y border-line">
          {FAQ.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-medium text-fg">
                {item.q}
                <span aria-hidden className="font-mono text-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-[15px] leading-[1.65] text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={`${CONTAINER} pb-24 pt-8`}>
        <div className="flex flex-col items-start gap-5 rounded-xl border border-line p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[22px] font-medium tracking-tight text-fg">Own your booking page.</p>
            <p className="mt-1 text-[15px] text-muted">MIT licensed. Free to run on Google, Upstash and Vercel’s free tiers.</p>
          </div>
          <InstallCommand command={SITE.install} />
        </div>
      </section>
    </>
  );
}
