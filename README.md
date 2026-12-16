# stopfakeclicks MCP reports

Read Google Ads click quality, Account GUARD, landing page health and evidence reports from [stopfakeclicks](https://stopfakeclicks.com). This repository includes offline examples and an optional command-line reader. Neither changes campaigns.

## Offline examples

Run these commands with Node.js 22 or later. They use sample data and need no network access or credentials.

```sh
node examples.mjs
node --test examples.test.mjs
```

| Ask | Tool | Interpret the response |
| --- | --- | --- |
| Which sites have incomplete costs for the last week? | `get_agency_summary` | The CLI requests 7 days. The API also supports 30 days. Check `truncated` and `sites[].costs.coveredDays`. Up to 50 sites can appear. Keep currencies separate. |
| Which campaign changes need review? | `get_guard_status` | Read the status and events for one authorized site. No campaign is changed. |
| Which landing pages had incidents? | `get_landing_health` | Review recorded incidents for one site. Check the latest measurement before drawing conclusions. |
| What evidence can I review for the last 60 days? | `get_refund_pack` | Keep evidence categories separate. This does not submit a claim or guarantee reimbursement. |

For a partial week, £32.75 with four covered days describes those four days. Missing days have unknown spend. A confirmed zero is different from missing data.

## Privacy and support

The sample identifier is fictional. Keep real site identifiers, account data, authorization headers and report outputs out of public issues and chat prompts. Review which sites a client can access before connecting it. See [connection instructions](https://stopfakeclicks.com/help/mcp) and [support](https://stopfakeclicks.com/contact).

## Optional account report

The two commands in the first section are offline. Run all offline checks with `node --test` on Node.js 22 or later. The separate `read-report.mjs` command sends one authenticated request to the stopfakeclicks API. It uses the existing JSON-RPC report interface. This is a standalone reader, with no OAuth or directory integration.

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
