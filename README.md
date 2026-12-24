<div align="center">

<img src="src/images/apicourierlogo512.png" alt="ApiCourier" width="120" />

# ApiCourier

### 200 OK is lying to you.

**The API client for .NET teams that checks what your API actually did.**
Script in C#, query the database in the same flow, and mock or break any dependency. Everything is stored as YAML in your repo.

<br />

[![Website](https://img.shields.io/badge/Website-apicourier.dev-E11D2A?style=for-the-badge)](https://apicourier.dev)
[![Download](https://img.shields.io/badge/Download-Windows%20%7C%20macOS%20%7C%20Linux-2563EB?style=for-the-badge)](https://apicourier.dev/download)
[![Docs](https://img.shields.io/badge/Docs-docs.apicourier.dev-10B981?style=for-the-badge)](https://docs.apicourier.dev)
[![Discord](https://img.shields.io/badge/Discord-Join%20the%20community-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/PCAjVpaJGu)

[![Built with .NET](https://img.shields.io/badge/Built%20with-.NET%2010%20%2B%20Blazor-512BD4?logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![Platforms](https://img.shields.io/badge/Platforms-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-64748B)](https://apicourier.dev/download)
[![Pricing](https://img.shields.io/badge/Free%20core-Pro%20%245%2Fmo-22C55E)](https://apicourier.dev/#pricing)
[![License](https://img.shields.io/badge/License-Proprietary%20(EULA)-475569)](https://apicourier.dev/license)

<br />

<img src="src/images/app/hero.png" alt="ApiCourier running a request with a C# post-response script: three tests passed against the JSON response" width="820" />

</div>

---

## Quick links

| I want to… | Go here |
|---|---|
| **Download ApiCourier** | **[apicourier.dev/download](https://apicourier.dev/download)** |
| **Read the docs** | **[docs.apicourier.dev](https://docs.apicourier.dev)** |
| **Report a bug** | **[New bug report](https://github.com/apicourier/apicourier/issues/new?template=bug_report.yml)** |
| **Request a feature** | **[New feature request](https://github.com/apicourier/apicourier/issues/new?template=feature_request.yml)** |
| **Get help / ask a question** | **[New support request](https://github.com/apicourier/apicourier/issues/new?template=support_request.yml)** |
| **Chat with the community** | **[Discord](https://discord.gg/PCAjVpaJGu)** |
| **Private / licensing support** | **[support@apicourier.dev](mailto:support@apicourier.dev)** |
| **See what's next** | **[Roadmap](https://apicourier.dev/roadmap)** · [Discussions](https://github.com/ApiCourier/ApiCourier/discussions) |
| **What changed** | **[Changelog](https://apicourier.dev/changelog)** · [GitHub Releases](https://github.com/apicourier/apicourier/releases) |
| **Talk to us about Teams** | **[Contact](https://apicourier.dev/contact)** |

> **About this repository.** This is the public home for ApiCourier - downloads, release notes, the issue tracker, and the roadmap. The desktop app is a commercial product; the application source is not published here. Found something? **[Open an issue](https://github.com/apicourier/apicourier/issues/new/choose)** - we read every one.

---

## Why .NET teams pick ApiCourier

Parity with Postman, Bruno and Insomnia on the basics. A real difference where it matters: **C#, databases, and mocks.**

### Write tests in the language you ship
Pre-request and post-response scripts run on the **full .NET runtime** via Roslyn, in a separate worker process. Records, LINQ, pattern matching and typed responses. **NuGet packages** work on every plan: declare them once in the workspace's Git-tracked `scripts.nuget.yaml`, then just `using` them in any script.

```csharp
// Post-response script (C#)
record User(int Id, string Email);

var user = ac.Response.Json<User>();
ac.Test("user loads", () =>
    ac.Expect(ac.Response.StatusCode).To.Equal(200));
ac.Environment.Set("userId", user.Id);
```

> Prefer JavaScript? A V8 engine ships in the box with the same `ac` API, and `pm` works as an alias so common Postman-style tests carry over. (`pm.sendRequest`, cookies and `require()` aren't supported yet.) Mix engines per request.

### Check what actually landed in the database
SQL queries are Git-tracked files next to your requests. Chain **HTTP and SQL steps in one flow**, pass variables between them, and assert on the rows your API should have written. Declared result sets flag **schema drift**. SQLite is **free**; Pro adds Postgres, SQL Server and MySQL.

```sql
SELECT Id, Status FROM Orders WHERE Id = {{orderId}};
-- post-execute script (C#): Sql.AssertRowCount(1);
```

### Smart Gateway: mock it, proxy it, break it on purpose
A local gateway with per-route **mock, proxy and reject** rules (free, unlimited). Anything you haven't mocked falls through to the real API, and every rule can run a C# or JavaScript script. Pro adds **chaos** (latency, random faults, truncated bodies), **traffic recording** to HAR/YAML, and **OpenAPI contract drift** checks.

### Let your AI agent run it, on your terms
An **MCP server** ships with the app and the CLI. Claude Code, Claude Desktop, Cursor, VS Code and other MCP clients can list and run your saved requests, flows and SQL queries. You choose the access level **per environment** (none, read only, confirm each call, or full), every environment starts at none, and secret values are masked before the agent sees them.

### Git-native, YAML-stored
Collections, environments and flows are plain **YAML in your repo**. Commit, diff, branch and review them like source. There's no ApiCourier cloud for your work. Secrets live in an **encrypted vault** keyed by your OS keychain, never in the files you commit.

### Keep what you paid for
After **12 consecutive paid months** (right away on an annual plan), you keep a perpetual license to the version covered by your fallback date, Pro features included. No remote kill switches, no surprise bills.

> **Looking for a fallback build?** Every release is archived on **[GitHub Releases](https://github.com/apicourier/apicourier/releases)**.

---

## How ApiCourier compares

<!--
Sources per row, all checked 2026-09-26 (comments can't sit between Markdown table rows; kept in sync with src/index.html #compare):
C# + NuGet:  Postman https://learning.postman.com/docs/tests-and-scripts/write-scripts/intro-to-scripts | Bruno https://docs.usebruno.com/testing/script/external-libraries | Insomnia https://developer.konghq.com/insomnia/scripts/
SQL in flow: Postman https://learning.postman.com/docs/use/send-requests/protocols/data/data-overview/ + https://learning.postman.com/docs/tests-and-scripts/datasets/create-datasets (Data requests; assertions alongside HTTP not documented) | Bruno https://www.usebruno.com/ | Insomnia https://insomnia.rest/changelog
Mock/proxy/chaos: Postman https://learning.postman.com/docs/design-apis/mock-apis/local-mock-servers (local mocks + Chaos mode, no passthrough) | Bruno https://docs.usebruno.com/mock-servers/overview + https://github.com/usebruno/bruno/discussions/9014 (Beta, no passthrough) | Insomnia https://developer.konghq.com/insomnia/mock-servers/ + https://developer.konghq.com/insomnia/self-hosted-mocks/
Git files:   Postman https://learning.postman.com/docs/use/native-git/overview (Collection v3 YAML in repo) | Bruno https://docs.usebruno.com/opencollection-yaml/overview | Insomnia https://developer.konghq.com/insomnia/storage/ + https://insomnia.rest/pricing
No account:  Postman https://learning.postman.com/docs/getting-started/basics/using-api-client | Bruno https://docs.usebruno.com/license-overview | Insomnia https://developer.konghq.com/insomnia/storage/
Protocols:   Postman https://learning.postman.com/docs/use/send-requests/protocols/protocols | Bruno https://docs.usebruno.com/send-requests/grpc/overview + https://docs.usebruno.com/send-requests/websocket/overview | Insomnia https://insomnia.rest/
CLI JUnit:   Postman https://learning.postman.com/docs/postman-cli/postman-cli-run-collection | Bruno https://docs.usebruno.com/bru-cli/commandOptions | Insomnia https://developer.konghq.com/inso-cli/reference/run_collection/ (dot/list/min/progress/spec/tap only)
-->

| Feature | ApiCourier | Postman | Bruno | Insomnia |
|---|:---:|:---:|:---:|:---:|
| **C# scripting, free on every tier** | ✅ | - | - | - |
| Package imports in scripts | NuGet | npm | npm | Built-in libraries |
| **SQL queries and assertions in the same flow as HTTP** | ✅ | Partial | - | - |
| **Local mock gateway that proxies everything you haven't mocked** | ✅ | Mocks, no proxy | Mocks (beta) | Mock servers |
| Chaos on your real backend: latency, faults, truncated bodies | ✅ Pro | Mocks only | Mock delay only | - |
| Collections as plain files in your Git repo | ✅ | ✅ | ✅ | Git Sync |
| Works without an account | ✅ | Limited | ✅ | Limited |
| GraphQL, WebSocket and gRPC | ✅ | ✅ | ✅ | ✅ |
| CLI with JUnit output for CI | ✅ | ✅ | ✅ | CLI, no JUnit |

<sub>Pro marks features in ApiCourier's paid tier. Based on each product's public documentation as of September 2026. Spotted something out of date? [Tell us](https://apicourier.dev/contact).</sub>

---

## Get started in under 3 minutes

1. **Import your spec** - Drop in an OpenAPI 3.x or Swagger spec, or a Postman, Bruno or cURL export. You get collections, auth and folders, written as YAML.
2. **Test in C# (or JS)** - Send requests, add typed assertions, and chain SQL checks in flows.
3. **Commit and review** - Collections are YAML files in your repo. Review them in pull requests like any other code.

Full walkthrough: **[docs.apicourier.dev](https://docs.apicourier.dev)**

---

## CLI & CI/CD

The CLI is a free .NET 10 global tool, so it runs anywhere .NET does - no desktop app needed.

```bash
dotnet tool install -g ApiCourier.CLI

# Run a collection in CI and write JUnit XML
apicourier run collection "Smoke Tests" --env ci --trust-scripts --reporter console,junit --out ./test-results
```

`--trust-scripts` lets the C# scripts in your repo run. Without it they are skipped, and your tests may pass without running. Pro features work on a CI runner when you set `APICOURIER_LICENSE_KEY`.

`run request | collection | flow | query`, console/JSON/JUnit reporters, stable exit codes. Set `APICOURIER_TELEMETRY_DISABLED=1` to turn telemetry off in CI.

---

## What's in the box

- **HTTP** with every method and auth type: OAuth 2.0 (incl. PKCE), Bearer, Basic, API keys, client certificates and CA bundles
- **GraphQL** (with introspection), **WebSocket**, and **gRPC** (unary and server streaming, with reflection)
- **C# scripting** (Roslyn) and **JavaScript scripting** (V8), plus **NuGet packages** from nuget.org
- **SQL queries** against SQLite (free) and Postgres, SQL Server and MySQL (Pro), with schema drift detection
- **Flows** mixing HTTP and SQL steps (up to 10 steps on Free); loops, retries, step guards and unlimited steps in Pro
- **Smart Gateway** - mock/proxy/reject rules and gateway scripts (free); chaos, recording and contract drift (Pro)
- **Secrets** - encrypted vault, `.env` files, domain-locked secrets and redaction everywhere
- **Import** from OpenAPI 3.0/3.1, Swagger 2.0, Postman (v2.0/v2.1), Bruno and cURL; **export** to Postman v2.1
- **Code generation** - C# HttpClient, JavaScript fetch, Python, PowerShell and cURL
- **Visual Git UI** (Pro) - diff, stage, commit, branch, push and pull
- **Response history** kept for 90 days
- **CLI** with JUnit/JSON reporters for CI/CD
- **MCP server** for AI agents, with per-environment access and masked secrets

See what's shipping next on the **[Roadmap](https://apicourier.dev/roadmap)**.

---

## Editions

| | Free | Pro |
|---|---|---|
| **Price** | **$0** forever | **$5/mo** or $50/yr |
| Full API client, unlimited collections | ✅ | ✅ |
| C# & JS scripting, NuGet packages | ✅ | ✅ |
| SQL queries (SQLite) | ✅ | ✅ |
| Smart Gateway: mock, proxy & reject rules | ✅ | ✅ |
| CLI + JUnit XML for CI/CD | ✅ | ✅ |
| Postgres/SQL Server/MySQL | - | ✅ |
| Gateway chaos, recording, contract drift | - | ✅ |
| Flows | Up to 10 steps | Unlimited, plus loops, retries & guards |
| Visual Git UI | - | ✅ |
| Perpetual fallback license (after 12 paid months) | - | ✅ |

**Team** ($15/user/mo) is planned and not available yet: **[tell us what your team needs](https://apicourier.dev/contact?topic=team)**. **Enterprise** ($35/user/mo) is by agreement: **[talk to us](https://apicourier.dev/contact?topic=enterprise)**. **[Compare full plans](https://apicourier.dev/#pricing)**

---

## Platform support

| Platform | Package | Notes |
|---|---|---|
| **Windows 10 (1809+) / 11** | x64 `.msix` | Signed; updates itself |
| **macOS 15+** | Apple Silicon `.pkg` | Signed and notarized; updates itself. Intel Macs aren't supported |
| **Linux** | x64 / ARM64 AppImage and tarball | Ubuntu 22.04+, Debian 12+, Fedora 37+ (WebKitGTK 4.1); updates itself |

**[Download the latest build](https://apicourier.dev/download)** · Older versions (including perpetual-fallback builds) are archived on **[GitHub Releases](https://github.com/apicourier/apicourier/releases)**

---

## Privacy

Your collections, environments, requests, responses, scripts, connection strings and secrets never leave your machine. By default the app sends crash, error and performance reports and a daily check-in with a random install ID; usage analytics are off unless you opt in. Turn it all off in **Settings → Privacy & Diagnostics**, or with `APICOURIER_TELEMETRY_DISABLED=1`. Details: **[Privacy Policy](https://apicourier.dev/privacy)**.

---

## Support & community

- **[Discord](https://discord.gg/PCAjVpaJGu)** - usage help, tips, and general discussion
- **[Discussions](https://github.com/ApiCourier/ApiCourier/discussions)** - ideas and roadmap feedback
- **[Issue tracker](https://github.com/apicourier/apicourier/issues)** - bugs, feature requests, and support questions (templates provided)
- **[support@apicourier.dev](mailto:support@apicourier.dev)** - private support for licensing, account, or sensitive issues
- **[Documentation](https://docs.apicourier.dev)** - guides, references, and examples

When filing a bug, the template will ask for your **app version**, **OS/platform**, and **steps to reproduce** - having those ready helps us triage fast.

---

## Legal

ApiCourier is a commercial product of **ApiCourier LLC**.

- [License / EULA](https://apicourier.dev/license)
- [Privacy Policy](https://apicourier.dev/privacy)
- [Terms of Service](https://apicourier.dev/terms)
- [Third-Party Notices](https://apicourier.dev/third-party-notices)

<div align="center">
<br />

**Built by developers, for developers.**

[Website](https://apicourier.dev) · [Download](https://apicourier.dev/download) · [Docs](https://docs.apicourier.dev) · [Discord](https://discord.gg/PCAjVpaJGu) · [Roadmap](https://apicourier.dev/roadmap)

</div>
