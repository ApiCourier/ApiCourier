// "How it works" steps on the home page. The copy here is rendered by content/home.mjs
// (baked at build time); js/home.js switches the screenshot when a step is selected.

export const WORKFLOW_STEPS = [
  {
    number: '1',
    title: 'Import your spec',
    description: 'Drop in an OpenAPI 3.x or Swagger spec, or a Postman, Bruno or cURL export. You get collections, auth and folders, written as YAML.',
    borderClass: 'border-emerald-500/30',
    badgeClass: 'bg-emerald-500',
    codeClass: 'text-emerald-300',
    screenshot: '/images/screenshots/OpenApiImport1.webp',
    screenshotAlt: 'OpenAPI import screen in ApiCourier with a generated collection preview.',
    codeLines: [
      { text: '# openapi.yaml', className: 'text-slate-500' },
      { text: '&#10003; 15 endpoints detected' },
      { text: '&#10003; Bearer auth configured' },
      { text: '&#10003; collections/ written' }
    ]
  },
  {
    number: '2',
    title: 'Test in C# (or JS)',
    description: 'Send requests, add typed assertions, chain SQL checks. Scripts run on the full .NET runtime, or V8 if you prefer JavaScript.',
    borderClass: 'border-sky-500/30',
    badgeClass: 'bg-sky-500',
    codeClass: 'text-sky-300',
    screenshot: '/images/screenshots/CSharpTests2.webp',
    screenshotAlt: 'ApiCourier request view with a C# post-response assertion.',
    codeLines: [
      { text: '// post-response (C#)', className: 'text-slate-500' },
      { text: 'ac.Test("user loads", () =&gt;' },
      { text: '&nbsp;&nbsp;ac.Expect(ac.Response.StatusCode)' },
      { text: '&nbsp;&nbsp;&nbsp;&nbsp;.To.Equal(200));' },
      { text: '&#10003; 1 test passed', className: 'text-emerald-300' }
    ]
  },
  {
    number: '3',
    title: 'Commit and review',
    description: 'Collections are YAML files in your repo. Review them in pull requests and run them in CI with the CLI, like any other code.',
    borderClass: 'border-purple-500/30',
    badgeClass: 'bg-purple-500',
    codeClass: 'text-purple-300',
    screenshot: '/images/screenshots/GitCommit3.webp',
    screenshotAlt: 'ApiCourier Git panel showing changed collection files ready to commit.',
    codeLines: [
      { text: '# in CI', className: 'text-slate-500' },
      { text: 'apicourier run collection "Smoke"' },
      { text: '&nbsp;&nbsp;--reporter junit' },
      { text: '&#10003; 42 passed', className: 'text-emerald-300' }
    ]
  }
];

function renderStep(step, isActive) {
  const lines = step.codeLines
    .map((line) => `<div${line.className ? ` class="${line.className}"` : ''}>${line.text}</div>`)
    .join('');

  return `
    <button type="button" class="workflow-step-card relative w-full text-left${isActive ? ' is-active' : ''}" data-workflow-step="${step.number}" aria-pressed="${isActive}">
      <div class="glass rounded-xl p-6 ${step.borderClass}">
        <div class="absolute -top-4 left-6 inline-flex h-8 w-8 items-center justify-center rounded-full ${step.badgeClass} text-white font-bold text-sm shadow-lg workflow-step-badge">
          ${step.number}
        </div>
        <h3 class="text-lg font-bold text-slate-50 mt-2 mb-3">${step.title}</h3>
        <p class="text-sm text-slate-300 mb-4">${step.description}</p>
        <div class="terminal code-block text-xs p-3 ${step.codeClass} workflow-step-terminal">${lines}</div>
      </div>
    </button>
  `;
}

export function renderWorkflowSteps(activeNumber = WORKFLOW_STEPS[0].number) {
  return WORKFLOW_STEPS.map((step) => renderStep(step, step.number === activeNumber)).join('');
}

export function renderWorkflowDemo(stepNumber = WORKFLOW_STEPS[0].number) {
  const step = WORKFLOW_STEPS.find((s) => s.number === stepNumber) || WORKFLOW_STEPS[0];
  return `
    <div class="workflow-demo-shell">
      <div class="workflow-demo-head">
        <div class="workflow-demo-dots" aria-hidden="true"><span></span><span></span><span></span></div>
        <p class="workflow-demo-label">Step ${step.number}: ${step.title}</p>
      </div>
      <div class="workflow-demo-frame">
        <img src="${step.screenshot}" alt="${step.screenshotAlt}" class="workflow-demo-media" width="1426" height="746" loading="lazy" decoding="async" />
      </div>
    </div>
  `;
}
