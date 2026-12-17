# stopfakeclicks MCP reports

Read Google Ads click quality, Account GUARD, landing page health and evidence reports from [stopfakeclicks](https://stopfakeclicks.com). This repository includes offline examples and an optional command-line reader. Neither changes campaigns.

## Hosted MCP server

The stopfakeclicks [remote MCP endpoint](https://api.stopfakeclicks.com/.well-known/oauth-protected-resource/mcp) is available for integration testing. It uses Streamable HTTP at `https://api.stopfakeclicks.com/mcp` and [OAuth with S256 PKCE](https://api.stopfakeclicks.com/.well-known/oauth-authorization-server). An unauthenticated request for reports returns HTTP 401.

**Official MCP Registry** · [stopfakeclicks – Google Ads reports](https://registry.modelcontextprotocol.io/v0.1/servers/com.stopfakeclicks.api%2Fgoogle-ads-reports/versions/latest) is listed as `com.stopfakeclicks.api/google-ads-reports`. See [server.json](server.json) for the public metadata.

### How do I read Google Ads reports in Claude?

Open [stopfakeclicks in the Claude directory](https://claude.ai/directory/stopfakeclicks), choose **Connect**, and sign in to stopfakeclicks. For a first check, select one site and the Account GUARD report. Ask Claude “Is Account GUARD monitoring this site, and is anything waiting for review?” A monitoring gap is a reason to check the dashboard. It does not by itself prove a takeover.

**ChatGPT and manual setup.** Where your plan and workspace allow custom connectors, use the hosted endpoint above and select OAuth. The server supports ChatGPT and Claude callback URLs. A personal API token is only needed for the separate command-line client below. Never paste a token into chat.

**Two separate permissions.** [Connect Google Ads](https://stopfakeclicks.com/setup/connect-google-ads) links an advertiser account to stopfakeclicks. The MCP connection grants an assistant read-only access to selected reports. It cannot change budgets, pause campaigns or edit IP exclusions.

<details>
<summary>Setup guides in 10 languages</summary>

| Language | Report permissions | Claude | ChatGPT | Code examples |
| --- | --- | --- | --- | --- |
| English | [MCP](https://stopfakeclicks.com/help/mcp) | [Claude](https://stopfakeclicks.com/help/claude) | [ChatGPT](https://stopfakeclicks.com/help/chatgpt) | [GitHub](https://stopfakeclicks.com/help/github) |
| Polski | [MCP](https://stopfakeclicks.com/pl/help/mcp) | [Claude](https://stopfakeclicks.com/pl/help/claude) | [ChatGPT](https://stopfakeclicks.com/pl/help/chatgpt) | [GitHub](https://stopfakeclicks.com/pl/help/github) |
| Deutsch | [MCP](https://stopfakeclicks.com/de/help/mcp) | [Claude](https://stopfakeclicks.com/de/help/claude) | [ChatGPT](https://stopfakeclicks.com/de/help/chatgpt) | [GitHub](https://stopfakeclicks.com/de/help/github) |
| Español | [MCP](https://stopfakeclicks.com/es/help/mcp) | [Claude](https://stopfakeclicks.com/es/help/claude) | [ChatGPT](https://stopfakeclicks.com/es/help/chatgpt) | [GitHub](https://stopfakeclicks.com/es/help/github) |
| Français | [MCP](https://stopfakeclicks.com/fr/help/mcp) | [Claude](https://stopfakeclicks.com/fr/help/claude) | [ChatGPT](https://stopfakeclicks.com/fr/help/chatgpt) | [GitHub](https://stopfakeclicks.com/fr/help/github) |
| Italiano | [MCP](https://stopfakeclicks.com/it/help/mcp) | [Claude](https://stopfakeclicks.com/it/help/claude) | [ChatGPT](https://stopfakeclicks.com/it/help/chatgpt) | [GitHub](https://stopfakeclicks.com/it/help/github) |
| Nederlands | [MCP](https://stopfakeclicks.com/nl/help/mcp) | [Claude](https://stopfakeclicks.com/nl/help/claude) | [ChatGPT](https://stopfakeclicks.com/nl/help/chatgpt) | [GitHub](https://stopfakeclicks.com/nl/help/github) |
| Português (Brasil) | [MCP](https://stopfakeclicks.com/pt-br/help/mcp) | [Claude](https://stopfakeclicks.com/pt-br/help/claude) | [ChatGPT](https://stopfakeclicks.com/pt-br/help/chatgpt) | [GitHub](https://stopfakeclicks.com/pt-br/help/github) |
| العربية | [MCP](https://stopfakeclicks.com/ar/help/mcp) | [Claude](https://stopfakeclicks.com/ar/help/claude) | [ChatGPT](https://stopfakeclicks.com/ar/help/chatgpt) | [GitHub](https://stopfakeclicks.com/ar/help/github) |
| 简体中文 | [MCP](https://stopfakeclicks.com/zh/help/mcp) | [Claude](https://stopfakeclicks.com/zh/help/claude) | [ChatGPT](https://stopfakeclicks.com/zh/help/chatgpt) | [GitHub](https://stopfakeclicks.com/zh/help/github) |

</details>

### Choosing reports

Sign in with an active stopfakeclicks account, check the assistant name and select at least one website and one report. If sign-in opens in another tab, return to the original page and choose **Continue after signing in**. The `reports:read` permission lasts up to 30 days. You can [revoke a connection](https://api.stopfakeclicks.com/oauth/connections) at any time.

| Report | What the assistant can read |
| --- | --- |
| Site summary | Selected site IDs, domains, reporting dates and time zones, spend, currency, cost coverage, clicks, exclusions and lead counts for 7 or 30 days |
| Account GUARD | Monitoring status, pending reviews and coverage flags |
| Landing page health | Incident counts, healthy and inconclusive results and the last check time |
| Evidence | Separate categories of click evidence, data gaps and limitations for 60 days |

The hosted reports omit form contents and raw visitor IPs. The assistant cannot change campaigns or submit refund claims. Revocation stops further reads. Results already shared may remain in your chat history. Review your assistant's data settings and the [stopfakeclicks privacy policy](https://stopfakeclicks.com/privacy).

## Offline examples

Run these commands with Node.js 22 or later. They use sample data and need no network access or credentials.

```sh
node examples.mjs
node --test examples.test.mjs
```

| Ask | Tool | Interpret the response |
| --- | --- | --- |
| Which sites have incomplete costs for the last week? | `get_agency_summary` | The CLI requests 7 days. The API also supports 30 days. Check `truncated` and `sites[].costs.coveredDays`. Up to 50 sites can appear. Keep currencies separate. |
| Is Account GUARD monitoring my site? | `get_guard_status` | Read the monitoring status and coverage flags for one authorized site. No campaign is changed. |
| Which landing pages had incidents? | `get_landing_health` | Review recorded incidents for one site. Check the latest measurement before drawing conclusions. |
| What evidence can I review for the last 60 days? | `get_refund_pack` | Keep evidence categories separate. This does not submit a claim or guarantee reimbursement. |

For a partial week, £32.75 with four covered days describes those four days. Missing days have unknown spend. A confirmed zero is different from missing data.

### Could a budget alert mean the campaign has stopped?

An alert alone leaves the campaign running. In Hold mode, Account GUARD can also request a pause. Check the campaign status in Google Ads to see whether it succeeded. The read-only MCP tool `get_guard_status` reports monitoring coverage and pending reviews. It cannot pause a campaign or identify who edited the budget.

[Try the Account GUARD budget simulator](https://stopfakeclicks.com/help/account-guard) or [open the eight sample outcomes as CSV](account-guard-demo.csv). No sign-in or live campaign is needed.

For this example, a known active campaign starts at a daily budget of $100. The check looks for both a rise to at least three times the reference and an increase of at least $50. These are stopfakeclicks rules for a daily budget. The figures below are simulated settings. Actual spend is unknown.

| New daily budget | Alert only | Hold |
| --- | --- | --- |
| $120 or $299 | No budget jump alert | No budget jump alert |
| $300 or $500 | Alert | Alert and pause request |

To investigate a real edit, use [Google Ads change history](https://support.google.com/google-ads/answer/19888?hl=en) to check the user and time. A system entry can represent automation. Check the Cost column separately for the period you need.

## Privacy and support

The sample identifier is fictional. Keep real site identifiers, account data, authorization headers and report outputs out of public issues and chat prompts. Review which sites a client can access before connecting it. See [connection instructions](https://stopfakeclicks.com/help/mcp) and [support](https://stopfakeclicks.com/contact).

## Optional account report

The commands under **Offline examples** run locally. Run all offline checks with `node --test` on Node.js 22 or later. The separate `read-report.mjs` command sends one authenticated request to the stopfakeclicks API. It uses the existing JSON-RPC report interface. This is a standalone reader, with no OAuth or directory integration.

Use a private terminal and inject a personal report token as `SFC_MCP_TOKEN` through your environment. Never pass the token as a command argument. Each command prints private report data to standard output. Avoid shared logs. Replace SITE_ID with an authorized website ID.

```sh
node read-report.mjs get_guard_status SITE_ID
node read-report.mjs get_landing_health SITE_ID
node read-report.mjs get_refund_pack SITE_ID
```

The following command returns the 7-day account summary across authorized sites. It cannot be restricted to a single site.

```sh
node read-report.mjs get_agency_summary
```
