# ContentFlow in MyMe

Open **Writing room → ContentFlow articles → New article project** in MyMe. Choose the destination, write the brief and select a project dossier. You can add source links, audience notes and writing samples in the form, then attach spreadsheets or documents in the conversation. Subsequent projects for the same website start with its most recent audience and voice settings.

Use **Send** in the conversation to generate the article. Each completed `article.json` is a revision. Choose the revision you want, then select **Send draft** for Makina Elektrike, KROSKOT or KejsanCoku.com. **Open dashboard draft** takes you to the site editor. Sign in to the destination to review, edit and publish. If the connection is unavailable, **Download import JSON** gives you the same package for the site's dashboard import.

## Which guidelines the writer sees

MyMe loads the selected site’s guides on every writing turn, including revisions. The article brief, supplied writing samples and site rules go into the same writer request. MyMe asks the writer to check the finished article against the guide and report outstanding editorial questions in the chat. The revision selector shows the guide names for newly written revisions. The saved message records a SHA-256 fingerprint of the exact template and companion brief used.

| Destination | Source used in MyMe | What to review |
| --- | --- | --- |
| KejsanCoku.com | The current site’s `blog-article-template.json` and companion `blog-article-template.txt`. The JSON matches the owner’s saved `blog-article-template (1).json`. | Concrete opening problem, practical author voice, supported firsthand claims, contextual sources and purposeful rich blocks. A requested Albanian edition needs the full nested content. |
| KROSKOT | The site’s v1.1 authoring kit, with embedded brand voice, localization, SEO, visual and schema rules. The older downloaded v1.0 kit is a historical reference. | Answer first, give a concrete next action, use an appropriate locale and heading hierarchy, and provide accessible summaries for charts and infographics. |
| Makina Elektrike | The owner’s `rich_blog_template.json`, checked against the dashboard’s JSON export, plus rules from `docs/platform-education-content-briefs.md` and `docs/blog-seo-editorial-operations.md`. | Lead with a practical answer in Albanian, explain unfamiliar terms, label sources and apply the series-specific linking rules to the relevant series. Use native CTA links and plain-text source notes. English and Italian drafts follow the approved Albanian text. |

Delivery runs structural checks on the selected artifact. Examples include table column counts, rich-block IDs and metric sources for the two rich-post editors, and heading levels and visual summaries for KROSKOT. The site also applies its own input validation. The fingerprint identifies the writing instructions. An editor still assesses the voice, the evidence behind each claim, and the wording in each language.

## Implementation

- `editorial.mjs` prepares project context, loads the destination template, validates delivery inputs and records the CMS receipt through the MyMe host.
- `writing-room.js` adds the article form, project list and revision controls to MyMe’s existing browser UI.
- `templates/` contains copies of the sites’ public authoring files. Refresh them with their destination’s import validators when the sites change their formats.
- `host.patch` contains the changes to the MyMe server, UI entry point and base stylesheet. On the original MyMe checkout, run `git apply --check` with the patch path before applying it. Copy `editorial.mjs` and `templates/` into MyMe’s `lib/contentflow/` and copy `writing-room.js` to `public/contentflow.js`. The pilot is already installed on the original PC.

MyMe stores the project fields, revisions and receipt with its local conversation and artifact files. Each website has a separate Windows account-encrypted credential in the MyMe state directory, named for the site, such as `makinaelektrike-draft.dpapi`. A configured runtime can supply `MYME_KEJSAN_DRAFT_TOKEN`, `MYME_KROSKOT_DRAFT_TOKEN` or `MYME_MAKINAELEKTRIKE_DRAFT_TOKEN` for the corresponding site. Restart MyMe after rotating a credential.

The website receiver lives at `app/api/integrations/myme/drafts/route.ts` in the KejsanCoku.com repository. It checks the submitted credential against the single named one-way verifier in the site’s private database Vault. The CMS imports the article and records a delivery receipt within one transaction. A repeated request returns the existing draft ID, and a conflicting revision requires continuing in the dashboard. Removing the named verifier revokes the connection.

KROSKOT's production receiver is `/.netlify/functions/myme-blog-draft`. It accepts one article per MyMe project, checks the site's BlogImportV1 rules, and commits the draft, its first revision and its delivery receipt in one Firestore transaction. Retrying the same revision returns the existing article. ID or slug conflicts leave existing dashboard work intact. The editor link opens Master Admin → Content and preserves the article selection through sign-in. To revoke this connection, remove the private Firestore verifier at `mymeDraftConnections/contentflow`.

Makina Elektrike’s `/.netlify/functions/myme-blog-draft` receiver accepts one Albanian post with optional English and Italian editions. It creates the native blog record, first revision, audit entry and private receipt in one Firestore transaction. The dashboard link opens the Blog editor by post ID. Unpublished posts require blog access. The website’s public feed and SEO build filter posts by publication state.

Run `node --test integrations/myme/editorial.test.mjs` from ContentFlow to check project prompts and delivery boundaries. Site type checking, the CMS import preview, MyMe’s existing tests and a PostgreSQL rehearsal cover the other parts of the pilot.
