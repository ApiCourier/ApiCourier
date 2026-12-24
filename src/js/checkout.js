// Pro checkout dialog. Any link to "#purchase" opens it when the Stripe checkout
// flag is on (runtime config injected by functions/_middleware.js). Turnstile is
// only loaded the first time the dialog opens, so pages don't pay for it up front.

import { getRuntimeConfig } from './runtime-config.js';

const TURNSTILE_SITE_KEY = '0x4AAAAAACYrJjdw3pMmUqbM';
const TURNSTILE_SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let turnstileLoading = null;

function loadTurnstile() {
  if (window.turnstile) {
    return Promise.resolve(window.turnstile);
  }
  if (!turnstileLoading) {
    turnstileLoading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = TURNSTILE_SCRIPT;
      script.async = true;
      script.onload = () => resolve(window.turnstile);
      script.onerror = () => {
        turnstileLoading = null;
        reject(new Error('Security check failed to load.'));
      };
      document.head.appendChild(script);
    });
  }
  return turnstileLoading;
}

const MODAL_MARKUP = `
  <div id="checkout-modal" class="checkout-modal" aria-hidden="true">
    <div class="checkout-modal-card" role="dialog" aria-modal="true" aria-labelledby="checkout-modal-title" aria-describedby="checkout-modal-desc">
      <div class="checkout-modal-header">
        <h2 id="checkout-modal-title" class="text-xl font-bold text-slate-50">Get ApiCourier Pro</h2>
        <button id="checkout-close" type="button" class="checkout-close" aria-label="Close checkout">
          <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <p id="checkout-modal-desc" class="text-sm text-slate-300">
        Postgres, SQL Server and MySQL queries, the advanced Smart Gateway, advanced flows,
        the visual Git UI, and a perpetual fallback license after 12 consecutive paid months.
      </p>
      <p class="text-xs text-slate-400 mt-2">
        Rather try it first? Start a free 30-day Pro trial from inside the app. No card needed.
      </p>

      <form id="checkout-form" class="checkout-form mt-4" novalidate>
        <label class="checkout-label" for="checkout-email">Email for your license key</label>
        <input id="checkout-email" class="checkout-input" type="email" name="email"
          placeholder="you@company.com" autocomplete="email" required />

        <label class="checkout-label" for="checkout-duration">Billing cycle</label>
        <select id="checkout-duration" class="checkout-input" name="durationDays" required>
          <option value="365" selected>Annual - $50/year (save 17%)</option>
          <option value="30">Monthly - $5/month</option>
        </select>

        <div id="checkout-turnstile"></div>

        <button id="checkout-submit" type="submit" class="checkout-submit">Continue to secure checkout</button>

        <p id="checkout-status" class="checkout-status" aria-live="polite"></p>
      </form>
    </div>
  </div>
`;

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, iframe, [tabindex]:not([tabindex="-1"])';

export function initCheckout() {
  const runtimeConfig = getRuntimeConfig();
  if (!runtimeConfig.featureFlags.stripeCheckout || document.getElementById('checkout-modal')) {
    return;
  }

  document.body.insertAdjacentHTML('beforeend', MODAL_MARKUP);

  const modal = document.getElementById('checkout-modal');
  const closeButton = modal.querySelector('#checkout-close');
  const form = modal.querySelector('#checkout-form');
  const submitButton = modal.querySelector('#checkout-submit');
  const statusNode = modal.querySelector('#checkout-status');
  const emailInput = modal.querySelector('#checkout-email');
  const durationInput = modal.querySelector('#checkout-duration');
  const turnstileHost = modal.querySelector('#checkout-turnstile');

  let turnstileWidgetId = null;
  let returnFocusTo = null;

  const renderTurnstile = async () => {
    try {
      const turnstile = await loadTurnstile();
      if (turnstileWidgetId === null) {
        turnstileWidgetId = turnstile.render(turnstileHost, { sitekey: TURNSTILE_SITE_KEY });
      } else {
        turnstile.reset(turnstileWidgetId);
      }
    } catch (error) {
      statusNode.textContent = error.message;
    }
  };

  const open = () => {
    returnFocusTo = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('checkout-modal-open');
    statusNode.textContent = '';
    submitButton.disabled = false;
    submitButton.textContent = 'Continue to secure checkout';
    emailInput.focus();
    renderTurnstile();
  };

  const close = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('checkout-modal-open');
    if (returnFocusTo instanceof HTMLElement) {
      returnFocusTo.focus();
    }
  };

  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href="#purchase"]') : null;
    if (link) {
      event.preventDefault();
      open();
    }
  });

  closeButton.addEventListener('click', close);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      close();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!modal.classList.contains('is-open')) {
      return;
    }
    if (event.key === 'Escape') {
      close();
      return;
    }
    // Keep Tab inside the dialog.
    if (event.key === 'Tab') {
      const focusable = [...modal.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!focusable.length) {
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!emailInput.value.trim()) {
      statusNode.textContent = 'Enter an email address to continue.';
      emailInput.focus();
      return;
    }

    if (!emailInput.checkValidity()) {
      statusNode.textContent = 'Enter a valid email address to continue.';
      emailInput.reportValidity();
      return;
    }

    const token = turnstileWidgetId !== null && window.turnstile
      ? window.turnstile.getResponse(turnstileWidgetId)
      : '';
    if (!token) {
      statusNode.textContent = 'Please complete the security check before purchasing.';
      return;
    }

    const durationDays = Number(durationInput.value);
    if (!Number.isFinite(durationDays) || durationDays <= 0) {
      statusNode.textContent = 'Select a valid billing cycle and try again.';
      return;
    }

    const checkoutEndpoint = runtimeConfig.checkoutUrl;
    if (!checkoutEndpoint) {
      statusNode.textContent = 'Checkout is temporarily unavailable. Please try again later or contact support.';
      return;
    }

    statusNode.textContent = 'Creating secure checkout session...';
    submitButton.disabled = true;
    submitButton.textContent = 'Redirecting...';

    // The worker has historically read either field name; both carry the same token.
    const payload = {
      tier: 'Pro',
      durationDays,
      email: emailInput.value.trim(),
      token,
      turnstileToken: token
    };

    try {
      const response = await fetch(checkoutEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        throw new Error(data?.error?.message || data?.message || 'Checkout failed. Please try again.');
      }

      const checkoutUrl = data?.url || data?.checkoutUrl;
      if (!checkoutUrl) {
        throw new Error('Checkout session was created but no redirect URL was returned.');
      }

      window.location.href = checkoutUrl;
    } catch (error) {
      statusNode.textContent = error instanceof Error ? error.message : 'Checkout failed. Please try again.';
      submitButton.disabled = false;
      submitButton.textContent = 'Continue to secure checkout';

      if (window.turnstile && turnstileWidgetId !== null) {
        try {
          window.turnstile.reset(turnstileWidgetId);
        } catch {
          // Ignore reset failures and allow users to retry manually.
        }
      }
    }
  });
}
