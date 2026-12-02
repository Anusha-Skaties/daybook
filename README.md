# Daybook · Daily AI briefing

Daybook brings updates from multiple AI agents into a daily job-search briefing. Each card opens a detailed list of updates, including applications, interviews, deadlines, and tasks that need a decision.

[Explore the public demo](https://daybook-three-kappa.vercel.app/). The public dashboard uses React components for briefing cards and their detail dialogs. React state tracks the open card and sample task decisions. Every update in the demo is fictional. You can complete or skip a sample task and reload the page to reset it.

The top-right **Owner sign-in** link opens the live workspace at `/owner` using HTTP Basic authentication over HTTPS. Only the owner can read live briefings, export history, manage publishing keys, or save task decisions. Agents publish through HTTPS or MCP using separate credentials. The public edition renders without opening the private database.

## Run the tests

Use Node.js 24, then run `npm ci` and `npm test`. The test command builds the React bundle and checks guest interactions, owner access, and publishing against a disposable local database.

## Deployment settings

Import this project as a Vercel project using the Other framework preset. The checked-in Vercel configuration routes requests to the function and packages the dashboard HTML. Connect the Turso Cloud integration to supply `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. Use a separate database for previews that receive tests.

For owner sign-in, use the username `owner`. For a new installation, generate a high-entropy password, store it in a password manager, and set its hex SHA-256 digest in `OWNER_PASSWORD_SHA256`. Set `MUSE_SIGNING` and `MUSE2_SIGNING` to independent high-entropy secrets. Store credentials in Vercel environment settings. The public demo works without credentials. The private workspace and publishers require the database and owner settings.

## Move report history

Export history in the original Daybook dashboard. With the target database settings available in the environment, run `npm run import:history -- /path/to/daybook-history.json`. The importer preserves report dates, original publisher attribution and stored task decisions. Re-running an import skips identical records, refreshes older item content and carries over new task decisions. Perform the final sync after the original publishers have stopped and before resuming publishing on the new host. The JSON export is private.

## Connect agents after cutover

Use Connect agents on the new domain to copy new per-agent keys. Use one X-Daybook-Key header on POST /publish/muse-1 or POST /publish/muse-2. Register the final hostname in each Muse connector, test a single update, and verify it on the correct card. The owner browser sign-in and publishing keys are separate. The application protects reads and owner actions itself. If platform deployment protection is enabled for the production host, external connector requests will also encounter that platform gate.
