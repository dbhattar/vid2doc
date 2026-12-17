// Invented demo data for screenshots only: no real people, recordings or documents.
const now = Date.now();
const ago = (m) => new Date(now - m * 60000).toISOString();
export const user = { id: 'u-demo', email: 'alex@example.com', display_name: 'Alex Rivera', avatar_url: null, stripe_customer_id: null, is_admin: false, created_at: ago(60 * 24 * 40), features: { meetings: true } };
const job = (id, title, over = {}) => ({ job_id: id, status: 'done', progress_stage: null, job_type: 'video', title, created_at: ago(120), updated_at: ago(110), duration_seconds: 2700, billed_cents: 75, extract_frames: true, transformation: 'document', chat_enabled: true, chat_enable_fee_cents: 50, public_status: null, public_consent_refund_cents: 75, document_url: `http://localhost:8000/api/documents/${id}/document.md`, document_docx_url: `http://localhost:8000/api/documents/${id}/document.docx`, document_pdf_url: `http://localhost:8000/api/documents/${id}/document.pdf`, document_bundle_url: `http://localhost:8000/api/documents/${id}/bundle.zip`, document_transcript_json_url: `http://localhost:8000/api/documents/${id}/transcript.json`, share_url: null, ...over });
export const jobs = [
  job('j1', 'Q3 product strategy review', { created_at: ago(30), duration_seconds: 3120, billed_cents: 87 }),
  job('j2', 'Intro to organic chemistry: reaction mechanisms', { created_at: ago(300), transformation: 'study_guide', duration_seconds: 4200, billed_cents: 117 }),
  job('j3', 'Customer interview: onboarding friction', { job_type: 'audio', created_at: ago(1500), duration_seconds: 1800, billed_cents: 50 }),
  job('j4', 'Grid storage economics, an overview', { created_at: ago(2900), transformation: 'research', duration_seconds: 3600, billed_cents: 200 }),
  job('j5', 'Engineering all-hands, November', { created_at: ago(4400), transformation: 'notes', duration_seconds: 2400, billed_cents: 67 }),
  job('j6', 'Conference keynote: the next decade of computing', { status: 'processing', progress_stage: 'composing', created_at: ago(4), updated_at: ago(1), document_url: undefined, document_docx_url: undefined, document_pdf_url: undefined, document_bundle_url: undefined, document_transcript_json_url: undefined, duration_seconds: 3300, billed_cents: 0 }),
];
export const markdown = `# Q3 product strategy review

*Recorded 14 October · 52 minutes · 3 speakers*

## Summary

The team agreed to focus the next quarter on onboarding and reliability, defer the mobile app, and ship usage-based pricing in November. Three owners were named for the follow-ups below.

## 1. Where Q3 landed

Revenue finished 12% above plan, driven mostly by the self-serve tier. Churn stayed flat, but support tickets about first-run setup doubled.

![Revenue against plan, Q1 to Q3](http://localhost:8000/api/jobs/j1/images/chart.svg)

| Metric | Plan | Actual |
| --- | --- | --- |
| New accounts | 1,800 | 2,140 |
| Activation within 7 days | 55% | 48% |
| Net revenue retention | 104% | 106% |

## 2. Decisions

- **Onboarding first.** A guided setup replaces the empty dashboard; target activation 60%.
- **Mobile app deferred** to Q1, pending the reliability work.
- **Usage-based pricing** ships in November, with a grandfathered plan for existing customers.

## 3. Action items

1. Priya: onboarding design review by 24 October.
2. Marcus: reliability error budget proposal by 31 October.
3. Dana: pricing page copy and migration email.
`;
export const chartSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="300" viewBox="0 0 720 300"><style>.bg{fill:#f6f5fd}.t{fill:#14131a}.m{fill:#5b5a66}.g{stroke:#e4e3ed}.a{fill:#5b4fe9}.al{stroke:#5b4fe9}.pl{stroke:#b9b4f4}@media (prefers-color-scheme:dark){.bg{fill:#17151d}.t{fill:#f4f3f8}.m{fill:#a7a5b4}.g{stroke:#322f3d}.a{fill:#9c90ff}.al{stroke:#9c90ff}.pl{stroke:#4d4780}}</style><rect class="bg" width="720" height="300"/><g font-family="Inter,sans-serif" font-size="13" class="m"><text x="24" y="28" font-weight="600" class="t" font-size="15">Revenue against plan ($k)</text></g><g class="g"><line x1="60" y1="60" x2="690" y2="60"/><line x1="60" y1="120" x2="690" y2="120"/><line x1="60" y1="180" x2="690" y2="180"/><line x1="60" y1="240" x2="690" y2="240"/></g><polyline fill="none" class="pl" stroke-width="3" stroke-dasharray="6 6" points="90,200 330,170 570,135"/><polyline fill="none" class="al" stroke-width="4" points="90,196 330,158 570,108"/><g class="a"><circle cx="90" cy="196" r="5"/><circle cx="330" cy="158" r="5"/><circle cx="570" cy="108" r="5"/></g><g font-family="Inter,sans-serif" font-size="13" class="m"><text x="80" y="268">Q1</text><text x="320" y="268">Q2</text><text x="560" y="268">Q3</text><text x="600" y="98" class="a" font-weight="600">+12%</text></g></svg>`;
export const agents = [
  { id: 'a1', name: 'Strategy analyst', instructions: 'Answer from the strategy reviews. Cite the meeting.', tool_ids: ['search_documents', 'web_search'], skill_ids: ['meeting_summarizer'], memory: 'Prefers short answers with owners and dates.', created_at: ago(9000), updated_at: ago(60) },
  { id: 'a2', name: 'Study buddy', instructions: 'Quiz me on the chemistry lectures.', tool_ids: ['search_documents'], skill_ids: ['study_guide'], memory: '', created_at: ago(7000), updated_at: ago(600) },
];

export const answer = `**Mobile is deferred to Q1**, pending the reliability work. Marcus owns the error-budget proposal (due 31 October), Priya the onboarding design review (24 October), and Dana the pricing copy and migration email.\n\nThe decision was made in the Q3 product strategy review, about 31 minutes in.`;
const at = (mins) => new Date(Date.now() + mins * 60000).toISOString();
export const meetings = [
  { id: 'm1', platform: 'meet', title: 'Weekly product sync', scheduled_for: at(90), status: 'scheduled', duration_minutes: 45, notify_when_ready: true, job_id: null, error: null, created_at: at(-600) },
  { id: 'm2', platform: 'zoom', title: 'Design review: onboarding', scheduled_for: at(-1500), status: 'done', duration_minutes: 30, notify_when_ready: true, job_id: 'j3', error: null, created_at: at(-3000) },
  { id: 'm3', platform: 'teams', title: 'Customer call: Northwind', scheduled_for: at(-4300), status: 'done', duration_minutes: 40, notify_when_ready: false, job_id: 'j5', error: null, created_at: at(-6000) },
];
