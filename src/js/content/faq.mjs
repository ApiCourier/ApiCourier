// Home page FAQ. Isomorphic: baked into index.html (as HTML and as FAQPage JSON-LD)
// at build time. Every answer here must match what the shipped app does.

export const FAQ_ITEMS = [
  {
    question: 'Do I need an account?',
    answer: 'No. Download it and go. The Free tier needs no account and no network connection. Starting the Pro trial takes one online call, and paid licenses renew online about every two weeks with a further 14-day offline grace period, so a flight or a flaky VPN never locks you out.'
  },
  {
    question: 'Why C#?',
    answer: 'Because your team already writes it everywhere else. Scripts run on Roslyn in a separate worker process, with records, LINQ, pattern matching and typed responses via <code>ac.Response.Json&lt;T&gt;()</code>. NuGet packages work too, on every plan: list them once in the workspace’s <code>scripts.nuget.yaml</code> and every script can just <code>using</code> them, so the libraries you already trust work in your tests too.'
  },
  {
    question: 'Do I have to write C#?',
    answer: 'No. JavaScript (V8) is a first-class engine with the same <code>ac</code> API, and you can mix engines per request. <code>pm</code> works as an alias, so common Postman-style tests and assertions carry over; <code>pm.sendRequest</code>, cookies and <code>require()</code> are not supported yet.'
  },
  {
    question: 'Can I move over from Postman?',
    answer: 'Yes. ApiCourier imports Postman collections (v2.0 and v2.1), Bruno, OpenAPI 3.0/3.1, Swagger 2.0 and cURL, and turns them into plain YAML files in your repo. Scripts come across as-is, and most test scripts run unchanged. You can also export back to Postman v2.1, so you are never locked in.'
  },
  {
    question: 'How does database testing actually work?',
    answer: 'SQL queries live next to your requests as Git-tracked files. A flow can mix HTTP and SQL steps that share variables, so you can call your API, then query the row it should have written and assert on it with <code>Sql.AssertRowCount()</code> or captured values. Declared result sets flag schema drift. SQLite is free; Postgres, SQL Server and MySQL are Pro.'
  },
  {
    question: 'What does ApiCourier send over the network?',
    answer: 'Your collections, environments, requests, responses, URLs, headers, scripts, connection strings and secrets never leave your machine. By default the app sends crash, error and performance reports (error types, timings, OS version) with no device ID, and while any reporting is on it checks in once a day with a random install ID and the app version. Usage analytics are off unless you opt in. Turn reporting off in Settings &rarr; Privacy &amp; Diagnostics, or set <code>APICOURIER_TELEMETRY_DISABLED=1</code>. Separately, the app checks GitHub for updates, and talks to our license server only when you activate or renew a license or start a trial. Full details are in the <a href="/privacy" class="text-apired hover:text-red-400 underline">privacy policy</a>.'
  },
  {
    question: 'What happens if I stop paying?',
    answer: 'After 12 consecutive paid months (on payment for annual plans) you keep a perpetual license to the version covered by your fallback date, with its Pro features, on your machine, forever. Newer releases need an active subscription. Cancel any time from the <a href="/support#billing-management" class="text-apired hover:text-red-400 underline">billing portal</a>.'
  },
  {
    question: 'Which platforms are supported?',
    answer: 'Windows 10 (1809+) and 11 on x64, macOS 15+ on Apple Silicon, and Linux on x64 and ARM64 as an AppImage (Ubuntu 22.04+, Debian 12+, Fedora 37+). Every build updates itself from inside the app. The CLI is a .NET 10 global tool, so it runs anywhere .NET does, including CI.'
  },
  {
    question: 'Can I run my tests in CI?',
    answer: 'Yes. Install the CLI with <code>dotnet tool install -g ApiCourier.CLI</code>, then run requests, collections, flows or SQL queries straight from your repo, with console, JSON and JUnit reporters and stable exit codes. The CLI is free.'
  },
  {
    question: 'Are Team and Enterprise available?',
    answer: 'Team is coming after 1.0: the shared, team-wide features are being built now. <a href="/contact?topic=team" class="text-apired hover:text-red-400 underline">Tell us what your team needs</a> and we will let you know when it is ready. Enterprise is available today by agreement, with custom terms, a DPA and SLAs: <a href="/contact?topic=enterprise" class="text-apired hover:text-red-400 underline">talk to us</a>.'
  }
];

function stripHtml(html) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&rarr;/g, '→')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

export function renderFaq() {
  return FAQ_ITEMS.map((item) => `
    <details class="faq-item glass rounded-xl border border-slate-700/50">
      <summary class="flex cursor-pointer items-center justify-between gap-4 p-5 text-left text-base font-semibold text-slate-100">
        ${item.question}
        <svg class="faq-chevron h-5 w-5 flex-shrink-0 text-slate-400 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </summary>
      <div class="px-5 pb-5 text-sm leading-relaxed text-slate-300">${item.answer}</div>
    </details>
  `).join('');
}

export function renderFaqJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: stripHtml(item.answer) }
    }))
  };
  return JSON.stringify(data, null, 2).replace(/</g, '\\u003c');
}
