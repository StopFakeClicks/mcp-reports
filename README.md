# stopfakeclicks MCP reports

Read Google Ads click quality, Account GUARD, landing page health and evidence reports from [stopfakeclicks](https://stopfakeclicks.com). This repository includes offline examples and an optional command-line reader. Neither changes campaigns.

## Hosted MCP server

The stopfakeclicks [remote MCP endpoint](https://api.stopfakeclicks.com/.well-known/oauth-protected-resource/mcp) is available for integration testing. It uses Streamable HTTP at `https://api.stopfakeclicks.com/mcp` and [OAuth with S256 PKCE](https://api.stopfakeclicks.com/.well-known/oauth-authorization-server). An unauthenticated request for reports returns HTTP 401.

**Official MCP Registry** · [stopfakeclicks – Google Ads reports](https://registry.modelcontextprotocol.io/v0.1/servers/com.stopfakeclicks.api%2Fgoogle-ads-reports/versions/latest) is listed as `com.stopfakeclicks.api/google-ads-reports`. See [server.json](server.json) for the public metadata.

**Client availability** · The ChatGPT and Claude directory submissions are under review. OAuth registration is limited to supported ChatGPT and Claude callback URLs. A registry listing does not grant access to reports.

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
