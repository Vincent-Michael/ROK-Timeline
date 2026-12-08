# Discord Live KvK Dashboard (single map)

Uses the existing Timeline Planer calculation engine, not a second set of date formulas.
The dashboard is a planning view; it does not read live game servers. All dates remain dependent on the configured timeline and its estimates.

## Setup

1. Open a story on https://vincent-michael.github.io/ROK-Timeline/ and set the story variant, registration, LK start and chapter durations.
2. Click **Discord Live Dashboard** next to Discord Summary; copy the configuration URL. Alternatively use **Share Timeline**, then copy the URL.
3. In Discord, create a webhook in the intended channel under Edit Channel → Integrations → Webhooks. Do not share its URL.
4. In [GitHub Actions secrets](https://github.com/Vincent-Michael/ROK-Timeline/settings/secrets/actions), create repository secret `DISCORD_WEBHOOK_URL`.
5. In [GitHub Actions variables](https://github.com/Vincent-Michael/ROK-Timeline/settings/variables/actions), create repository variable `KVK_TIMELINE_URL` using the copied link. Do not use a bare URL. The configuration is visible to repository collaborators and may be exposed by workflow preview logs; do not include private data.
6. In [Discord Live KvK Dashboard workflow](https://github.com/Vincent-Michael/ROK-Timeline/actions/workflows/discord-live-kvk.yml), choose Run workflow → **preview**. Check the calculated dates in the log; nothing is sent to Discord.
7. Run **create** exactly once. The run summary contains a Discord message ID. Save that value as repository variable `DISCORD_MESSAGE_ID`. Pin the created message manually in Discord.
8. Run **update** to verify that the same message is edited. Scheduled runs update every 15 minutes (GitHub may delay them). Without both variables the scheduled job is skipped.

## Next KvK / stop

Change the timeline URL variable to switch map or dates. Keep the existing message ID to edit the same Discord message. To stop scheduled updates, remove the URL variable or disable this workflow.
If the message is deleted, updates fail instead of creating duplicates. Remove its old ID and manually run create once to replace it.

## Safety and scope

- One configured map, one message, no kingdom list or bot hosting.
- Webhook is a GitHub Actions secret, not part of the website or configuration URL.
- Automatic updates never create a new message. Explicit create without an ID is the only publishing operation that creates a message; do not repeat it before storing the ID.
- No role mentions or pings are enabled.
- Discord renders timestamps in each reader's time zone.
- Use the **test** action to check all available story variants without posting to Discord.
- Runtime markers not included in share links are not transferred. Estimates are not live server confirmations.
