# Marketing homepage: screenshot-led redesign

Why: the homepage stacked twelve sections of long copy and three competing cards in the hero. Goal: show
the product, say less.

- Screenshots come from the real app (mock API, invented data), committed with the script that makes them
  (`marketing/scripts/screenshots/`), so they can be regenerated when the app changes.
- Homepage: hero with the document screen, a four-item outputs strip, three alternating screenshot rows
  (agents, meetings, workspace), a compact pricing strip with unchanged numbers, a five-item FAQ, one CTA.
- Header: Features, Pricing, Showcase, API, Blog, Log in, Get started. Changelog moves to the footer.
- Removed sections: Transformations, Meetings, Agents, ComingSoon, FeatureGrid (replaced by the rows).
- Follow-up (separate PR): calm the app itself (document cards, download menu, sidebar, radii) and recapture.
