'use strict';
const form = document.querySelector('form');
const fields = form.querySelector('fieldset');
const distance = document.querySelector('#distance');
const slider = document.querySelector('#slider');
const double = document.querySelector('#double');
const statusText = document.querySelector('#status');
function syncSlider() {
  if (!distance.validity.valid) return;
  slider.value = distance.value;
  slider.setAttribute('aria-valuetext', `${distance.value} seconds`);
}
distance.addEventListener('input', syncSlider);
slider.addEventListener('input', () => {
  distance.value = slider.value;
  syncSlider();
});
(async () => {
  try {
    const { shortcuts } = await chrome.storage.local.get('shortcuts');
    const settings = YTPlayShortcuts.normalize(shortcuts || {});
    distance.value = settings.seekSeconds;
    syncSlider();
    double.checked = settings.doubleTapTracks;
    fields.disabled = false;
  } catch { statusText.textContent = 'Could not load settings. Reopen this panel to try again.'; }
})();
form.addEventListener('input', () => { statusText.textContent = ''; });
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  fields.disabled = true;
  try {
    await chrome.storage.local.set({ shortcuts: { seekSeconds: distance.valueAsNumber, doubleTapTracks: double.checked } });
    statusText.textContent = 'Settings saved.';
  } catch { statusText.textContent = 'Could not save settings. Please try again.'; }
  finally { fields.disabled = false; }
});
