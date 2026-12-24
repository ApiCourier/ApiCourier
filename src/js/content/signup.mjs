// Email signup block (<site-signup>). Isomorphic: baked into the HTML at build
// time; the EmailOctopus form itself is injected in the browser by components.js.

import { LAUNCHED } from './launch.mjs';

const COPY = LAUNCHED
  ? {
      title: 'Release notes, straight to your inbox',
      body: 'One short email when a new version ships. What changed, what got faster, and what is coming next. No spam, unsubscribe any time.',
      note: 'Roughly one or two emails a month.'
    }
  : {
      title: 'Get in before 1.0',
      body: 'Join the insider list and get every build as it ships. Insiders who sign up before launch get 12 months of Pro free when 1.0 lands.',
      note: 'One email per release. No spam, unsubscribe any time.'
    };

export function renderSignup() {
  return `
    <div class="glass-strong rounded-2xl p-10 sm:p-16 border-2 border-apired/40 text-center relative overflow-hidden">
      <div class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 bg-apired/20 rounded-full blur-3xl" aria-hidden="true"></div>

      <div class="relative z-10 max-w-3xl mx-auto space-y-8">
        <div>
          <h2 class="text-3xl font-black text-slate-50 sm:text-4xl">${COPY.title}</h2>
          <p class="mt-4 text-lg text-slate-300 max-w-2xl mx-auto">${COPY.body}</p>
        </div>

        <div class="max-w-xl mx-auto" id="signup-embed"></div>

        <p class="text-sm text-slate-400">${COPY.note}</p>
        <p class="recaptcha-notice text-xs text-slate-500">
          This form is protected by reCAPTCHA and the Google
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> and
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a> apply.
        </p>
      </div>
    </div>
  `;
}
