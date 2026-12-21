# Accessibility Conformance Report

**Product:** The Invisible World (Friedman Economic Games, Proposal 5), West Texas A&M University, Paul and Virginia Engler College of Business
**Version:** Revised workbench, commit `d8ad9a6` (the published page matched this commit when tested)
**Report date:** 2026-12-20
**Assessment:** The activity meets most WCAG 2.2 and WCAG 2.1 Level A and AA criteria tested. It does not support four: **1.4.3 Contrast (Minimum)** and **1.4.11 Non-text Contrast** (dimmed observation points and labels on the graph), **2.5.3 Label in Name** (the per-observation "View" and "Restore conditions" controls in the observation table), and **3.2.2 On Input** (the Market menu starts a new world and moves focus as soon as its value changes). It partially supports **2.4.3 Focus Order**: focus falls back to the page when Observe, Next or Previous disables itself. The assessment covers the whole page in all three markets, including every optional panel, a wrong and a correct curve, invalid endpoint entry, all twelve observations and a completed investigation with replay. It does not cover the course platform or external hosting.

## Methods and limits

- Read the source (`index.html`, `styles.css`, `js/app.js`, `js/graph.js`, `js/lab.js`, `assets/cob-brand.css`) against the W3C WCAG 2.1 and 2.2 Recommendations. Checked HTML structure, unique IDs, ARIA references, accessible names, roles, states and live regions, scripting a check for duplicate IDs and for `aria-labelledby`, `aria-describedby` and `for` references with no target.
- Used the published page in a Chromium-based browser. Opened every disclosure and reached every state: observations up to the twelve-observation cap, restored baselines, comparisons, predictions, a line drawn through two observations, endpoints typed in range and out of range, a wrong curve, both correct curves, Finish, replay from the first observation to the last, the reflection field and a new world.
- Walked the page with the Tab key from the skip link round to the skip link with every panel open, recording each focus stop and its computed outline. Pressed Enter on Observe, Check curve and Next, and the Down arrow on the Market menu, and recorded where focus landed and what the status region announced.
- Checked reflow at 320 CSS pixels with every panel open, before and after finishing, 200% root text size at desktop width, and the WCAG 1.4.12 text-spacing overrides at 320 pixels, scripting a search for content wider than the viewport and for clipped text.
- Measured contrast with the WCAG relative-luminance formula, from computed colours on the live page and from the stylesheets for states that appear only after an action (hover, invalid, dimmed, completed). Semi-transparent graph marks were blended over their white plot background before measuring.
- No screen reader, speech-input software, forced-colours mode, physical phone or student testing was performed. Axe or a similar automated checker was not run. Pointer dragging of the graph handles was read from the code, not exercised by hand.

## WCAG 2.1 conformance

Related criteria share a row when the evidence applies to all of them. Supports means the assessment found no failure. Not Applicable means the activity has no relevant content or action.

| SC | Criterion | Level | Status | Evidence |
|----|------|-------|--------|-------|
| 1.1.1 | Non-text Content | A | Supports | The seal has alternative text. The graph is an image with a title and a description, rebuilt on every change, that lists each observation's price and quantity, the student's found curves, any draft line and, after finishing, the true curves under the replayed observation. Its marks are hidden from assistive technology, and the same data are in the observation table. Legend swatches are hidden; each has a text label. |
| 1.2.1–1.2.5 | Time-based media | A, AA | Not Applicable | No audio or video. |
| 1.3.1–1.3.3 | Structure, sequence and cues | A | Supports | Landmarks, one `h1`, section `h2`s and an `h3` for the replay; the market conditions and the curve form use fieldsets with legends; the observation table has a caption and column headers, with the price and quantity headers named with their units. Reading order matches the visual order at every width; below 900 pixels the experiment panel moves above the graph, which has no focusable content, so the order still matches. Instructions that mention the graph ("click or tap two spots on the graph") are paired with the non-visual alternatives beside them. |
| 1.3.4 | Orientation | AA | Supports | No orientation lock. |
| 1.3.5 | Input purpose | AA | Not Applicable | No personal information fields. |
| 1.4.1 | Use of Color | A | Supports | Supply is a solid line and demand a dashed one; the student's curves are dotted and the draft line has its own dash pattern, and the legend names each. Highlighted observations are larger as well as maroon. An identified curve is struck through and also reported in text ("Supply found"). Invalid endpoints get a thicker border, `aria-invalid` and a written message. |
| 1.4.2 | Audio Control | A | Not Applicable | No audio. |
| 1.4.3 | Contrast | AA | Does Not Support | Ordinary text passes everywhere; the lowest enabled pair is 5.33 to 1 (masthead college line). But observation labels on the graph ("A", "B", …), 11-pixel bold SVG text, are drawn at 45% opacity whenever they are not part of the current comparison (during play) or the replayed observation (after finishing). Blended over the white plot that is #9f9f9f on #ffffff, **2.65 to 1**. After four or five observations most labels are dimmed. To reproduce: take three observations, then look at the labels of every point except the baseline and the newest. Raising the dimmed opacity to 0.65 (about #767676, 4.5 to 1) would keep the de-emphasis and pass. See measured pairs below. |
| 1.4.4 | Resize Text | AA | Supports | At 200% root text size the content wraps, no controls overlap, and nothing outside the scrolling table overflows. The graph's SVG text scales with browser zoom rather than with root text size. |
| 1.4.5 | Images of Text | AA | Supports | Live text throughout, including the graph's axis and point labels. The seal identifies the institution. |
| 1.4.10 | Reflow | AA | Supports | At 320 CSS pixels the page does not scroll horizontally with every panel open, during play or after finishing. The observation table scrolls inside its own keyboard-focusable, labelled region, which the criterion allows for data tables. The graph scales to fit; at 320 pixels its tick labels render at about 8 pixels, but every value is also in the table and the graph description. |
| 1.4.11 | Non-text Contrast | AA | Does Not Support | The dimmed observation points (the same 45% opacity as their labels) measure **2.65 to 1** against the plot, below 3 to 1. The same opacity change as in 1.4.3 would fix both. Everything else passes: field borders 4.54 to 1, invalid-field border 7.84 to 1, focus outline 11.99 to 1 or more, supply line 7.00, demand line 6.26, the student's found curves 5.09 or more, full-strength points 14.35, draft line and handles 14.17, slider and radio fill 14.17. Gridlines and panel borders are decorative. Disabled controls are exempt. |
| 1.4.12 | Text Spacing | AA | Supports | With line height 1.5, paragraph spacing 2 em, letter spacing 0.12 em and word spacing 0.16 em at 320 pixels, nothing was clipped or overflowed. |
| 1.4.13 | Hover or Focus | AA | Supports | No content appears on hover or focus. |
| 2.1.1–2.1.2 | Keyboard and traps | A | Supports | Every control is a native button, link, slider, radio, number field, menu, text area or disclosure, reachable with Tab and operable from the keyboard. Drawing a line on the graph has two keyboard equivalents: "Through observations" with Draw, and "Enter endpoints numerically". The table region takes focus so it can be scrolled from the keyboard. Focus moves past the last footer link back to the browser and the skip link. No traps. |
| 2.1.4 | Character shortcuts | A | Not Applicable | No single-character shortcuts. |
| 2.2.1–2.2.2 | Timing and motion | A | Not Applicable | No time limits, animation or automatic updates. Reduced-motion preferences also suppress transitions. |
| 2.3.1 | Flashes | A | Supports | No flashing content. |
| 2.4.1–2.4.2 | Bypass and title | A | Supports | A skip link is the first focusable item, becomes visible on focus and moves focus to `main`. The page title names the activity. |
| 2.4.3 | Focus Order | A | Partially Supports | Tab order follows the visual order, and most actions keep focus in place: Observe keeps focus on Observe; table actions keep focus on their rebuilt buttons and disclosures by ID; Draw this pair moves focus to "Applies under observation" or to the Identify a curve summary; a correct second curve or Finish moves focus to the Results heading; New world, Play a new world and changing the market move focus to the first condition slider. **But three buttons disable themselves while focused, and focus falls back to the page body:** Observe when the twelfth observation is recorded, Next on reaching the last observation in the replay, and Previous on reaching the first. To reproduce: finish a world with three or more observations, focus Next and press Enter until the last observation; `document.activeElement` is then `body`. In Chromium the next Tab continues from the right place, so sighted keyboard users are barely affected, but a screen reader announces nothing useful and may restart from the top. Moving focus to Previous (or Next) when its partner disables itself, and to the Identify a curve summary when Observe reaches the cap, would fix it. |
| 2.4.4 | Link Purpose | A | Supports | "Link to this world (new tab)" and the footer links name their destinations. |
| 2.4.5 | Multiple Ways | AA | Not Applicable | A single page. |
| 2.4.6–2.4.7 | Headings, labels and focus | AA | Supports | Descriptive headings and labels. Every focusable element, including headings and `main` when they receive focus from a script, shows a 3-pixel maroon outline. |
| 2.5.1–2.5.2 | Gestures and cancellation | A | Supports | Placing an endpoint on the graph is a single click or tap, completed on release and only if the pointer moved less than 6 pixels. Swiping the plot scrolls the page. Native controls activate on release. |
| 2.5.3 | Label in Name | A | Does Not Support | Each observation row has a disclosure whose visible label is "View" and whose `aria-label` is "Conditions and notes for observation A"; the name does not contain "View", so a speech-input user who says "click View" cannot reach it. The row's "Restore conditions" button is named "Restore observation A’s conditions", which splits the visible phrase; some speech tools will not match "click Restore conditions". To reproduce: inspect the accessible names of the controls in the first row of "Your observations". Names that start with the visible label ("View conditions and notes for observation A", "Restore conditions of observation A") would fix both. Every other control's name contains its visible label; "Replay A" after finishing has no `aria-label`. |
| 2.5.4 | Motion Actuation | A | Not Applicable | No device motion commands. |
| 3.1.1 | Page language | A | Supports | Root language is English. |
| 3.1.2 | Language of parts | AA | Not Applicable | English throughout. |
| 3.2.1 | On Focus | A | Supports | Focus never changes context. |
| 3.2.2 | On Input | A | Does Not Support | Changing the Market menu immediately discards the world, starts a new one in the chosen market, closes World settings and moves focus to the first condition slider. With the keyboard, a single Down arrow on the closed menu does all of this, so a keyboard user cannot move from Wool to New homes without starting an Ice cream world on the way and losing their place; once a world has more than one observation, every arrow press raises a confirmation dialog instead. Nothing on the page warns of this beforehand. To reproduce: open World settings, focus Market, press Down. A separate "Start this market" button, or acting on the menu only when the student confirms, would fix it. The other menus (comparison, baseline, prediction, curve entry) change only the content beside them. |
| 3.2.3–3.2.4 | Consistency | AA | Supports | One page with consistent controls and terms. |
| 3.3.1–3.3.2 | Errors and labels | A | Supports | Every field has a visible label; the endpoint fields add "Endpoint 1" or "2" for screen readers and are described by the unit line and the feedback message. An out-of-range endpoint is marked `aria-invalid` as it is typed, and Check curve then explains the problem in the feedback region and the status region without deducting points. Missing lines, vertical lines and repeated points get their own messages. |
| 3.3.3 | Error Suggestion | AA | Supports | Messages name the remedy: "Keep each endpoint within the graph’s quantity and price ranges", "Choose two observations to draw through", "Observe at least two different quantities before checking". The unit line above the fields gives the units and points to the axes for the range. |
| 3.3.4 | Error Prevention | AA | Not Applicable | No legal, financial or stored-data transactions. Starting a new world or finishing early asks for confirmation. |
| 4.1.1 | Parsing | A | Supports | No duplicate IDs, including the generated condition sliders and table rows; every `aria-labelledby`, `aria-describedby`, `label for` and `output for` target exists. Retained for WCAG 2.1 only. |
| 4.1.2 | Name, Role, Value | A | Supports | Native controls throughout. The condition sliders expose the named level ("Out", "Normal") through `aria-valuetext`. Disclosures use `details` and `summary`. |
| 4.1.3 | Status Messages | AA | Supports | One polite status region announces each observation with its price, quantity and running score, restored conditions, line drawing and endpoint placement, curve results, replay steps, new worlds and the CSV download. The baseline difference, curve feedback and comparison summary are also status regions. |

## Additional WCAG 2.2 criteria

| SC | Criterion | Level | Status | Evidence |
|----|------|-------|--------|-------|
| 2.4.11 | Focus Not Obscured | AA | Supports | No sticky headers or overlays. |
| 2.5.7 | Dragging Movements | AA | Supports | The graph's endpoint handles can be dragged, but every line can also be set by clicking two spots, by choosing two observations and Draw, or by typing endpoints. |
| 2.5.8 | Target Size | AA | Supports | Buttons, summaries, the share link and table actions are at least 44 CSS pixels tall; menus and number fields 36; small buttons and sliders 32. The curve radios are 20 pixels inside 32-pixel labels, more than 24 pixels apart. The graph handles are smaller at narrow widths, but the typed endpoints and the Draw control are equivalent targets. The two footer links are inline in a sentence. |
| 3.2.6 | Consistent Help | A | Not Applicable | No repeated help mechanism. |
| 3.3.7 | Redundant Entry | A | Not Applicable | Nothing is asked for twice; restoring an observation's conditions reuses them. |
| 3.3.8 | Accessible Authentication | AA | Not Applicable | No authentication. |

## ADA Title II

The U.S. Department of Justice's April 2024 Title II rule adopts WCAG 2.1 Level AA as the technical standard for state and local government web content. This activity meets every criterion of that standard tested except 1.4.3 Contrast (Minimum), 1.4.11 Non-text Contrast, 2.5.3 Label in Name and 3.2.2 On Input, and partially meets 2.4.3 Focus Order, as described above.

## Other observations

These are not failures but were noticed during the audit.

- The "Optional tools" wrapper is a `div` with an `aria-label` and no role; browsers ignore the name. A `section` or `role="group"` would expose it.
- When the twelfth observation is recorded, the announcement gives the point and score but not that observing is now closed; the note under the button says so visually.
- A correct curve leaves the last-typed endpoint value in its field while the other three fields clear, because the focused field is not refreshed.

## Measured contrast

Ratios use WCAG relative luminance. The minimum is 4.5 to 1 for ordinary text, 3 to 1 for large text and for the non-text indicators at the end of the table.

| Element | Foreground | Background | Ratio | Result |
|---------|-----------|-----------|-------|--------|
| Page text and footer | #2a2a2a | #f7f5f6 | 13.22 | Pass |
| Panel, disclosure and table text | #2a2a2a | #ffffff | 14.35 | Pass |
| Highlighted replay row | #2a2a2a | #f5e9ee | 12.15 | Pass |
| Role reveal and comparison explanation | #2a2a2a | #f5eef0 | 12.56 | Pass |
| Muted text, panels and table headers | #595959 | #ffffff | 7.00 | Pass |
| Muted text, page | #595959 | #f7f5f6 | 6.45 | Pass |
| Headings accent, score, condition values, links | #5c0025 | #ffffff | 14.17 | Pass |
| Links and summary markers, page | #5c0025 | #f7f5f6 | 13.06 | Pass |
| Quiet button text, hover | #5c0025 | #f5e9ee | 11.99 | Pass |
| Primary button | #ffffff | #5c0025 | 14.17 | Pass |
| Primary button, hover | #ffffff | #7a0a35 | 10.92 | Pass |
| Found curve and completed choice | #1d6b35 | #ffffff | 6.55 | Pass |
| Disabled button text (exempt) | #595959 | #eeeeee | 6.04 | Pass |
| Masthead university | #2a2a2a | #ffffff | 14.35 | Pass |
| Masthead college | #6b6b6b | #ffffff | 5.33 | Pass |
| Graph tick labels | #595959 | #ffffff | 7.00 | Pass |
| Graph observation labels | #2a2a2a | #ffffff | 14.35 | Pass |
| Graph observation labels, dimmed (45% opacity) | #9f9f9f | #ffffff | 2.65 | **Fail** |
| Graph handle numbers | #ffffff | #5c0025 | 14.17 | Pass |
| Field and text-area borders | #767676 | #ffffff | 4.54 | Pass |
| Invalid-field border | #a3122a | #ffffff | 7.84 | Pass |
| Focus outline, page | #5c0025 | #f7f5f6 | 13.06 | Pass |
| Focus outline, highlighted row | #5c0025 | #f5e9ee | 11.99 | Pass |
| Supply line | #1a5a9e | #ffffff | 7.00 | Pass |
| Demand line | #9a4a00 | #ffffff | 6.26 | Pass |
| Student supply curve after finishing (90% opacity) | #316ba8 | #ffffff | 5.53 | Pass |
| Student demand curve after finishing (90% opacity) | #a45c19 | #ffffff | 5.09 | Pass |
| Observation points | #2a2a2a | #ffffff | 14.35 | Pass |
| Observation points, dimmed (45% opacity) | #9f9f9f | #ffffff | 2.65 | **Fail** |
| Draft line and handles | #5c0025 | #ffffff | 14.17 | Pass |
| Slider and radio fill | #5c0025 | #ffffff | 14.17 | Pass |
| Footer rule | #6b6b6b | #f7f5f6 | 4.91 | Pass |
