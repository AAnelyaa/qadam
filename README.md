# QADAM — Discover Kazakhstan

A five-page responsive student website about thoughtful travel in Kazakhstan.
The Midterm 1 design is continued in Midterm 2 with vanilla JavaScript. No framework, UI library, copied plugin, payment system or backend is used.

## Run

Unzip the complete archive, then open `qadam/index.html`. Keep the folder structure intact. For reliable browser storage across pages, use VS Code Live Server or an HTTP server, and use the same origin on every page. Direct `file:` storage behaviour depends on the browser. No build or package installation is required. A local Python option is `python -m http.server 8000` from the qadam folder, then open `http://localhost:8000`.

## Pages — one per team member

| Member placeholder | Page | Purpose |
| --- | --- | --- |
| Member 1 | index.html | Home and landscape slider |
| Member 2 | destinations.html | Destination catalogue and comparison |
| Member 3 | experiences.html | Sample day and packing tools |
| Member 4 | journal.html | Field notes and FAQ |
| Member 5 | about.html | Demo trip form and team |

Page responsibility from Midterm 1 and feature ownership in Midterm 2 are separate: shared features necessarily work across pages. Replace `Team member 1–5` with your actual names. No actual names or student-authored commit history have been invented.

## Midterm 2 features

Exactly two JavaScript features are assigned to each member: four required features plus six distinct extras.

| Owner | Feature | Page | Source |
| --- | --- | --- | --- |
| Member 1 | R1: mobile burger, closes on a link and Escape | All pages | js/common.js |
| Member 1 | E1: destination modal, × / backdrop / Escape, restored focus | Destinations | js/destinations.js |
| Member 2 | R2: light/dark body class, remembered with localStorage | All pages | js/common.js |
| Member 2 | E2: looping slider, previous/next and arrow keys | Home | js/home.js |
| Member 3 | R3: 8 object records → DOM cards, live search, category filter, empty state | Destinations | js/data.js, js/destinations.js |
| Member 3 | E3: sort current results by name, A–Z and Z–A | Destinations | js/destinations.js |
| Member 4 | R4: validated form, inline errors, no reload, success and reset | Our team | js/about.js |
| Member 4 | E4: favourites on every card, saved filter, header count, localStorage | Destinations; counter everywhere | js/common.js, js/destinations.js |
| Member 5 | E5: FAQ accordion; opening an answer closes the previous one | Field notes | js/journal.js |
| Member 5 | E6: live 0/300 message count, warning at 270, reset after success | Our team | js/about.js |

Slider keyboard: focus a slideshow control with Tab, then press Left/Right. The slideshow deliberately does not auto-advance. Native dialog handles Escape and focus trapping. Search, category, favourites-only and sort combine; clearing a query does not discard other filters. The data array itself is never reordered.

The city/mountain packing tabs, team disclosures and hover animation are retained CSS/native HTML interactions; they are not counted as extra JavaScript features.

## Form rules

Name is trimmed and must be nonempty. Email must match the basic `name@mail.kz` shape. Date must be a real date from local today onwards. Group size must be an integer between 1 and 10. Optional message accepts up to 300 characters. Every error appears next to its field and uses aria-invalid; the first invalid field receives focus. Invalid submissions retain the form. A valid submission shows a text-only acknowledgement and resets fields and counter. Nothing is sent, booked or stored from this form.

## Midterm 1 base

- Exactly five linked HTML pages, common header/footer, one stylesheet.
- Current page has an active style and aria-current.
- Semantic header/nav/main/section/article/footer; keyboard focus and skip link.
- Two sections on every page. Only the home page has a large hero with CTA.
- Ten different section structures: fullscreen layered hero; horizontal journey steps; toolbar + generated card catalogue; comparison table; side introduction + vertical time list; packing band with nested controls; newspaper article; side heading + FAQ; side introduction + multi-row form; full-width expandable team roster.
- Mobile <768px, tablet 768–1023px, desktop >=1024px; footer becomes a single column on mobile. Table scrolls within its own wrapper.
- Dark and light palettes; reduced motion support; original local SVG illustrations.

## Code rules

Scripts are separate files in js/, loaded in head with defer. Only common.js runs on every page; page scripts load where needed. No inline event handlers, var, loose equality, innerHTML or third-party JavaScript libraries. DOM cards use createElement and textContent. Styles stay in CSS; classes control state. A short owner/feature comment appears above every feature. Storage reads/writes catch failures, so a blocked localStorage does not stop the page; persistence cannot work when the browser forbids storage.

Bonus fetch/JSON loading was not added: the required data.js array is used, with no unnecessary fetch setup or server dependency.

## Repository and GitHub Pages — team action still required

The supplied PDFs require the SAME Midterm 1 GitHub repository. No repository URL, existing Git history, GitHub Pages URL or teacher feedback was supplied, so no repository has been created, no deployment claimed and no student commits fabricated. Copy these files into that existing repository; replace the old root files, add js/ and keep assets/. Every member must review and understand their two features and make at least three genuine commits containing their own JavaScript work. Do not submit invented authors or split someone else's changes to imitate participation.

Suggested real work stages per member: implement their feature, check/fix edge cases, and finish accessibility/integration. Describe the actual changes in each commit. Update the existing GitHub Pages deployment and add its real URL here before submission.

## Verification performed

Node syntax checks pass for all six .js files. A temporary simulated-DOM regression harness verified menu toggle/link/Escape, theme save, eight generated cards, no results, category filtering, descending sort, modal open/backdrop close/focus restoration, favourite save/remove/filter, slider loops and keyboard changes, one-open FAQ, invalid/valid form behaviour, whitespace/email/past date/group-size checks, no reload, reset, text-only visitor output, character warning/reset and blocked-storage fallback.

This is logic testing, not a browser rendering or native dialog/focus test. The browser automation tool is unavailable in this turn, so the final Midterm 2 version has NOT been visually verified at 375px/1280px or with browser Console. The prior design was browser-checked before JavaScript was added. Complete the manual checks below before defence.

## Manual acceptance checklist

1. Open all five pages at 375px, 768px and 1280px with Console open. Check for horizontal page overflow and red errors.
2. On mobile, open/close burger, use a link, reopen and press Escape. Check every page.
3. Change theme, reload, navigate to another page. Repeat with the other theme.
4. Count 8 initial cards. Search `lake`, combine with Water, then type a nonsense query: empty-state message. Restore All and clear the search. Sort both directions.
5. Open a destination; close with ×, outside click and Escape separately. Tab should stay inside the open dialog; focus should return to its opener.
6. Save two cards. Reload and navigate between pages: count persists. Enable Saved only; remove a card; unsave the last one: empty state and zero count.
7. Use previous at slide 1 and next at slide 3: wrapping. Focus a control and use arrow keys. Check the landscape labels too.
8. Open two FAQ answers successively: only the newest stays open.
9. Submit empty form; try spaces-only name, malformed email, past date and 0, 11 or 2.5 travellers. Error messages must appear beside the fields. The page must not reload and data must not clear.
10. Type 270+ characters: warning. Submit valid fields with today's date and 1–10 travellers: success, fields cleared, counter 0/300. Check that no network submission happens.
11. Block localStorage: page interactions should still work, while persistence is unavailable. Restore permissions and recheck.

See DEFENSE_KZ.md for a short explanation of the code and questions to practise.

## Focused visual update — Experiences, Field notes and Our team

Only these three pages load details.css. The other two pages and all six JavaScript files are unchanged. Experiences now pairs a perforated illustrated day pass with four thumbnail itinerary rows; the packing panel has an original backpack illustration and a CSS-only all-checked message. Field notes uses a taped-photo notebook composition, a three-part reminder strip and numbered FAQ. Our team shows original decorative avatar illustrations, expanded feature assignments and a ticket-style form. The people section now precedes the form. These refine existing sections; they do not add pages, hero sections or JavaScript feature assignments. Each page still has two sections, and every member still owns exactly two JS features.

Avatar illustrations are decorative placeholders, not photographs or portraits of the real team. Replace the visible member names with your real names before submission. New artwork is local SVG. Both themes, 375px/tablet/desktop CSS and reduced-motion styles are provided. The complete prior JS logic harness passes after these markup edits, and nested HTML, local assets, labels, IDs, section count and identical shared headers/footers were checked. Final visual browser verification remains unavailable in this session.

## Real destination photography

The eight destination cards now load genuine, locally stored destination photos from assets/photos/ instead of landscape illustrations. Modal windows use the same corresponding photos. Author/source/licence links appear with each photo; full attribution is in PHOTO_CREDITS.md. Photography is from Wikimedia Commons and is not AI-generated. The files themselves work offline; external credit links need a connection. This changes presentation only: five pages, two sections per page and the ten JavaScript features remain the same.
