export const handleIsolatedPrint = (e: any, targetId: string) => {
  if (e) {
    e.preventDefault();
    e.stopPropagation();
  }
  
  document.body.classList.add('print-isolated');
  
  const el = document.getElementById(targetId);
  if (el) el.classList.add('isolated-target');
  
  const header = document.getElementById('global-print-header');
  if (header) header.classList.add('isolated-target');

  const footer = document.getElementById('global-print-footer');
  if (footer) footer.classList.add('isolated-target');

  const cleanup = () => {
    document.body.classList.remove('print-isolated');
    if (el) el.classList.remove('isolated-target');
    if (header) header.classList.remove('isolated-target');
    if (footer) footer.classList.remove('isolated-target');
    window.removeEventListener('afterprint', cleanup);
    window.removeEventListener('focus', cleanup);
    window.removeEventListener('mousemove', cleanup);
  };

  window.addEventListener('afterprint', cleanup);
  window.addEventListener('focus', cleanup);
  window.addEventListener('mousemove', cleanup);

  try {
    window.print();
  } catch (err) {
    console.error("Print failed", err);
  }
};
