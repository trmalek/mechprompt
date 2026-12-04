# MechPrompt Generator

Think Better. Prompt Smarter. Design Better.

A free web app that helps mechanical engineers write structured AI prompts, in English and French.
It runs entirely in the browser: no server, account, database or AI API.

First workflow: **Plastic & Materials > Plastic Part Design Optimization**.

## Commands

Node.js 22.18 or later.

| Purpose | Command |
| --- | --- |
| Install | `npm ci` |
| Develop | `npm run dev` |
| Test | `npm test` |
| **Build** | `npm run build` (output in `dist/`) |
| Check the build | `npm run preview` |

## Deploy to GitHub Pages from an Android phone

GitHub builds the site for you with `.github/workflows/deploy.yml`. You never build on the phone.

### 1. Create the repository

1. In Chrome, sign in to github.com and open **github.com/new**.
2. Choose a name, for example `mechprompt`. Select **Public** (free accounts need a public repository for Pages).
3. Tick **Add a README file**, then create the repository.

### 2. Turn on Pages

Do this before adding the code. In the repository: **Settings > Pages > Build and deployment > Source > GitHub Actions**.

### 3. Add the code

The GitHub upload page on Android cannot upload folders, so upload one zip and unpack it in a Codespace (free monthly quota).

1. Get the project as `mechprompt.zip`, without `node_modules` and `dist`. On the machine that holds the project:
   `zip -r mechprompt.zip . -x "node_modules/*" "dist/*" ".git/*"`
2. In the repository: **Add file > Upload files**, choose the zip, then **Commit changes**.
3. **Code > Codespaces > Create codespace on main**. If the button is hidden, turn on **Desktop site** in the Chrome menu.
4. In the Codespace terminal, run:

   ```sh
   unzip -o mechprompt.zip && git rm -q --cached mechprompt.zip && rm mechprompt.zip
   git add -A && git commit -m "Add MechPrompt Generator" && git push
   ```

5. Stop the Codespace at **github.com/codespaces** to save your quota.

### 4. Open the site

Open the **Actions** tab and wait for the green check. The address is `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.
In Chrome, use **Add to Home screen** for quick access.

If the deployment failed because Pages was not turned on, do step 2, then **Actions > Deploy to GitHub Pages > Run workflow**.

### Later changes

Open a file on github.com, tap the pencil, edit and commit to `main`. The site updates by itself. If a test or the build fails, the old version stays online.

## Vite base path

`vite.config.ts` uses `base: './'`. Asset addresses are relative, so the site works under any repository name with nothing to edit. This is safe because screens use the URL hash (`#form`, `#prompt`).

## Source code

| Path | Content |
| --- | --- |
| `src/data/` | Category, task, questions and suggested answers in both languages |
| `src/lib/missingData.ts` | Detection of missing engineering data |
| `src/lib/generatePrompt.ts` | Prompt wording and structure |
| `src/i18n/strings.ts` | Interface text |
| `src/components/` | Screens |

Missing-data detection uses text patterns. It can miss unusual wording, so the prompt tells the AI to use any value already stated. It never fills in a value.

Answers are kept in the browser tab's session storage, so switching to another app does not lose them. Closing the tab clears them.

Font: Barlow, SIL Open Font License (`src/assets/Barlow-LICENSE.txt`).
