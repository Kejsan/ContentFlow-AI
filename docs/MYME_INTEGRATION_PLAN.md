# ContentFlow inside MyMe

Feasibility assessment, 9 December 2026

**Makina Elektrike and editorial guide review, 11 December 2026.** The [charging-stop draft](https://makinaelektrike.com/admin/?tab=blog&blogFilter=draft&focus=myme-6b1d591d-38dd-4a3d-89f7-15791699e1cd) arrived through the Writing room using the site’s Albanian rules and rich-post template. Production readback confirmed a private unscheduled post, one revision after retry, a comparison table, process steps, three FAQs, a dated source note and a native charging-map CTA. Anonymous Firestore reads were denied and the draft was absent from the public feed and blog sitemap. MyMe now records the exact guide fingerprint used for each new writing turn across all three destinations. Its Kejsan Coku companion brief, KROSKOT v1.1 kit and Makina Elektrike sources are documented in the [integration guide](../integrations/myme/README.md).

**KROSKOT is connected, 11 December 2026.** MyMe delivered [A service history you can hand to the next owner](https://kroskot.com/shefi?article=service-history-handover-guide) to Master Admin â†’ Content. The production record has one draft revision, 23 content blocks, a table, two source references and no publication schedule. Retrying returned the same article and revision. The anonymous article URL returned HTTP 404. The production sign-in redirects preserve the editor link, and a Firestore emulator test confirmed a resend preserves subsequent dashboard edits.

**Pilot result, 10 December 2026.** MyMe’s Writing room generated two revisions of a KejsanCoku.com article. The second revision passed the CMS import preview and was delivered through the Writing room to [dashboard draft 257](https://kejsancoku.com/admin/posts?type=Post&id=257). Production verification found ten content blocks, one delivery receipt, a private English draft and no pending publication. The anonymous article page and public API both returned HTTP 404. The draft connection uses a Windows account-encrypted credential and a verifier in the website’s private database Vault. [MyMe integration and usage](../integrations/myme/README.md)

Use MyMe’s Writing room as the entry point for ContentFlow. Choose a website, develop the article with evidence from your work and outside sources, then select **Send draft**. MyMe returns a link to the draft in that website’s dashboard. You edit, approve translations and publish there. This design works with MyMe running on your PC and the sites on their current hosts.

## What the two apps contribute

| Component | Keep and use | Work required |
| --- | --- | --- |
| ContentFlow | Site and brand settings, article projects, keyword and audience fields, search-result and competitor notes, brief and draft stages | Extract the workflow from its Express routes into a local module. Feed actual evidence and writing examples into drafting. Its current prompt mostly receives the outline, keywords and brand settings. Its quality-check route always writes `passed: true`. |
| MyMe | Project dossiers, Writing room, signed-in model connection, web research when available, attachment reader, downloadable files, bar and line charts, and process diagrams | Add the site selector, article project view, persistent revisions, evidence selection and delivery controls. Keep article work in app-owned storage. Saving a new writing preference to the knowledge base remains an explicit choice. |
| Website dashboard | Its editor, template, permissions, preview, media handling and publication workflow | Give MyMe a narrow authenticated way to create a private editorial draft. Have each site return the saved draft ID and the correct dashboard link. |

The existing `myme-handoff` can bring a selected brief, dataset or notes into a saved MyMe conversation. Routine drafting inside MyMe can start directly in the Writing room. Final delivery needs a website connector.

## One article from brief to dashboard

1. **Choose a site and a reader.** Each site profile holds its audience, locales, editorial template and version, supported block types, preferred sources, internal links and media rules. Combine this profile with a personal style guide derived from articles you select. Keep example passages with the guide so the model can see how you open, explain and conclude a piece.
2. **Build an evidence file.** Select relevant MyMe project records, firsthand observations suitable for publication, dated primary sources and any spreadsheet needed. Record the claim, source link or internal reference, date, units and limitations. Mark what can be quoted publicly. Use competitor pages to identify reader questions. Use original sources to support the answers.
3. **Draft from that evidence.** Save an editable brief and a structured article with headline, summary, body blocks, SEO fields, language editions and source links. Keep private editorial notes and source excerpts in the local project. Call MyMe’s existing model from its Writing workflow. This makes a separate Gemini account optional.
4. **Add visuals that answer a question.** Keep the underlying values, units and sources with every quantitative chart. Prefer a native chart or comparison table where the target editor supports one. For an image, send the actual file through the site’s media workflow and substitute its asset reference. Include a caption, text alternative, and a longer explanation or data table for complex graphics. [W3C guidance on complex images](https://www.w3.org/WAI/tutorials/images/complex/)
5. **Check and deliver.** Validate the destination’s schema, required languages, figures, source links and media references. Flag claims that still need editorial judgment. On **Send draft**, the local server sends one checked revision over HTTPS. The recipient enforces a draft-only operation, records who sent it, and returns a receipt. Use a stable delivery ID so a retry after a timeout returns the same receipt. Once the dashboard owns the draft, a resend must preserve the editor’s changes.

For example, a Makina Elektrike brief could ask when public charging costs more than home charging in Albania. Give it a dated household tariff, a dated operator price list and a clearly labeled vehicle-consumption assumption. A local calculation produces the cost per 100 km, a table preserves the inputs, and the draft can use a chart to explain the difference. If a tariff is missing, the project identifies that gap before making a cost claim.

## Destination findings

| Website | Evidence and proposed connector |
| --- | --- |
| **KejsanCoku.com** | Best first destination. Its English-first editor at `/admin/posts` supports separate Albanian drafts, rich blocks, import preview and collision detection. The existing `/api/blog/import` requires an admin session. Add a draft-only integration credential and route that reuse the existing import service in create mode. Native charts can exercise rich content immediately. Public media can be reachable before article publication, so use private staging for embargoed files. [Public article template](https://kejsancoku.com/blog-article-template.json) |
| **KROSKOT** | Its authoring kit includes voice, locales, examples and a schema. Reuse the existing queued import and private draft media. Wait for the individual article’s job result before showing **Delivered**. Honor its external article IDs, editorial locks and revision history. [Public authoring kit](https://kroskot.com/kroskot-blog-authoring-kit-v1.json) |
| **Makina Elektrike** | Its admin save function supports draft, scheduled and published states. The current permission check uses `blog.publish` even for draft creation. Give the connector a create-draft operation that sets the article and translations to draft and clears scheduling fields. Preserve the dashboard’s audit and revision behavior. |
| **TopSEOspecialists** | The admin import writes posts from the browser and defaults to draft while accepting a supplied status. Add a server-side draft receiver, enforce draft status there and map only the content the editor actually renders. Check image and rich-block support before adding it to the rollout. |

These are examples from the local checkouts. For another website, first establish its draft storage, authenticated import path, editor format, media behavior and public visibility rules. If it lacks draft storage or an editorial dashboard, those features are prerequisites for direct delivery.

## What you need

- **Editorial inputs.** Start with three to five representative articles you wrote or edited, a target site and audience, one real brief, and one dataset or group of trusted sources. Your final edits can later supply examples for refining your voice guide.
- **Local runtime.** Use MyMe’s existing model sign-in, available quota and internet connection for research and generation. A fresh local SQLite editorial store can hold projects, revisions and delivery receipts. The PC needs to be running while preparing or sending work. A separate SaaS host, hosted queue, billing system and new model subscription can be deferred for this personal workflow.
- **Website access.** Someone with deployment access must enable each connector and issue a revocable credential scoped to that site. Keep it in server-side secret storage. The model prepares content. The app handles credentials and delivery. A pilot using native blocks can begin before adding photo generation or automated media uploads.
- **Historical data, if wanted.** Read-only SQLite integrity checks reported malformed database images for both ContentFlow files, including their available Git versions. Preserve the originals. An independent backup, export or recovery would be needed to carry historical records forward. A new project can use a fresh store immediately.

## Recommended pilot

First, have MyMe generate a KejsanCoku.com article in your voice against the existing import template. Use one real brief, one cited figure and one native chart or comparison table. Pass that file through the site's import preview to evaluate the article and layout. The same file is a useful manual fallback while building the connector.

Next, add the Article project view and **Send draft**. In a preview environment, confirm that the draft opens in the editor with sources and visual intact, remains absent from anonymous pages and feeds, and survives a retry without duplication. Edit the remote draft and confirm a resend preserves that edit. Then enable the connector for the intended production site. Add KROSKOT second to test reuse against a different schema, queued imports and private media.

**Verification performed for this assessment.** Both public authoring files returned HTTP 200 and parsed as JSON. The KejsanCoku.com local import normalizer accepted its sample with 12 body blocks. KROSKOT’s local schema validator accepted the kit’s Albanian example. These checks establish template availability and local format compatibility. Authenticated draft delivery, media upload and dashboard visibility still require an end-to-end pilot.
