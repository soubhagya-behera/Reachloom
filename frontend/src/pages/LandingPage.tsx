import { useEffect, useRef, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import '../landing.css';

const GITHUB = 'https://github.com/soubhagya-behera/Reachloom';
const delay = (ms: number): CSSProperties => ({ '--d': `${ms}` }) as CSSProperties;

/**
 * Reachloom landing page. The primary CTA enters the workspace (/app), and
 * the screen count reflects the Overview dashboard plus the five workflow
 * screens. See the methodology document in docs/METHODOLOGY.md.
 */
export function LandingPage() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title =
      'Reachloom — Founder Discovery & Personalized Cold-Email Drafting for Indian Startups';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    const els = rootRef.current?.querySelectorAll('.reveal');
    if (!els || els.length === 0) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((e) => e.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  return (
    <div className="rl-landing" ref={rootRef}>
      {/* The persistent SilkBackground is mounted once in App.tsx so the
          same WebGL instance carries across landing → workspace. */}
      <nav className="site rv" aria-label="Primary">
        <a className="logo" href="#top">
          Reach<i>loom</i>
        </a>
        <div className="links">
          <a href="#problem">Problem</a>
          <a href="#twin">How it works</a>
          <a href="#capabilities">Capabilities</a>
          <a href="#status">Status</a>
          <a href="#architecture">Architecture</a>
        </div>
        <a className="nb" href={GITHUB} target="_blank" rel="noopener">
          GitHub
        </a>
      </nav>

      <header className="hero" id="top">
        <div className="hero-spacer"></div>
        <div className="copy">
          <div>
            <p className="eyebrow rv" style={delay(120)}>
              Reachloom · AI-assisted founder discovery
            </p>
            <h1 className="rv" style={delay(280)}>
              Find founders
              <br />
              <em>worth</em>
              <br />
              writing to.
            </h1>
          </div>
          <div className="side">
            <p className="sub rv" style={delay(520)}>
              Reachloom turns your background — a CV or a few structured answers — into a short,
              explainable list of Indian startup founders, each with cited evidence and a
              fact-grounded draft.
            </p>
            <div className="ctas rv" style={delay(680)}>
              <Link className="btn p" to="/app">
                Enter Reachloom <span className="arr" aria-hidden="true">→</span>
              </Link>
              <a className="btn g" href="#twin">
                See how it works <span className="arr" aria-hidden="true">↓</span>
              </a>
            </div>
            <div className="meta-row rv" style={delay(860)} aria-label="Highlights">
              <span>Indian startups</span>
              <span>Deterministic matching</span>
              <span>Cited evidence</span>
              <span>Optional Ollama</span>
            </div>
          </div>
        </div>
        <div className="scroll-cue rv" style={delay(1000)} aria-hidden="true">
          Scroll — the connections travel on
        </div>
      </header>

      <main>
        {/* Problem */}
        <section className="section" id="problem" aria-labelledby="problem-h">
          <div className="shell panel reveal">
            <p className="kicker">01 — The problem</p>
            <h2 id="problem-h">
              Every email should start with a <em>reason.</em>
            </h2>
            <p className="lede">
              Most outreach starts from a long, unranked list and a blank page, so relevance is
              guessed, the “why you?” is invented, and no one remembers what was sent. Reachloom
              replaces each guess with evidence.
            </p>
            <div>
              <div className="prow">
                <p className="p">
                  <span className="no">a</span>Your background is scattered or buried in a CV
                </p>
                <p className="a">
                  <b>Add it once, by CV upload or structured answers</b> — education, past
                  companies, skills, and interests.
                </p>
              </div>
              <div className="prow">
                <p className="p">
                  <span className="no">b</span>Founder lists are long, broad, and unranked
                </p>
                <p className="a">
                  <b>A curated, source-backed set of Indian startups</b>, narrowed to a short list
                  worth contacting.
                </p>
              </div>
              <div className="prow">
                <p className="p">
                  <span className="no">c</span>“Why this founder?” has no convincing answer
                </p>
                <p className="a">
                  <b>Explainable, deterministic relevance scoring</b> — the same background always
                  yields the same ranking.
                </p>
              </div>
              <div className="prow">
                <p className="p">
                  <span className="no">d</span>Personalized drafts are slow, or invent their facts
                </p>
                <p className="a">
                  <b>Short drafts grounded only in sourced facts</b>, cited on the founder profile
                  they came from.
                </p>
              </div>
              <div className="prow">
                <p className="p">
                  <span className="no">e</span>Follow-ups are forgotten once a draft is sent
                </p>
                <p className="a">
                  <b>Track every thread</b> through drafted, test-sent, contacted, replied, and
                  follow-up states.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How a connection travels */}
        <section className="section" id="twin" aria-labelledby="twin-h">
          <div className="shell panel reveal">
            <p className="kicker">02 — How a connection travels</p>
            <h2 id="twin-h">
              From your background to <em>a first email.</em>
            </h2>
            <p className="lede">
              The creases above the fold are a metaphor with a job: your background enters at one
              edge, relevance travels along it, and the founder it touches arrives with a reason
              attached.
            </p>
            <div className="thread">
              <article className="step">
                <p className="sno">STEP 01</p>
                <h3>Add your background</h3>
                <p>
                  Upload a CV or answer structured questions about your education, companies,
                  skills, and interests.
                </p>
                <span className="tag">Start here</span>
              </article>
              <article className="step">
                <p className="sno">STEP 02</p>
                <h3>Structure it</h3>
                <p>
                  Your background is extracted into a validated profile — the starting point for
                  every match.
                </p>
                <span className="tag det">Structured</span>
              </article>
              <article className="step">
                <p className="sno">STEP 03</p>
                <h3>Discover founders</h3>
                <p>
                  A curated, source-backed set of Indian startups and founders forms the shortlist
                  pool.
                </p>
                <span className="tag">Sourced</span>
              </article>
              <article className="step">
                <p className="sno">STEP 04</p>
                <h3>Rank by relevance</h3>
                <p>
                  Explainable, deterministic scoring orders the founders for your background —
                  reproducibly.
                </p>
                <span className="tag det">Deterministic</span>
              </article>
              <article className="step">
                <p className="sno">STEP 05</p>
                <h3>See the evidence</h3>
                <p>
                  Each founder profile shows the cited sources behind the recommendation, so you
                  can check it.
                </p>
                <span className="tag det">Cited</span>
              </article>
              <article className="step">
                <p className="sno">STEP 06</p>
                <h3>Draft the email</h3>
                <p>
                  A short, personalized cold-email draft grounded only in those sourced facts —
                  nothing invented.
                </p>
                <span className="tag adv">Grounded</span>
              </article>
              <article className="step">
                <p className="sno">STEP 07</p>
                <h3>Edit &amp; review</h3>
                <p>
                  Every draft is yours to edit and review. A test send goes only to your own
                  address.
                </p>
                <span className="tag adv">Reviewed</span>
              </article>
              <article className="step">
                <p className="sno">STEP 08</p>
                <h3>Track the thread</h3>
                <p>
                  Drafted, test-sent, contacted, replied, follow-up — each outreach keeps its
                  place.
                </p>
                <span className="tag">Tracked</span>
              </article>
            </div>
            <p className="thread-note">
              Matching is <b>explainable and deterministic</b>; drafts are grounded in cited
              facts. Email delivery is <b>disabled by default</b> and limited to test messages to
              your own address — Reachloom never automatically sends cold emails to real founders.
            </p>
          </div>
        </section>

        {/* Capabilities */}
        <section className="section" id="capabilities" aria-labelledby="cap-h">
          <div className="shell panel reveal">
            <p className="kicker">03 — Capabilities</p>
            <h2 id="cap-h">
              What Reachloom <em>does</em> today.
            </h2>
            <p className="lede">
              Ten working capabilities, each labelled by the kind of claim it is allowed to make —
              deterministic, grounded, reviewed, or tracked.
            </p>
            <div className="grid">
              <article className="card">
                <div className="ic" aria-hidden="true">i</div>
                <h3>Background Intake</h3>
                <p>
                  Add your background by CV upload or structured manual answers — both paths lead
                  to the same profile.
                </p>
                <span className="tag">Your input</span>
              </article>
              <article className="card">
                <div className="ic" aria-hidden="true">ii</div>
                <h3>Structured Extraction</h3>
                <p>
                  Education, past companies, skills, and interests are extracted and validated into
                  a reusable profile.
                </p>
                <span className="tag det">Structured</span>
              </article>
              <article className="card">
                <div className="ic" aria-hidden="true">iii</div>
                <h3>Founder Discovery</h3>
                <p>
                  A curated, source-backed set of Indian startups and founders — discovered, not
                  scraped at random.
                </p>
                <span className="tag">Sourced</span>
              </article>
              <article className="card">
                <div className="ic" aria-hidden="true">iv</div>
                <h3>Explainable Ranking</h3>
                <p>
                  Deterministic relevance scoring ranks founders for your background, with a reason
                  for every order.
                </p>
                <span className="tag det">Deterministic</span>
              </article>
              <article className="card">
                <div className="ic" aria-hidden="true">v</div>
                <h3>Cited Founder Profiles</h3>
                <p>
                  Each profile carries its cited evidence, so a recommendation can be checked
                  before it is acted on.
                </p>
                <span className="tag det">Cited</span>
              </article>
              <article className="card">
                <div className="ic" aria-hidden="true">vi</div>
                <h3>Fact-grounded Drafting</h3>
                <p>
                  Short, personalized cold-email drafts written only from sourced facts — never
                  from invention.
                </p>
                <span className="tag adv">Grounded</span>
              </article>
              <article className="card">
                <div className="ic" aria-hidden="true">vii</div>
                <h3>Edit &amp; Review</h3>
                <p>
                  Every draft is fully editable and reviewed by you before anything is test-sent to
                  your own address.
                </p>
                <span className="tag adv">Reviewed</span>
              </article>
              <article className="card">
                <div className="ic" aria-hidden="true">viii</div>
                <h3>Outreach Tracking</h3>
                <p>
                  Drafted, test-sent, contacted, replied, and follow-up states keep every thread in
                  view.
                </p>
                <span className="tag">Tracked</span>
              </article>
              <article className="card">
                <div className="ic" aria-hidden="true">ix</div>
                <h3>Optional Local Ollama</h3>
                <p>
                  AI inference can run locally via Ollama where practical; deterministic fallbacks
                  are always available.
                </p>
                <span className="tag hyp">Optional</span>
              </article>
              <article className="card">
                <div className="ic" aria-hidden="true">x</div>
                <h3>No Paid AI APIs</h3>
                <p>
                  The workflow runs without paid AI services — local inference and deterministic
                  methods carry it.
                </p>
                <span className="tag det">Local-first</span>
              </article>
            </div>
          </div>
        </section>

        {/* Status & boundaries */}
        <section className="section" id="status" aria-labelledby="status-h">
          <div className="shell panel reveal">
            <p className="kicker">04 — Status &amp; boundaries</p>
            <h2 id="status-h">
              Honest about the <em>edges.</em>
            </h2>
            <p className="lede">
              Reachloom is explicit about what exists, what is deliberately gated, and what it will
              not claim — the same discipline it asks of an email.
            </p>
            <div className="split">
              <div className="col done">
                <h3>
                  <span className="dot"></span>Implemented &amp; tested
                </h3>
                <div className="srow">
                  <span>Background intake — CV &amp; structured answers</span>
                  <span className="st ok">Implemented</span>
                </div>
                <div className="srow">
                  <span>Profile extraction (education, experience, skills, interests)</span>
                  <span className="st ok">Implemented</span>
                </div>
                <div className="srow">
                  <span>Curated Indian startup &amp; founder discovery</span>
                  <span className="st ok">Implemented</span>
                </div>
                <div className="srow">
                  <span>Explainable deterministic ranking</span>
                  <span className="st ok">Implemented</span>
                </div>
                <div className="srow">
                  <span>Founder profiles with cited evidence</span>
                  <span className="st ok">Implemented</span>
                </div>
                <div className="srow">
                  <span>Fact-grounded personalized drafts</span>
                  <span className="st ok">Implemented</span>
                </div>
                <div className="srow">
                  <span>Draft edit &amp; review</span>
                  <span className="st ok">Implemented</span>
                </div>
                <div className="srow">
                  <span>Outreach state tracking</span>
                  <span className="st ok">Implemented</span>
                </div>
                <div className="srow">
                  <span>Optional local Ollama inference</span>
                  <span className="st ok">Implemented</span>
                </div>
                <div className="srow">
                  <span>Deterministic fallbacks, no paid AI APIs</span>
                  <span className="st ok">Implemented</span>
                </div>
                <div className="srow">
                  <span>Backend, database &amp; Overview plus five workflow screens</span>
                  <span className="st ok">Verified locally</span>
                </div>
              </div>
              <div className="col gated">
                <h3>
                  <span className="dot"></span>Deliberately bounded — by design
                </h3>
                <div className="srow">
                  <span>Automatic cold emails to real founders</span>
                  <span className="st hold">Disabled by default</span>
                </div>
                <div className="srow">
                  <span>Test sends</span>
                  <span className="st hold">Your own address only</span>
                </div>
                <div className="srow">
                  <span>Email “verified” by syntax or MX checks</span>
                  <span className="st hold">Not claimed</span>
                </div>
                <div className="srow">
                  <span>Every founder &amp; address guaranteed accurate</span>
                  <span className="st hold">Not claimed</span>
                </div>
                <div className="srow">
                  <span>Paid AI APIs</span>
                  <span className="st hold">Not required</span>
                </div>
                <p style={{ marginTop: 18, fontSize: 13.5, lineHeight: 1.6, color: 'var(--muted)' }}>
                  Mail is preview-only by default, and Ollama is optional and local-only. The
                  product runs locally today — backend API, database, and Overview dashboard plus
                  five workflow screens verified end to end.
                </p>
              </div>
            </div>
            <div className="boundary">
              <div className="mark" aria-hidden="true">
                &amp;
              </div>
              <div>
                <p>
                  <b>Reachloom never automatically sends cold emails to real founders.</b> Delivery
                  is disabled by default and limited to test messages sent to your own address.
                </p>
                <p className="fine" style={{ marginTop: 10 }}>
                  An email address is never described as verified merely because of syntax or MX
                  checks, and discovered founders and addresses are not guaranteed accurate — each
                  profile shows its cited sources so the claim can be checked. See{' '}
                  <code className="inline" style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }}>
                    docs/METHODOLOGY.md
                  </code>{' '}
                  in the repository for the email-discovery limits and methodology.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Architecture */}
        <section className="section" id="architecture" aria-labelledby="arch-h">
          <div className="shell panel reveal">
            <p className="kicker">05 — Architecture at a glance</p>
            <h2 id="arch-h">
              A local workflow with <em>clear guardrails.</em>
            </h2>
            <p className="lede">
              Your background enters in structured form; ranking happens deterministically; drafting
              stays grounded in cited facts; sending sits outside the boundary, disabled unless it
              is a test to yourself.
            </p>
            <div className="arch">
              <p className="arch-label">Your input — structured</p>
              <div className="arch-row">
                <span className="node">
                  CV upload<small>validated file, parsed locally</small>
                </span>
                <span className="arr2" aria-hidden="true">→</span>
                <span className="node">
                  Structured answers<small>education · companies · skills · interests</small>
                </span>
              </div>
              <p className="arch-label">Discovery &amp; drafting — React · Node · PostgreSQL</p>
              <div className="arch-row">
                <span className="node">
                  Curated startup set<small>source-backed Indian startups</small>
                </span>
                <span className="arr2" aria-hidden="true">→</span>
                <span className="node">Founder discovery</span>
                <span className="arr2" aria-hidden="true">→</span>
                <span className="node core">
                  Deterministic ranking<small>explainable relevance scoring</small>
                </span>
                <span className="arr2" aria-hidden="true">→</span>
                <span className="node">
                  Founder profile<small>cited evidence</small>
                </span>
                <span className="arr2" aria-hidden="true">→</span>
                <span className="node">
                  Grounded draft<small>sourced facts only</small>
                </span>
                <span className="arr2" aria-hidden="true">→</span>
                <span className="node">Edit &amp; review</span>
                <span className="arr2" aria-hidden="true">→</span>
                <span className="node">
                  Outreach tracking<small>drafted … follow-up</small>
                </span>
              </div>
              <p className="arch-label">Guard &amp; boundary</p>
              <div className="arch-row">
                <span className="node">
                  Test send<small>your own address only</small>
                </span>
                <span className="arr2" aria-hidden="true">→</span>
                <span className="node gated">
                  Automatic sending<small>DISABLED BY DEFAULT — BY DESIGN</small>
                </span>
              </div>
              <p className="arch-label">Stack</p>
              <div className="stack" aria-label="Technology stack">
                <span className="chip">React + TypeScript</span>
                <span className="chip">Node + Express</span>
                <span className="chip">PostgreSQL + Prisma</span>
                <span className="chip">Vite + Tailwind CSS</span>
                <span className="chip">Optional Ollama</span>
              </div>
              <p className="arch-label">Run it locally — Node 24+ and PostgreSQL 14+ required</p>
              <div
                className="codeblock"
                role="img"
                aria-label="Commands: install and start the backend, set DATABASE_URL with the example env file, migrate and seed, then install and start the frontend on port 5173. See the README setup section."
              >
                <span className="c"># Prerequisites: Node 24+, npm 11+, PostgreSQL 14+</span>
                <br />
                <span className="c"># Set DATABASE_URL in backend/.env (see .env.example), then:</span>
                <br />
                <span className="k">cd</span> backend; npm install; npx prisma migrate deploy; npm
                run db:seed; npm run dev
                <br />
                <span className="k">cd</span> ../frontend; npm install; npm run dev&nbsp;&nbsp;
                <span className="c"># http://localhost:5173</span>
              </div>
              <p style={{ marginTop: 14, fontSize: 13.5, color: 'var(--muted)' }}>
                Mail is preview-only by default and Ollama is optional — full setup, including
                environment variables, is in the{' '}
                <a
                  href="https://github.com/soubhagya-behera/Reachloom/blob/main/README.md#setup"
                  target="_blank"
                  rel="noopener"
                  style={{ borderBottom: '1px solid var(--line)' }}
                >
                  README
                </a>
                .
              </p>
              <div className="doclinks">
                <a href="https://github.com/soubhagya-behera/Reachloom/blob/main/ARCHITECTURE.md" target="_blank" rel="noopener">
                  Architecture ↗
                </a>
                <a href="https://github.com/soubhagya-behera/Reachloom/blob/main/docs/METHODOLOGY.md" target="_blank" rel="noopener">
                  Methodology ↗
                </a>
                <a href="https://github.com/soubhagya-behera/Reachloom/blob/main/docs/DATASET_VERIFICATION.md" target="_blank" rel="noopener">
                  Dataset verification ↗
                </a>
                <a href="https://github.com/soubhagya-behera/Reachloom/issues" target="_blank" rel="noopener">
                  GitHub Issues ↗
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className="section closing" aria-labelledby="close-h">
          <div className="shell reveal">
            <p className="kicker">Reachloom</p>
            <h2 id="close-h">
              Start with a
              <br />
              <em>reason.</em>
            </h2>
            <div className="ctas">
              <Link className="btn p" to="/app">
                Enter Reachloom <span className="arr" aria-hidden="true">→</span>
              </Link>
              <a className="btn g" href={GITHUB} target="_blank" rel="noopener">
                Explore Reachloom on GitHub <span className="arr" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <p className="fl">© 2026 Soubhagya Kumar Behera</p>
        <p className="fc">
          Silk technique adapted from{' '}
          <a href="https://github.com/diiviikk5/Hacktemplates/tree/main/templates/fold" target="_blank" rel="noopener">
            dvklab Fold
          </a>{' '}
          (MIT).
        </p>
        <p className="fr">
          <a href={GITHUB} target="_blank" rel="noopener">
            github.com/soubhagya-behera/Reachloom
          </a>
        </p>
      </footer>
    </div>
  );
}
