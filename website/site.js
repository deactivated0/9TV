document.querySelectorAll('[data-copy]').forEach(button => {
  button.addEventListener('click', async () => {
    const box = button.closest('.codebox');
    const status = box.querySelector('.copy-status');
    try {
      await navigator.clipboard.writeText(box.querySelector('code').textContent);
      status.textContent = 'Copied to clipboard.';
    } catch {
      status.textContent = 'Select the text to copy it.';
    }
  });
});
