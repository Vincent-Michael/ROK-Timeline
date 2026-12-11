# RoK Timeline

A multi-story KvK timeline hub. `index.html` lists available and planned stories. `march-of-the-legions.html` is the complete S22 calculator.

## Add another KvK

1. Create a separate self-contained HTML calculator in the repository root with its own verified or clearly estimated timing rules and unique localStorage settings key.
2. Add its relative HTML route to the matching story in the `stories` registry in `index.html`.
3. Include a link back to `./index.html`. The GitHub Pages workflow automatically copies root HTML files.

Planned entries are intentionally not clickable until their individual data is integrated. Shared links from the former S22 homepage redirect to the S22 page with the original query parameters.

## Compare Timelines

Open `compare.html` to compare up to five variants. The comparison engines are extracted from all twelve calculators by `node scripts/generate-compare.cjs` during deployment. The comparison shows key milestones. March of the Legions uses Lv. 6 Pass for Pass 5, Lv. 7 Pass for Pass 6, and Large Civitas Lv. 4 for Pass 7. Export PNG, CSV or print/PDF.

## First chapter objective

March of the Legions uses 25 alliance fortresses as its first chapter objective, directly from the native requirement field. Other playable story modes retain their existing 20-alliance-fortress planner objective. Original native requirement fields are retained for provenance. No additional hint is shown in chapter details.

## Song of Troy

Normal (S20), Pre-KvK in LK. Schedule checked against [reference sheet](https://docs.google.com/spreadsheets/d/16Z00ft1XoamiVx7cnvHfkwdMIt55n8yz33OgrcHvTC8/edit). Available native English localization strings are incorporated; native schemas 320/420 and 25 reward groups (35666–35690) are recorded as verified in the repository data; all 25 native chapter IDs, descriptions, objectives and CloseType values are verified against current schema 320 (first objective uses the 20-fort planner convention). Original banner/card artwork is integrated from the supplied WebP files (`assets/img_ServerBanner20.webp`, `assets/KVKChooseScriptBG20.webp`); original bytes are preserved and embedded in the HTML for offline use. See `data/song-of-troy-reference.json` for provenance and validation.

## King of All Britain

Normal (S19), Pre-KvK in LK. 25 chapters from `kingdom_evolution_LostLandOld`, schema 319, with native rewards 35588–35612 and S19 English descriptions. Checked against [reference sheet](https://docs.google.com/spreadsheets/d/1BgMohXCqy5BQ2VA-c5ofdxQpi3wy9d2OeES6UhpMJEo/edit). First objective 20 forts. Original artwork paths: `assets/img_ServerBanner19.webp` and `assets/KVKChooseScriptBG19.webp` (original bytes verified and embedded in the HTML). See `data/king-of-all-britain-native.json` for provenance.

## Siege of Orléans

Normal, schema 310 (`kingdom_evolution_LostLand`), 25 native chapters with reward groups 35352–35376. [Reference timeline](https://docs.google.com/spreadsheets/d/1aTNdG0tAmIHroyXAC-GLcHfuJrE1WiKQwU9SvK7U4oA/edit) checked for all 50 chapter boundaries. Banner `assets/img_ServerBanner12.webp`, selection card `assets/KVKChooseScriptBG10.webp` (original bytes verified and embedded in the HTML). See `data/siege-of-orleans-native.json`.

## Warriors Unbound

Normal, schema 411 (`kingdom_evolution_LostLand`), 28 native chronicles and reward groups. All 56 chapter boundaries checked against [reference sheet](https://docs.google.com/spreadsheets/d/1X2TD4yxn8UMWpfKq4iDhSqh8GHG6UAIZE6piRIj3JLM/edit). Native Coalition Recruiter unlocks included. First Steps 20 forts; Siege the Land fixed at 48h. Original artwork: `assets/img_ServerBanner11.webp`, `assets/KVKChooseScriptBG11.webp` (original bytes verified and embedded in HTML). See `data/warriors-unbound-native.json`.

Warriors Unbound v1.3.73 audit: original schema 411 and English localization re-decoded; 28 chapter descriptions, 28 reward groups and all 60 reward entries verified, 10 item icon/rarity mappings confirmed. Native objective wording and complete pass unlock descriptions aligned.

## Storm of Stratagems

Normal, schema 412 (`kingdom_evolution_LostLand`), 28 chronicles, 28 reward groups, 61 reward entries. [Reference sheet](https://docs.google.com/spreadsheets/d/1lu2o8093wb8kjimYH9DL9i6LqVhaEfC-s4ydlfUFYw4/edit) checked at 56 chapter boundaries and 13 milestones. Native first objective 20 forts (RequireCN override), Siege the Land adjustable 0–24h (native cap), default 30 min. Original artwork: `assets/img_ServerBanner13.webp`, `assets/KVKChooseScriptBG12.webp` (original bytes verified and embedded in HTML). See `data/storm-of-stratagems-native.json`.

## Keener Blades

Normal schema 416 (`LostLand_Map_16_2_v2`): 29 native chapters, 29 reward groups, 55 entries, 8 item mappings. 31 dated unlocks checked against the [reference calendar](https://docs.google.com/spreadsheets/d/1WekoJiKHrHJmoPUNFHN2eEeqEw9q1jAAfnqk2Lj8rEw/edit), with native names retained for disagreements. First Steps 20 forts; Siege the Land native 100 flags, adjustable 0–48h. Required artwork: `assets/img_ServerBanner16.webp`, `assets/KVKChooseScriptBG16.webp` (original bytes verified and embedded in HTML). See `data/keener-blades-native.json` for native localization keys and source distinctions.

## Pending stories – original artwork

Strife of the Eight: `assets/img_ServerBanner6.webp`, `assets/KVKChooseScriptBG5.webp`. King of the Nile: `assets/img_ServerBanner10.webp`, `assets/KVKChooseScriptBG9.webp`. Original WebP bytes verified using Git blob hashes and SHA-256 checksums. Both selection cards are embedded on the homepage. Both timeline routes are now integrated. See `data/pending-story-native-audit.json`.

## King of the Nile

Normal schema 309 (`LostLand_Map_9_2_v2`), 27 chapters, 25 distinct reward groups (55 unique group entries, 60 chapter reward entries), nine item mappings. [Reference timeline](https://docs.google.com/spreadsheets/d/1O2aN3tw19L8nJfVqZIDoY35rtesHn3gaYi_XOWqHuNA/edit) verified at 54 chapter boundaries, 32 dated unlocks, 26 Spring of Ra and eight Font of Ra openings. First Steps 20 forts, Siege the Land 200 flags adjustable 0–48h. Original artwork `assets/img_ServerBanner10.webp` and `assets/KVKChooseScriptBG9.webp` already integrated. Native discrepancies documented in `data/king-of-the-nile-native.json`.

## Strife of the Eight

Normal schema 215 (`LostLand_Map_5_v2`), 26 native chapters, 17 reward groups, 35 distinct group entries and 60 chapter reward entries. [Reference calendar](https://docs.google.com/spreadsheets/d/1E6NvFps9L_1UTrCQ_mSzUusTQozFkE-tXGEnYpQ8n14/edit) verified at 8 key milestones and 53 of 55 timed events; Hard and Nightmare now follow current native descriptions. First Steps 20 forts; Siege the Land 200 flags, adjustable 0–48h. Original artwork `assets/img_ServerBanner6.webp` and `assets/KVKChooseScriptBG5.webp`. See `data/strife-of-the-eight-native.json` for source distinctions and validation.

Strife of the Eight v1.3.83: Karuak unlocks use current native chapter localization (1/9/20/23); legacy and residual code differences are documented in the native JSON.

## v1.3.89 – Native data corrections

Song of Troy (schema 320), Heroic Anthem (224/304 and fixed reference variant) and Siege of Orléans (310): native chapter metadata and objective text aligned; Heroic Anthem reward entries preserve native row order. Existing reference unlock and fixed-pass schedules retained. King of All Britain is unchanged.

## v1.3.90 – Coalition Recruiter visibility

Coalition Recruiter and Coalition Recruitment events are suppressed across all playable timelines, chapter unlock details, the comparison engine, and exports at the user's request. Original game-data files and existing native JSON audit records are retained; server-side availability has not been independently confirmed. See `data/coalition-recruiter-visibility-audit.json` for removed planner entries. All other chapter and event timings remain unchanged.
