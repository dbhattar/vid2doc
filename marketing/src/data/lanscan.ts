// The words of the lanscan page (src/pages/lanscan.astro). lanscan is the open-source command-line scanner for a home or office network in the
// dbhattar/lanscan repo; what is said here must match what it does today (its README.md and docs/ui.md say what is built and what is not checked).
// Not verified, so not claimed: a full live scan through the web interface, Firefox, Safari and phone screens. Free and MIT licensed; there is no hosted version.

export const REPO = 'https://github.com/dbhattar/lanscan';

export const hero = {
  title: 'Scan your network',
  emphasis: 'with your own AI key.',
  sub: 'lanscan runs an AI penetration-testing scanner in a container on your computer, aimed at your home or office network. Watch the devices appear on a live map, then read what it found and how to fix it.',
  primary: { href: REPO, text: 'View on GitHub' },
  secondary: { href: '#how', text: 'See how it works' },
  note: 'Free and open source (MIT). Early: partly verified, see the status below. Scan only networks you own or may test.',
  shot: { name: 'lanscan-live', alt: 'The lanscan web interface during a scan: a progress bar at 44 percent of the token budget, and an animated map with a router in the centre and a printer, storage box, camera, TV and an unknown device around it' },
};

export const facts = [
  { title: 'Runs on your computer', body: 'A local container does the scanning. There is no lanscan service to sign up for.' },
  { title: 'Your own model key', body: 'Use OpenAI, OpenRouter, or any OpenAI-compatible address, including a local model.' },
  { title: 'A live map of devices', body: 'Routers, printers, cameras, TVs and more, each with its own icon, as they are found.' },
  { title: 'Findings with a fix', body: 'Each finding shows its evidence and steps to fix it on that device.' },
];

export const rows = [
  {
    id: 'settings',
    kicker: 'Model and key',
    title: 'Bring your own model.',
    body: 'Choose a provider and a model, add your key and test the connection with one tiny call. The key is saved in a file only you can read, and it is never shown on the page again.',
    shot: 'lanscan-settings',
    alt: 'The settings page: provider, model and key fields, with a note that the saved key is hidden',
  },
  {
    id: 'customize',
    kicker: 'Customize',
    title: 'Set the scan up, then confirm it.',
    body: 'Enter the addresses to scan (your own network is suggested), anything to leave out, how deep to go and a token budget. You see the plan and type a confirmation sentence first, so a scan never starts by accident.',
    shot: 'lanscan-form',
    alt: 'The new-scan form: a targets box, exclusions, three depth cards (quick, standard, deep) and the confirmation sentence',
  },
  {
    id: 'watch',
    kicker: 'Progress and map',
    title: 'Watch the network appear.',
    body: 'The bar tracks tokens against your budget and time against the limit. The map grows as devices are found: links flow, a radar sweep turns, and a device with a finding pulses in the colour of its worst severity. Stop whenever you like. The type of each device is a guess from its open ports and names, and the page says so.',
    shot: 'lanscan-done',
    alt: 'A finished scan: nine devices around the router, each with its own icon, two with coloured halos, and an Open the saved report button',
  },
  {
    id: 'devices',
    kicker: 'Devices',
    title: 'Click any device.',
    body: 'See its open ports, what the scanner learned and the findings that mention it. The same map is in every saved report.',
    shot: 'lanscan-network',
    alt: 'A saved report network map with one device selected and a side panel listing its ports and findings',
  },
  {
    id: 'findings',
    kicker: 'Findings and fixes',
    title: 'Dig into a finding. The fix is one click away.',
    body: 'Filter by severity and open a finding for what was found, the devices it affects, the evidence and the commands run against them. A finding with mitigation steps is marked "Fix available", and "Jump to the fix" opens steps for that device and how to check they worked. Steps written by the AI advisor are labelled as such and are not tested on your device.',
    shot: 'lanscan-findings',
    alt: 'A finding open on screen: SNMP default community accepted on a printer, with the affected device, a green how-to-fix card, the evidence and the commands the scanner ran',
  },
  {
    id: 'activity',
    kicker: 'Activity',
    title: 'See exactly what was done.',
    body: 'Every command the scanner agents ran, newest first, with what each device sent back (credential-like values masked). Filter by address, tool or text.',
    shot: 'lanscan-activity',
    alt: 'The activity list with a filter box, tool chips and one nmap command expanded to show its output',
  },
  {
    id: 'reports',
    kicker: 'Reports',
    title: 'Keep, export or delete.',
    body: 'Every scan is saved to a folder on your computer. Open any past report, export it as Markdown or JSON, or delete it. Delete asks twice and is refused while a scan is running.',
    shot: 'lanscan-reports',
    alt: 'The reports list with the network, date, depth and finding counts for each saved report, and View, Export and Delete buttons',
  },
];

export const steps = [
  { title: 'Choose the target', body: 'Private addresses only (10/8, 172.16/12, 192.168/16, fc00::/7). You confirm you may test them.' },
  { title: 'A scanner container runs', body: 'AI agents use nmap, nuclei, ssh-audit and recipes for SNMP, SMB, MQTT and UPnP, on your machine.' },
  { title: 'Your key stays in a proxy', body: 'A separate container forwards model calls and counts tokens, so a budget can stop the scan. The scanner never holds the key.' },
  { title: 'Read the report', body: 'Findings with evidence and mitigation steps, the devices found and every command run.' },
];

export const limits = [
  { title: 'The interface is local only', body: 'It listens on 127.0.0.1, refuses other hosts and sites, and needs a one-time token. Its page makes no request to anywhere else.' },
  { title: 'Your key is write-only', body: 'It is saved with owner-only permissions. No screen or route returns it, and it never reaches the scanner or a command line.' },
  { title: 'Device text stays text', body: 'What a device or the model says is shown as plain text. A report made of script tags rendered in a browser check and nothing ran.' },
  { title: 'Honest about limits', body: 'Scan output and prompts go to the model provider you chose, and a scan costs real money there, so set a budget. A scan sends real probe traffic. An AI scan is not a full security review.' },
];

export const faqs = [
  { q: 'What is lanscan?', a: 'A command-line tool, with a local web interface, that runs the ARTEX AI penetration-testing scanner in Docker against your own home or office network using your own LLM key, and writes a report of what it found.' },
  { q: 'Is it free?', a: 'Yes. It is open source under the MIT licence. You pay your model provider for the tokens a scan uses, so set a budget; Quick is 10 minutes and about a million tokens, Standard 30 minutes and 3 million, Deep 60 minutes and 6 million.' },
  { q: 'What do I need?', a: 'Node 24 and Docker. The first setup builds the scanner image, which downloads about 9 GB and keeps 1.5 GB.' },
  { q: 'Which networks can it scan?', a: 'Only private addresses, and only after you type a confirmation sentence that you own the network or may test it. Scan only networks you own or have written permission to test.' },
  { q: 'What leaves my computer?', a: 'Scan output and the prompts go to the model provider you chose, as with any use of that key. Nothing goes to us. Check your provider data policy, or point lanscan at a local model.' },
  { q: 'Is the device type reliable?', a: 'No, it is a guess from open ports and names, and the interface says so. Use it to find a device, not to identify one.' },
  { q: 'How well tested is it?', a: 'The unit tests pass and the web interface was checked in a real browser against a fake scanner. A full live scan through the web interface, Firefox, Safari and phone screens are not verified yet. The repository lists what is and is not checked.' },
  { q: 'Is there a hosted version?', a: 'No. For scanning a website you own without installing anything, see Framewrite security scans on the homepage.' },
];
