# Asim Ayaz · Portfolio 7.1

A responsive DevOps portfolio with ten project case studies, seven engineering notes, a read-only status dashboard, project filters and an interactive terminal. The design keeps the original DM fonts, portrait, orange orbit, AA mark and dark theme.

**Start here.** Extract the ZIP. The folder containing `package.json` and `vercel.json` is the project root. Deploy this whole project, including `api/`, `src/` and `tools/`. The generated `dist/` folder alone cannot run the dashboard API. The site uses root-relative paths, so preview it over HTTP.

## Run on Windows, Fedora or macOS

Use Node.js 22 or 24 with npm. No third-party npm dependency or account is needed for a normal build.

```sh
npm ci
npm test
npm start
```

Open [localhost:4173](http://127.0.0.1:4173/). Stop the server with Ctrl+C. Rebuild after editing with `npm run build`. The server reads the refreshed files. Restart after editing the API.

## Upgrade your existing Vercel site

1. Work in the GitHub repository already linked to your Vercel project. Save any uncommitted work before merging files. A branch such as `portfolio-v7-1` lets you review the preview first.
2. Copy the **contents** of the extracted folder into the repository root. Keep its existing .git directory. Include hidden files, especially .github/workflows. Merge any unrelated local settings you want to keep. The old root homepage, styles and scripts are superseded by src/. Only dist/ is served as static content.
3. Review the changed files. Remove obsolete personal documents from the repository if appropriate. Git history can still contain previous files. Stage only the portfolio files you intend to publish.
4. In Vercel, keep the existing project and production domain. Select **Other** as the framework, use the folder with package.json as the root, and use **Node.js 22 or 24**. Remove conflicting dashboard overrides. The included vercel.json builds with **npm run build** and publishes **dist**. No environment variable is required for the base site.
5. Commit and push your branch. Check the preview on a phone and laptop, then merge into your configured production branch when ready. A preview URL can require access even when the production domain is public.

Example commands for a branch in the existing clone, starting before copying files:

```sh
git status
git switch -c portfolio-v7-1
```

After copying and reviewing the files:

```sh
npm test
git add src tools api tests .github/workflows .gitignore .gitattributes .vercelignore .dockerignore
git add package.json package-lock.json vercel.json Dockerfile README.md LICENSE lighthouserc.json originals
git diff --cached --stat
git commit -m "Feature Web Linux, MathVerse and PhishGuard and remove the tutorial section"
git push -u origin portfolio-v7-1
```

If you use GitHub Desktop, the same branch and commit process works through its interface. Original artwork under originals/ is provided for regeneration. Review the original portrait before committing it to a public repository. Deployments only need the optimized assets under src/assets.

## Verify the deployment

- Visit the production domain while signed out. Check /, /projects/quotevault/, /notes/kubernetes/, /api/status, /robots.txt and /sitemap.xml. Try a missing URL to verify the 404 page.
- Open the PDF and test its project links after production goes live. The PDF links use the production address, including in local previews.
- Open the terminal and try `help`, `projects`, `open 2`, `git log`, `status`, `resume` and `theme`. Docker and Kubernetes commands are labeled simulations. The terminal never executes a system shell.
- There is no video tutorials section on the homepage. The Ollama note still includes its related video and the contact area keeps the YouTube channel link. The X profile is retained from the previous site. Automated checks can receive 403 there.
- Check the public homepage headers with `curl.exe -I https://portfolio-linux3.vercel.app/` on Windows or `curl -I https://portfolio-linux3.vercel.app/` on Linux. The earlier address returned X-Robots-Tag noindex. A sitemap cannot override that header. Verify that the intended public domain is assigned to production. Vercel may apply noindex to generated URLs. Keep previews unindexed. If you choose a new domain, set SITE_URL and regenerate the PDF. See [Vercel response headers](https://vercel.com/docs/headers/response-headers) and [Google indexing guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing).

## Dashboard and optional services

The serverless function in api/status.js contacts three fixed public homepages using HEAD, plus the public DevOps-Projects repository for recent commits and its most recent Actions run. It accepts no user-provided target. It displays observations from the server location and the current portfolio build environment, build time and revision. An HTTP response does not test the entire application. A failed workflow is shown as a failure. A missing response is not evidence of downtime.

The response uses a five-minute shared cache with stale refresh and a short in-process cache. Clicking Refresh may return a cached reading. GitHub rate limits or network failures can leave individual sections unavailable. The rest of the site stays usable.

| Optional setting | Where | Effect |
| --- | --- | --- |
| SITE_URL | Vercel environment | HTTPS origin for canonical URLs, sitemap and preview metadata. Defaults to https://portfolio-linux3.vercel.app |
| WEB_ANALYTICS=1 | Vercel production environment | After enabling [Web Analytics](https://vercel.com/docs/analytics/quickstart) in Vercel, redeploy to include the first-party analytics script. Disabled by default. |
| ENABLE_MONITOR=true | GitHub repository variable under Settings → Secrets and variables → Actions → Variables | Enables the scheduled sampling workflow on the default branch. |
| MONITOR_REPO | Vercel environment | Optional public owner/repository name holding the measurement branch. Defaults to Vercel's Git repository owner and slug when available. |

For historical measurements, use a **public portfolio repository** with Actions enabled. The optional workflow needs contents write access. It creates a separate portfolio-metrics branch containing only metrics.json. Use Actions → Sample public sites → Run workflow on the default branch to collect the first sample. It runs every six hours and retains 30 days of data. The percentage is successful HTTP samples divided by scheduled observations actually recorded, including failed probes. Missed workflow runs are absent. The Docker value is the measured local image size and commit of the portfolio container in the workflow, independent of the Vercel runtime. No registry credentials are used. Leave the monitor disabled if you prefer to avoid scheduled jobs or branch writes. If your deployment provider builds every branch, exclude portfolio-metrics from preview builds.

## Project evidence and content

- Web Linux, MathVerse and PhishGuard appear first. Expand the list to see all ten projects. QuoteVault, K8s Cafe and MyShell appear last. The order in src/projects.mjs also controls terminal numbering and case study navigation. The Cloud filter groups container and orchestration projects relevant to cloud learning. It makes no claim of a production AWS deployment.
- Case studies link to the available public repositories, code files, manifests and live sites. PhishGuard’s deployment redirected signed-out visitors to Vercel login during verification. The card links to its public repository as well. To update the demo address, edit the PhishGuard links in src/projects.mjs and rebuild. The previous inaccessible laboratory repository and unavailable DevOps Dojo demo are excluded. Client work links only to the public site.
- The updated one-page PDF uses the original education, experience and certification information. Dates, duties and results for internships were included only where supplied. Review the wording before applying. The project covers are illustrations. The embedded Ollama video belongs to ClickLytics.
- Optional QuoteVault results appear only when you supply measurements. With your own QuoteVault container already running locally, run `node tools/measure-quotevault.mjs` to record image size and a memory sample. To add measured tests passed, pipeline duration and time to readiness, append those three numbers in order, with times in seconds. Review src/quotevault-results.json and rebuild. Delete that file to remove the snapshot. The helper only reads Docker metadata and statistics.
- Update src/projects.mjs for cards and case studies, src/notes.mjs for articles and videos, src/*.html for page sections, src/styles.css for design and src/site.js for interactions. Update the terminal bio when changing your details. Edit tools/build.mjs for page templates, metadata and navigation between articles. Update test counts if you change the collection size.
- The files under dist/ are generated. Changes there are overwritten on the next build.

## Verification and optional rebuilds

- `npm test` runs the build and checks local links, page counts, fragments, metadata, the PDF, static fallbacks and mocked status responses. `npm run links` checks public links after building. HTTP 404 and 410 fail the job. Rate limits and ambiguous responses are warnings.
- The checks workflow runs on pushes, pull requests and a weekly schedule. Lighthouse CI tests the homepage and QuoteVault page. Reports are stored as GitHub Actions artifacts. For local use with Chrome installed, run `npx --yes @lhci/cli@0.15.1 autorun` after the build with port 4173 free.
- Optional browser tests require Python Playwright and Chromium. Install with `python -m pip install playwright` and `python -m playwright install chromium`. Start the site, then run `python tests/browser.py` in another terminal. Set CHROME to an existing Chromium executable if needed. Set AXE to a local axe.min.js for accessibility checks. The UI test stubs external responses and video playback.
- To edit the résumé, install ReportLab with `python -m pip install reportlab`. Edit tools/resume.py and run `python tools/resume.py`, then rebuild. If changing domains, set the same SITE_URL in your local shell and on Vercel. PowerShell example: `$env:SITE_URL="https://your-domain.example"`.
- Optimized images and the social preview are included. To regenerate them, install Python Playwright, Chromium and ImageMagick. Run the preview server on port 4173, then `python tools/media.py` in another terminal. Set MAGICK to magick for ImageMagick 7. Rebuild afterwards.
- Optional local container preview: `docker build -t asim-portfolio .` followed by `docker run --rm -p 127.0.0.1:4173:4173 asim-portfolio`.

## Credits

Original site code and new portfolio source retain Asim Ayaz's MIT license. The bundled DM Sans and DM Mono fonts have their own OFL files. Personal details, portrait, résumé, ClickLytics thumbnails and third-party marks belong to their respective owners. Replace personal materials before reusing the design.
