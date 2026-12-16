# Asim Ayaz · Portfolio

A personal portfolio for Linux, infrastructure and developer tooling. [Production address](https://portfolio-linux3.vercel.app/) · [MathVerse](https://mathverse-linux3.vercel.app/)

The site is plain HTML, CSS and JavaScript. The fonts, portrait, artwork and public résumé are included. No application build, package installation, account, database, tracking code or API key is needed.

## Preview on Windows

Extract the entire archive. Open `index.html` in a modern browser. Keep the folders intact. The portable HTML edition embeds the same files and downloads the résumé when you use its résumé button. On the website that button opens the PDF in a new tab. External projects require internet access, and browsers can restrict copying to the clipboard from a local file.

For an HTTP preview with Python installed, run this in the extracted folder and visit [localhost:8000](http://localhost:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## Update the existing GitHub and Vercel project

1. Open the local clone already linked to Vercel. Run `git status`. Commit or set aside unrelated work first. Keep the existing hidden `.git` directory.
2. Copy the **contents** of the extracted folder into the existing project root. Replace the old homepage and bring over the complete `assets` folder. Keep `index.html` beside `site.js`, `styles.css` and `vercel.json`. Merge existing ignore rules or Vercel settings if you have customized them.
3. Review any old files in your repository. The old `profile.jpg`, `portfolio.webp` and `Asim_Ayaz_Resume.pdf` are unused. The new résumé is `assets/Asim-Ayaz-Resume.pdf`. Check that you are comfortable sharing everything staged, especially any older PDF. A previously committed file can remain in Git history even after a later deletion.
4. Open the homepage locally. If Node.js is available, run `node --test` from the repository root.
5. From the existing clone, run the following commands. Review the staged file list before committing.

```sh
git add index.html styles.css site.js assets tools tests README.md LICENSE vercel.json .gitignore .gitattributes .vercelignore
git diff --cached --stat
git commit -m "Redesign portfolio and add project walkthroughs"
git push
```

Use the production branch configured for your Vercel project. If your workflow uses pull requests, merge the reviewed branch into that branch. The included static configuration uses the repository root, framework **Other**, output directory `.` and no build command. If the old project has a custom build command in the dashboard, clear it for this version. Your existing Vercel project can keep the same domain.

After deploying, check the production domain in a signed-out window. Test the PDF, project links, mobile menu, terminal and copy-email control. A Vercel sign-in page can indicate that you opened a protected deployment URL. Check the [deployment protection settings](https://vercel.com/docs/deployment-protection) for the production domain.

## Edit the site

| File | What to change |
| --- | --- |
| `index.html` | Bio, availability, skills, contact links, metadata and seven project entries |
| `styles.css` | Layout, color variables, typography, portrait treatment and responsive breakpoints |
| `site.js` | Navigation, project dialogs, terminal shortcuts, local time and clipboard behavior |
| `assets/work/` | Seven original SVG illustrations for the projects. These are illustrative previews. |
| `assets/mark.svg` | AA monogram and favicon |
| `assets/asim.png` | Supplied photo, stored with the extension corresponding to its actual PNG format |
| `assets/Asim-Ayaz-Resume.pdf` | One-page public résumé, with professional email and no personal phone number |
| `tools/resume.py` | Optional editable résumé source. Run with Python and ReportLab to regenerate the PDF. |
| `tools/surface.mjs` | Rebuild the MathVerse mesh graphic with Node.js |
| `tools/preview.mjs` | Rebuild the single-file preview with Node.js |
| `tests/site.test.mjs` | Built-in Node tests for site structure, assets, links and preview packaging |

The cutout is an SVG mask in the homepage, shaped for this portrait. If you change the photo, adjust the silhouette and mask. Keep the Open Graph URL and domain in sync if you switch domains. Edit the short bio and contact output in `site.js` alongside the site text.

To add another project, duplicate a project article in `#more`. Give it a unique ID, a new illustration, title, accessible button name, description and links. Update the automated counts. The terminal gets project titles from the page. The first three cards are always visible. A direct URL ending in `#project-math` opens the MathVerse details.

## Terminal

Press the backtick key or use **Terminal**. Try `help`, `whoami`, `projects`, `open 3`, `cat skills.txt`, `open contact` or `sudo hire-me`. Press Escape to close. The up and down keys browse the current page's command history. Commands navigate the portfolio locally. The simulator has no shell access.

## Optional rebuilds

Use a recent Node.js release for tests and the HTML exporter. The browser site works without Node. The Python helper is needed only when rebuilding the résumé from its text source.

```sh
node tools/surface.mjs
python -m pip install reportlab
python tools/resume.py
node --test
node tools/preview.mjs
```

## Credits

The project retains Asim Ayaz’s supplied [MIT license](LICENSE). The portrait, personal details and résumé identify Asim Ayaz. If you adapt this portfolio, replace them with your own materials. DM Sans and DM Mono are bundled under their respective SIL Open Font Licenses in `assets/fonts`. Project names and product marks belong to their respective owners.

