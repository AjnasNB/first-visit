const maxSize = 25 * 1024 * 1024;
const maxPages = 100;
let pendingLibrary;

function loadLibrary() {
  if (!pendingLibrary) {
    pendingLibrary = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = './vendor/pdf-lib.min.js';
      script.onload = () => resolve(window.PDFLib);
      script.onerror = () => { pendingLibrary = undefined; reject(new Error('PDF editor unavailable')); };
      document.head.append(script);
    });
  }
  return pendingLibrary;
}

export function setupPdfEditor(el, status, label) {
  const input = el('pdf-file');
  const list = el('pdf-pages');
  const download = el('export-pdf');
  let current = null;
  let pages = [];
  let sequence = 0;
  let exporting = false;

  function createButton(text, detail, disabled, onClick) {
    const button = document.createElement('button');
    button.className = 'button outline';
    button.type = 'button';
    button.textContent = text;
    button.setAttribute('aria-label', text + ' · ' + detail);
    button.disabled = disabled;
    button.addEventListener('click', onClick);
    return button;
  }

  function refresh(focus) {
    const rows = pages.map((page, index) => {
      const item = document.createElement('li');
      const selection = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = page.keep;
      checkbox.disabled = exporting;
      const detail = label('page') + ' ' + (page.index + 1);
      const text = document.createTextNode(detail + ' · ' + page.rotation + '°');
      selection.append(checkbox, text);
      checkbox.addEventListener('change', () => {
        page.keep = checkbox.checked;
        download.disabled = !pages.some(entry => entry.keep);
      });
      const actions = document.createElement('div');
      actions.className = 'row';
      const move = offset => {
        [pages[index], pages[index + offset]] = [pages[index + offset], pages[index]];
        refresh({ index: index + offset, action: offset < 0 ? 0 : 1 });
      };
      actions.append(
        createButton(label('up'), detail, exporting || index === 0, () => move(-1)),
        createButton(label('down'), detail, exporting || index === pages.length - 1, () => move(1)),
        createButton(label('rotate'), detail, exporting, () => {
          page.rotation = (page.rotation + 90) % 360;
          refresh({ index, action: 2 });
        }),
      );
      item.append(selection, actions);
      return item;
    });
    list.replaceChildren(...rows);
    download.disabled = exporting || !pages.some(page => page.keep);
    if (focus) {
      const target = rows[focus.index]?.querySelectorAll('button')[focus.action];
      if (target && !target.disabled) target.focus();
      else rows[focus.index]?.querySelector('input')?.focus();
    }
  }

  input.addEventListener('change', async () => {
    const id = ++sequence;
    const file = input.files[0];
    current = null;
    pages = [];
    refresh();
    if (!file) { status(''); return; }
    status('pdfRead');
    try {
      if (!file.size || file.size > maxSize) throw new Error('Invalid size');
      const lib = await loadLibrary();
      const source = await lib.PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
      if (!source.getPageCount() || source.getPageCount() > maxPages) throw new Error('Invalid page count');
      if (id !== sequence) return;
      current = { lib, source, name: file.name.replace(/\.pdf$/i, '') };
      pages = source.getPages().map((page, index) => ({ index, keep: true, rotation: page.getRotation().angle }));
      refresh();
      status('pdfEdit');
    } catch {
      if (id === sequence) status('pdfError', true);
    }
  });

  download.addEventListener('click', async () => {
    if (exporting || !current) return;
    const id = sequence;
    const job = current;
    const selection = pages.filter(page => page.keep).map(page => ({ ...page }));
    exporting = true;
    refresh();
    try {
      const output = await job.lib.PDFDocument.create();
      const copies = await output.copyPages(job.source, selection.map(page => page.index));
      copies.forEach((page, index) => {
        page.setRotation(job.lib.degrees(selection[index].rotation));
        output.addPage(page);
      });
      const bytes = await output.save();
      if (id !== sequence) return;
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = job.name + '-edited.pdf';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      status('pdfDone');
    } catch {
      if (id === sequence) status('pdfExportError', true);
    } finally {
      exporting = false;
      refresh();
    }
  });
  return { refresh };
}
