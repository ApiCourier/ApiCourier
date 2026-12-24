// Post-checkout landing page.
//
// Stripe redirects here with ?session_id=cs_... (the {CHECKOUT_SESSION_ID}
// template the create-checkout worker puts in success_url). Fulfilment happens
// server-side off the checkout.session.completed webhook, so this page never
// calls an API — it only surfaces the session id as a support reference.

const SESSION_ID_PATTERN = /^cs_[A-Za-z0-9_]+$/;

function readSessionId() {
  const value = new URLSearchParams(window.location.search).get('session_id');
  if (!value) {
    return '';
  }

  // Rendered into the DOM, so only accept the shape Stripe actually produces.
  return SESSION_ID_PATTERN.test(value) ? value : '';
}

const sessionId = readSessionId();
const container = document.getElementById('checkout-reference');
const target = document.getElementById('checkout-session-id');

if (sessionId && container && target) {
  target.textContent = sessionId;
  container.classList.remove('hidden');
}
