# Sol roadmap

| Stage | Visitor experience | Status |
| --- | --- | --- |
| 1. Floating launcher | Sol rests alone. Sol waves, leans, winks, hops and spins the star in a 30-second loop with five seconds of rest between gestures. “Hey, I’m Sol” appears after one minute, followed by “Ask Sol” at two minutes. The greeting types in and disappears after four seconds. Only “Ask Sol” includes a quick note button. Tap Sol any time to open chat. | Implemented |
| 2. Guided onboarding | Plan my project collects a goal, audience and timeline. Visitors can use shortcuts, type, exit or review a draft before sending. | Implemented |
| 3. Public knowledge | Answers link to public pages. The server snapshot covers the homepage and sitemap, including products, services, industries, articles and policies. | Implemented with 26 pages and 156 passages |
| 4. Grounded answers | Gemini or OpenAI receives selected passages. Without a key, Sol can show matching excerpts and guide a project. | Implemented. Live model use depends on credentials |
| 5. Freshness | The optional retrieval process reindexes every six hours. Its packaged fallback works independently. | Ready for hosting |
| 6. Retrieval quality | Compare the keyword baseline with hybrid or vector retrieval. Measure correct source in the first three results, unsupported answers and response latency before switching. | Future evaluation |

## Release settings

Set NEXT_PUBLIC_SOL_PROMPT_INTERVAL_MS at build time. The default is 120000 milliseconds. Set 0 to disable recurring reminders while keeping the one-time greeting. The Ask Sol prompt hides after 12 seconds when idle. Chat and hidden tabs pause reminders. Reduced motion skips the bounce. No changes are needed to the hero animation.

Keep GEMINI_API_KEY or OPENAI_API_KEY on the server. Override models with GEMINI_MODEL or OPENAI_MODEL. Test with public questions before enabling traffic. The chat endpoint accepts recent messages. The separate email form requires submission.

The [service repository](https://github.com/SolutioneersInfotech/solutioneers-platform-service/tree/981fe5b) owns the runtime and index generator. Regenerate src/server/sol there. Keep these files server-only. For live retrieval configure SOL_SERVICE_URL and SOL_SERVICE_TOKEN on the server. Unset either to return to the snapshot.

## Release checks

Run npm run build and node --test tests/*.cjs. With the server running, run node scripts/check-sol.mjs against localhost or set SOL_TEST_ORIGIN to a preview. Check the mobile launcher, Escape, keyboard navigation, reduced motion, opening chat mid-animation and review without sending. Refresh the packaged index after site content changes.
