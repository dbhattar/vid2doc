// The words of the security-scan homepage (src/pages/index.astro). The service is dsh-cloud's scanning app at workspace.framewrite.cc; what is said here must
// match what it does today (its docs/design-scan-ui.md says what is built and what is not). Not built yet, so not promised as available: signing in to the
// scanned site with a test account (shown as "coming soon"), an email when a scan finishes, comparing one scan with the last. No price is given: there is none yet.

export const APP = 'https://workspace.framewrite.cc';
export const WAITLIST = `${APP}/gw/waitlist`;
export const LOGIN = `${APP}/gw/login`;

export const hero = {
  title: 'Find the holes',
  emphasis: 'before attackers do.',
  sub: 'Add your domain, prove it is yours, and run an AI-driven security scan. You get a clear report of what it found, with the evidence.',
  primary: { href: WAITLIST, text: 'Join the waitlist' },
  secondary: { href: '#how', text: 'See how it works' },
  note: 'Invite only while we test. We will email you when your place opens.',
  aside: { text: 'Want to scan your home or office network instead?', href: '/lanscan', link: 'Try lanscan, free and open source' },
  shot: { name: 'scan-hero', alt: 'The scan overview: three domains, the latest result of each as a bar of findings by severity, and a list of recent scans' },
};

export const facts = [
  { title: 'Only your own domains', body: 'You prove control with one DNS record before anything is scanned.' },
  { title: 'Nothing to install', body: 'Each scan runs in its own throwaway environment, deleted afterwards.' },
  { title: 'Findings with evidence', body: 'What was found, where, and the request that showed it.' },
  { title: 'Reports you keep', body: 'Download every report as Markdown or JSON.' },
];

export const rows = [
  {
    id: 'verify',
    kicker: 'Domains',
    title: 'Prove it is yours first.',
    body: 'Publish one DNS record to show you control a domain. Nothing is scanned until it is verified, and a scan can reach only the domain you chose.',
    shot: 'scan-domains',
    alt: 'The domains page: two verified domains, and a third with the DNS record to publish and a Check now button',
  },
  {
    id: 'customize',
    kicker: 'Customize',
    title: 'Choose how deep, and where to look.',
    body: 'Pick Quick, Standard or Deep. Choose the areas to cover, such as injection, access control, exposed files, and headers and TLS. List paths to start from and paths to avoid.',
    shot: 'scan-new',
    alt: 'The new scan form: three depths, five areas to look at, start and avoid paths, and a summary with the Start scan button',
  },
  {
    id: 'watch',
    kicker: 'Progress',
    title: 'Watch it work.',
    body: 'See where the scan is and how much of its time is used. Cancel whenever you like and keep what it found so far.',
    shot: 'scan-running',
    alt: 'A running scan: a five-step timeline, a progress bar at 47 percent of 30 minutes, and a Cancel scan button',
  },
  {
    id: 'results',
    kicker: 'Results',
    title: 'A report you can act on.',
    body: 'A risk summary by severity, findings grouped by class, and a table you can filter, search and sort. Worst first.',
    shot: 'scan-results',
    alt: 'A finished scan: a risk summary with a severity bar, findings by class as bars, and filters above the findings table',
  },
  {
    id: 'evidence',
    kicker: 'Evidence',
    title: 'Every finding shows its evidence.',
    body: 'Open a finding to see what happened, where, and the request that showed it. Values that look like passwords or keys are masked. Download the whole report as Markdown or JSON.',
    shot: 'scan-panel',
    alt: 'A findings table with one finding open in a side panel: what was found, where, and the evidence',
  },
];

export const steps = [
  { title: 'Add a domain', body: 'Name a site you own or are authorised in writing to test.' },
  { title: 'Verify it', body: 'Publish the DNS record we show you, then check it.' },
  { title: 'Choose and start', body: 'Pick a depth and the areas to cover. One scan at a time.' },
  { title: 'Read the report', body: 'Filter the findings, open the evidence, download the report.' },
];

export const limits = [
  { title: 'It stays on your domain', body: 'The scanner reaches only the domain you chose, through a filter, whatever it is asked to do.' },
  { title: 'Throwaway environments', body: 'Each scan gets its own environment and it is removed when the scan ends.' },
  { title: 'Site text is untrusted', body: 'What your site says is shown as plain text. It is never run, and it is never treated as an instruction.' },
  { title: 'Honest about limits', body: 'An AI scan looks at what it can reach in the time it has. Nothing found is not proof that nothing is there, and it does not replace a full security review.' },
];

export const faqs = [
  { q: 'What is it?', a: 'A managed security scan for sites you own. An AI tester explores your site the way a person would, tries to find problems, and reports them with evidence. You start it, watch it and read the results in your browser.' },
  { q: 'Which sites can I scan?', a: 'Only domains you have verified with a DNS record. Add only systems you own or are authorised in writing to test. A scan can reach nothing but the domain you chose, and the domain must serve HTTPS.' },
  { q: 'Is it safe to run against my site?', a: 'A scan sends real test requests to your site. Point it at a staging copy when you can, and use the paths to avoid for anything that should not be touched. Avoiding a path is a request to the scanner, not a block.' },
  { q: 'How long does a scan take?', a: 'Quick is 10 minutes, Standard 30 and Deep 60. You can set the time by hand. A scan stops at its time limit and keeps what it found.' },
  { q: 'What do I get at the end?', a: 'A risk summary, findings by class and severity, and for each finding where it was found and the evidence. Download the report as Markdown or JSON.' },
  { q: 'Can it sign in to my app?', a: 'Not yet. Scanning behind a login, with a test account, is coming. Today it tests what a visitor who is not signed in can reach.' },
  { q: 'How much does it cost?', a: 'It is invite only while we test and there is no price yet. Join the waitlist and we will tell you before anything is charged.' },
];
