const previewDialog = document.querySelector('#preview');
const previewContent = document.querySelector('#preview-content');
const externalLink = document.querySelector('#preview-external');
function demoUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url : null;
  } catch { return null; }
}
for (const slot of document.querySelectorAll('[data-repo]')) {
  const key = slot.dataset.repo;
  const title = slot.closest('article').querySelector('h3').textContent;
  const url = demoUrl(window.projectPreviews?.[key]);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'preview-open';
  button.textContent = 'Live Preview';
  button.setAttribute('aria-label',button.textContent + ' — ' + title);
  slot.after(button);
  button.addEventListener('click', () => {
    document.querySelector('#preview-name').textContent = title;
    externalLink.hidden = !url;
    document.querySelector('#preview-address').textContent = url ? url.href : 'Project preview';
    document.querySelector('#preview-refresh').hidden = !url;
    if (url) {
      externalLink.href = url.href;
      const frame = document.createElement('iframe');
      frame.title = title + ' live website';
      frame.setAttribute('sandbox','allow-forms allow-scripts allow-same-origin');
      frame.referrerPolicy = 'no-referrer';
      frame.src = url.href;
      previewContent.append(frame);
    } else {
      const empty = document.createElement('div');
      empty.className = 'preview-empty';
      empty.innerHTML = '<span aria-hidden="true">[ &gt;_ ]</span><p>Live preview coming soon</p>';
      previewContent.append(empty);
    }
    previewDialog.showModal();
  });
}
document.querySelector('#preview-close').addEventListener('click', () => previewDialog.close());
previewDialog.addEventListener('close', () => previewContent.replaceChildren());

document.querySelector('#preview-refresh').addEventListener('click', () => {
  const frame = previewContent.querySelector('iframe');
  if (frame) frame.src = frame.src;
});
