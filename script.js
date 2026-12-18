const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');
const briefDialog = document.getElementById('brief-dialog');
const briefForm = document.getElementById('brief-form');
const briefResult = document.getElementById('brief-result');
const briefText = document.getElementById('brief-text');
const copyStatus = document.getElementById('copy-status');
let projectBrief = '';

const emailField = document.createElement('label');
emailField.append('Your email');
const emailInput = document.createElement('input');
emailInput.name = 'email';
emailInput.type = 'email';
emailInput.autocomplete = 'email';
emailInput.required = true;
emailInput.placeholder = 'you@yourbusiness.com';
emailField.append(emailInput);
briefForm.elements.name.closest('label').after(emailField);

const briefSubmit = briefForm.querySelector('[type="submit"]');
briefSubmit.firstChild.textContent = 'Email my brief ';
briefForm.querySelector('.form-note').textContent = 'Your email app will open with the brief. Review it and press Send to deliver.';

const emailBriefLink = document.createElement('a');
emailBriefLink.className = 'button button-lime';
emailBriefLink.innerHTML = 'Email this brief <span aria-hidden="true">↗</span>';
briefResult.insertBefore(emailBriefLink, document.getElementById('copy-brief'));

document.addEventListener('click', (event) => {
  const control = event.target.closest('a, button, summary, input, select, textarea');
  if (!control || control.matches(':disabled')) return;
  control.classList.remove('click-glow');
  void control.offsetWidth;
  control.classList.add('click-glow');
  window.setTimeout(() => control.classList.remove('click-glow'), 650);
});

menuToggle.addEventListener('click', () => {
  const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isExpanded));
  menuToggle.setAttribute('aria-label', isExpanded ? 'Open navigation' : 'Close navigation');
  navigation.classList.toggle('is-open', !isExpanded);
});

navigation.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeNavigation);
});

document.querySelectorAll('[data-nav]').forEach((link) => {
  if (link.dataset.nav === document.body.dataset.page) {
    link.classList.add('is-current');
    link.setAttribute('aria-current', 'page');
  }
});

function closeNavigation() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
  navigation.classList.remove('is-open');
}

function openBrief(service = '') {
  closeNavigation();
  briefForm.hidden = false;
  briefResult.hidden = true;
  copyStatus.textContent = '';
  briefForm.reset();
  const serviceSelect = briefForm.elements.service;
  if (service) serviceSelect.value = service;
  briefDialog.showModal();
}

document.querySelectorAll('[data-open-brief]').forEach((button) => {
  button.addEventListener('click', () => openBrief(button.dataset.service || ''));
});

document.querySelector('.dialog-close').addEventListener('click', () => briefDialog.close());
briefDialog.addEventListener('click', (event) => {
  if (event.target === briefDialog) briefDialog.close();
});
briefDialog.addEventListener('close', () => {
  briefForm.hidden = false;
  briefResult.hidden = true;
});

briefForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(briefForm);
  projectBrief = [
    'Project brief for Kuza Kreative',
    `Name: ${formData.get('name')}`,
    `Reply email: ${formData.get('email')}`,
    `Business: ${formData.get('brand') || 'Not specified'}`,
    `Interested in: ${formData.get('service')}`,
    `Project idea: ${formData.get('goals')}`,
  ].join('\n');
  const subject = `Project brief from ${formData.get('brand') || formData.get('name')}`;
  const emailUrl = `mailto:kuzakreative@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(projectBrief)}`;
  emailBriefLink.href = emailUrl;
  briefText.textContent = projectBrief;
  document.getElementById('result-message').textContent = 'Your email app will open with this brief addressed to Kuza Kreative. Review it, then press Send.';
  briefForm.hidden = true;
  briefResult.hidden = false;
  emailBriefLink.focus();
  window.location.href = emailUrl;
});

async function copyBrief() {
  try {
    await navigator.clipboard.writeText(projectBrief);
    copyStatus.textContent = 'Copied. Your brief is ready to share with Abdullatif and Gatwiri.';
  } catch {
    copyStatus.textContent = 'Select and copy the brief above to share it with Abdullatif and Gatwiri.';
  }
}

document.getElementById('copy-brief').addEventListener('click', copyBrief);
const currentYear = document.getElementById('current-year');
if (currentYear) currentYear.textContent = new Date().getFullYear();

const logo = document.querySelector('[data-logo] img');
logo.addEventListener('load', () => logo.parentElement.classList.add('has-logo'));
logo.addEventListener('error', () => logo.parentElement.classList.add('logo-missing'));

document.querySelectorAll('[data-client-image]').forEach((image) => {
  const revealImage = () => {
    if (image.naturalWidth > 0) image.parentElement.classList.add('has-logo');
  };
  image.addEventListener('load', revealImage);
  revealImage();
});

const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const subject = `Project enquiry from ${formData.get('name')}`;
    const body = [
      `Name: ${formData.get('name')}`,
      `Email: ${formData.get('email')}`,
      `Interested in: ${formData.get('service')}`,
      '',
      String(formData.get('message')),
    ].join('\n');
    document.getElementById('contact-form-status').textContent = 'Opening your email app with this project enquiry.';
    window.location.href = `mailto:kuzakreative@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
