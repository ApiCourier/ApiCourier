// Contact form. There is no contact endpoint: the form validates client-side, then opens a
// pre-filled email to LINKS.supportEmail in the visitor's own mail app.
import { LINKS } from './content/links.mjs';

const TOPICS = {
  general: { label: 'Question', hint: '' },
  licensing: { label: 'Licensing', hint: 'Write from the email you used at checkout so we can find your license.' },
  billing: {
    label: 'Billing',
    hint: 'To cancel, change your card or download invoices, <a class="text-link-inline" href="/support#billing-management">request a billing link</a> instead: it’s instant.'
  },
  team: { label: 'Team (coming after 1.0)', hint: 'Tell us your team size and which shared features matter most. We will email you when Team is ready.' },
  enterprise: { label: 'Enterprise', hint: 'Tell us your team size and what you need: custom terms, a DPA, an SLA, security review.' },
  partnership: { label: 'Partnership', hint: '' }
};

const form = document.getElementById('contact-form');
const topicSelect = document.getElementById('contact-topic');
const topicHint = document.getElementById('contact-topic-hint');
const nameInput = document.getElementById('contact-name');
const subjectInput = document.getElementById('contact-subject');
const messageInput = document.getElementById('contact-message');
const statusNode = document.getElementById('contact-status');

const mailto = `mailto:${LINKS.supportEmail}`;
for (const link of document.querySelectorAll('[data-contact-email]')) {
  link.href = mailto;
}

function showTopicHint() {
  const topic = TOPICS[topicSelect.value];
  topicHint.innerHTML = topic?.hint ?? '';
}

function setFieldError(input, message) {
  const errorNode = document.getElementById(`${input.id}-error`);
  if (errorNode) {
    errorNode.textContent = message;
  }
  if (message) {
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.removeAttribute('aria-invalid');
  }
}

function validate(input) {
  const value = input.value.trim();
  if (!value) {
    return input === subjectInput ? 'Enter a subject.' : 'Enter a message.';
  }
  if (input === messageInput && value.length < 10) {
    return 'Add a little more detail (at least 10 characters).';
  }
  return '';
}

function setStatus(message, kind = '') {
  statusNode.textContent = message;
  statusNode.classList.toggle('is-error', kind === 'error');
  statusNode.classList.toggle('is-ok', kind === 'ok');
}

if (form && topicSelect && topicHint && subjectInput && messageInput && statusNode) {
  // /contact?topic=team preselects a topic (linked from the support page and pricing).
  const requested = new URLSearchParams(window.location.search).get('topic');
  if (requested && Object.hasOwn(TOPICS, requested)) {
    topicSelect.value = requested;
  }
  showTopicHint();
  topicSelect.addEventListener('change', showTopicHint);

  for (const input of [subjectInput, messageInput]) {
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true' && !validate(input)) {
        setFieldError(input, '');
      }
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const invalid = [];
    for (const input of [subjectInput, messageInput]) {
      const message = validate(input);
      setFieldError(input, message);
      if (message) {
        invalid.push(input);
      }
    }

    if (invalid.length > 0) {
      setStatus(invalid.length === 1 ? 'One field needs attention.' : `${invalid.length} fields need attention.`, 'error');
      invalid[0].focus();
      return;
    }

    const topic = TOPICS[topicSelect.value] ?? TOPICS.general;
    const name = nameInput?.value.trim() ?? '';
    const subject = `[${topic.label}] ${subjectInput.value.trim()}`;
    const body = name ? `${messageInput.value.trim()}\n\n${name}` : messageInput.value.trim();

    setStatus(`Opening your email app. If nothing happens, write to ${LINKS.supportEmail} directly.`, 'ok');
    window.location.href = `${mailto}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
