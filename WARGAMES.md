# Adding a wargame to zacharykarazsia.com (standing rules)

Every new wargame follows these rules. Never put access codes, session codes, the master code, ADMIN_TOKEN or any other secret in this repo; codes live only as Cloudflare Runtime secrets.

1. **Library list.** Add the wargame to the `WARGAMES` list in `worker-src/_lib.js` (`{ id, title }`).
2. **Dropdown link = login first, page locked.** In the "Wargames & Simulations" dropdown of `index.html` add
   `<a class="wg" href="#play-wargames" data-wg="THE-ID">Title</a>`.
   - The link opens the *Play the Wargames* sign-in page, never the wargame itself.
   - Any page whose id has such a `data-wg` link is locked automatically: `route()` in `script.js` sends signed-out visitors to `#play-wargames` (and the College Readiness pop-up and game only start once signed in). Nothing else needs to be done to lock it.
   - Page-open tracking (`/api/visit`) uses the same `data-wg` attribute.
   - Do not link a wargame page directly with `href="#THE-ID"` from the dropdown.
3. **Cloudflare variables** (Secret, Production, Runtime): `SESSION_CODE_<ID_UPPER_UNDERSCORED>_STUDENTS` and `SESSION_CODE_<ID_UPPER_UNDERSCORED>_PUBLIC`. The master code and the parents'/colleagues' codes must open it too.
4. **Keyword bubbles** on its library card and page, like the other wargames.
5. **Pages inside the wargame** that need input: any unanswered required question is highlighted red with the `.miss` class (`flagBad` + `setErr`), as in `play/college-readiness/game.js`.
6. **Preview.** Update the preview artifact too, and verify the live site after the build.

7. **Lock its briefing video and PDFs.** Name the files in `assets/` with the wargame's prefix (for example `Taiwan_Invasion_...pdf`, `MARO_Briefing.mp4`), add the prefix to `GATED_ASSET` in `worker-src/index.js` and a matching `"/assets/<Prefix>_*"` entry to `run_worker_first` in `wrangler.jsonc`. Those files then download or play only for a signed-in student (signed-out requests get a 401, or a redirect to the sign-in page when opened as a page).
