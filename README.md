# FranprzDev - an open agentic website

The portfolio of Francisco Perez ([FranprzDev](https://github.com/FranprzDev)) as an **open agentic website**: a static site that publishes an agent network as data, runs that network in the visitor's browser, and lets visitors or other agentic sites ask it questions about the work.

Built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/) (Cognizant AI Lab, MIT Media Lab NANDA, Mozilla, AWS), following the [minimum viable specification for a worldwide agentic web](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md) (MVP profile 0.3).

Live site: https://franprzdev.github.io/agentic-portfolio/

## What is here

| File | What it is |
| --- | --- |
| `agent-manifest.json` | The public manifest: the network, its front agent, the resolved network definition, the LLM router, the peer policy and the site actions. |
| `franprzdev.hocon` | The source of truth for the agent network (Neuro SAN HOCON). The build turns it into the resolved JSON the runtime reads. |
| `franprzdev.network.json` | The resolved, data-only network the browser runtime loads. Generated: do not edit by hand. |
| `runtime/` | The browser runtime (nsdeploy runtime, Apache-2.0) that executes the network, validates tool calls, handles BYOK settings and renders the chat. |
| `site-actions.js` | The site's own operations exposed to the agents as `website_*` tools. |
| `script.js` | The page: the project data, the card rendering and the same operations the assistant calls. |
| `site.js` | Mounts the assistant in the page and reports boot status. |
| `bridge/` | Action bridge other agent sites load. This build shares no actions with peers. |
| `.well-known/` | Discovery files generated from the manifest. |

## The agent network

One front agent, `franprzdev_assistant`, with three site tools:

- `website_get_site_state` (read): the projects, the about facts, the contact channels and the focused project.
- `website_find_projects` (read): search the projects by free text and by technology.
- `website_show_project` (write, reversible): highlight a project card on the page and scroll to it.

The agent answers only from tool results. It has no tool for booking, pricing, hiring or sending messages, and its instructions say to point at the contact channel instead.

## Bring your own key

The site never pays for model calls. The visitor picks the LLM provider, model and key in **AI model settings** inside the chat panel; the key stays in the browser and is sent only to the provider they chose. The default router is [Otari](https://api.otari.ai/api/v1) and the default model is `alibaba/qwen3.8-flash`, both changeable.

## Run it locally

The runtime is plain ES modules, so any static server works. CORS must be sent on the public JSON, which the spec's own server does:

```shell
node scripts/serve_site.mjs . --port 8080
# or
python3 -m http.server 8080
```

Then open http://localhost:8080/, add a provider key in the chat settings and ask, for example, *"Which project would fit an AI agent where several analysts debate a question?"*

## Rebuild the network

The network JSON, the discovery files and the action bridge are generated from `franprzdev.hocon` and `agent-manifest.json` with the `agentify-website` build script from the [Cognizant AI Lab agentic-web repository](https://github.com/cognizant-ai-labs/agentic-web):

```shell
node build_network.mjs franprzdev.hocon --manifest agent-manifest.json --check
```

Never edit the generated files by hand: change the HOCON or the manifest and rebuild.

## License

Apache-2.0. The browser runtime in `runtime/` is Apache-2.0 and comes from the agentic-web project; its license is kept in `runtime/LICENSE.txt`.
