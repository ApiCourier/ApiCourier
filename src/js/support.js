import { getRuntimeConfig } from './runtime-config.js';

const runtimeConfig = getRuntimeConfig();
const form = document.getElementById('billing-portal-form');
const emailInput = document.getElementById('billing-portal-email');
const submitButton = document.getElementById('billing-portal-submit');
const statusNode = document.getElementById('billing-portal-status');
const turnstileHost = document.getElementById('billing-portal-turnstile');
const errorNode = document.getElementById('billing-portal-error');

const workerBaseUrl = runtimeConfig.workerBaseUrl;
const portalSessionEndpoint = buildPortalSessionEndpoint(workerBaseUrl);
const portalTurnstileEnabled = runtimeConfig.featureFlags.portalTurnstile;
const portalTurnstileSiteKey = runtimeConfig.turnstile.portalSiteKey;
let portalTurnstileWidgetId = null;

function buildPortalSessionEndpoint(baseUrl) {
  if (!baseUrl) {
    return '';
  }

  try {
    return new URL('/create-portal-session', baseUrl).toString();
  } catch {
    return '';
  }
}

function renderPortalTurnstileWithRetry(renderAttempt = 0) {
  if (!portalTurnstileEnabled || !turnstileHost || !portalTurnstileSiteKey) {
    return null;
  }

  if (window.turnstile) {
    portalTurnstileWidgetId = window.turnstile.render(turnstileHost, {
      sitekey: portalTurnstileSiteKey
    });
    return portalTurnstileWidgetId;
  }

  if (renderAttempt >= 20) {
    console.warn('[billing-portal] Turnstile script was not ready after retries.');
    return null;
  }

  window.setTimeout(() => {
    renderPortalTurnstileWithRetry(renderAttempt + 1);
  }, 250);

  return null;
}

async function createPortalSession(email, turnstileToken) {
  if (!portalSessionEndpoint) {
    throw new Error('Unable to open billing portal. Please try again.');
  }

  const payload = {
    email: email.trim()
  };

  if (turnstileToken) {
    payload.turnstileToken = turnstileToken;
  }

  const response = await fetch(portalSessionEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    mode: 'cors',
    credentials: 'omit',
    body: JSON.stringify(payload)
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    console.warn('[billing-portal] Portal session request failed.', {
      status: response.status,
      statusText: response.statusText,
      hasServerMessage: Boolean(data?.error?.message || data?.message)
    });
    throw new Error(data?.error?.message || data?.message || 'Unable to open billing portal. Please try again.');
  }

  // The License API never hands out a portal link here: it emails one to the address
  // on file and always answers with the same generic message, so nobody can open
  // someone else's billing portal (or learn whether an email is a customer).
  return data?.message || 'If the account exists, a billing link will be emailed shortly.';
}

// Status line under the button: one live region, tinted for errors and success.
function setStatus(message, kind = '') {
  statusNode.textContent = message;
  statusNode.classList.toggle('is-error', kind === 'error');
  statusNode.classList.toggle('is-ok', kind === 'ok');
}

// Field error: tied to the input via aria-describedby; the input is marked invalid and focused.
function setFieldError(message) {
  if (errorNode) {
    errorNode.textContent = message;
  }
  if (message) {
    emailInput.setAttribute('aria-invalid', 'true');
    emailInput.focus();
  } else {
    emailInput.removeAttribute('aria-invalid');
  }
}

if (form && emailInput && submitButton && statusNode) {
  renderPortalTurnstileWithRetry();

  emailInput.addEventListener('input', () => {
    if (emailInput.getAttribute('aria-invalid') === 'true' && emailInput.checkValidity()) {
      setFieldError('');
      setStatus('');
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    if (!email) {
      setFieldError('Enter the billing email used at checkout.');
      setStatus('');
      return;
    }

    if (!emailInput.checkValidity()) {
      setFieldError('Enter a valid email address, like you@company.com.');
      setStatus('');
      return;
    }

    setFieldError('');

    const turnstileToken = portalTurnstileEnabled && portalTurnstileWidgetId !== null && window.turnstile
      ? window.turnstile.getResponse(portalTurnstileWidgetId)
      : '';
    if (portalTurnstileEnabled && !turnstileToken) {
      setStatus('Please complete the security check before continuing.', 'error');
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';
    setStatus('Requesting a secure billing link...');

    try {
      const message = await createPortalSession(email, turnstileToken);
      setStatus(`${message} Check your inbox (and spam folder) for a link from ApiCourier.`, 'ok');
      submitButton.textContent = 'Link requested';
    } catch (error) {
      console.error('[billing-portal] Failed to create portal session.', {
        message: error instanceof Error ? error.message : 'Unknown error'
      });
      setStatus(error instanceof Error ? error.message : 'Unable to open billing portal. Please try again.', 'error');
      submitButton.disabled = false;
      submitButton.textContent = 'Email me a billing link';
    }
  });
}
