// Build narrow-screen views from the published tables so rewards have a single source.
(() => {
  function addView(table, label, options, render) {
    const view = document.createElement('div');
    view.className = 'crystal-mobile-view';
    const result = document.createElement('table');
    if (options.length) {
      const field = document.createElement('label');
      field.append(label);
      const select = document.createElement('select');
      for (const name of options) select.add(new Option(name));
      select.addEventListener('change', () => render(result, select.selectedIndex));
      field.append(select);
      view.append(field);
    }
    render(result, 0);
    view.append(result);
    table.parentElement.before(view);
    table.parentElement.classList.add('crystal-wide-view');
  }

  function buildTable(result, headers, rows, values) {
    result.replaceChildren();
    const head = result.createTHead().insertRow();
    for (const title of headers) {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = title;
      head.append(cell);
    }
    const body = result.createTBody();
    for (const source of rows) {
      const row = body.insertRow();
      row.className = source.className;
      if (source.parentElement.tagName === 'TFOOT') row.classList.add('total');
      values(source).forEach((value, i) => {
        const cell = document.createElement(i ? 'td' : 'th');
        if (!i) cell.scope = 'row';
        if (typeof value === 'string') cell.textContent = value;
        else {
          cell.className = value.className;
          cell.append(...Array.from(value.childNodes, node => node.cloneNode(true)));
        }
        row.append(cell);
      });
    }
  }

  const bundles = document.querySelector('#crystalBundlesDialog');
  if (bundles) {
    const [building, pioneer] = bundles.querySelectorAll('.bundle-popup-details table');
    if (building) addView(building, 'Building', ['Crystal Mine', 'Research Center'], (result, i) => {
      buildTable(result, ['Level', 'Price', 'Crystals'], building.tBodies[0].rows,
        row => [row.cells[0], row.cells[1 + i * 2], row.cells[2 + i * 2]]);
    });
    if (pioneer) {
      const headings = Array.from(pioneer.tHead.rows[0].cells, cell => cell.textContent);
      for (const row of pioneer.tBodies[0].rows) {
        Array.from(row.cells).forEach((cell, i) => cell.dataset.label = headings[i]);
      }
      pioneer.classList.add('crystal-pioneer');
    }
    for (const table of bundles.querySelectorAll('.bundle-full table')) {
      const prices = Array.from(table.tHead.rows[0].cells).slice(1);
      addView(table, 'Bundle price', prices.map(cell => cell.textContent), (result, i) => {
        buildTable(result, ['Reward', prices[i].textContent], table.tBodies[0].rows,
          row => [row.cells[0], row.cells[i + 1]]);
      });
    }
  }

  const karuak = document.querySelector('#crystalKaruakDialog .kk-scroll table');
  if (karuak) {
    const difficulties = Array.from(karuak.tHead.querySelectorAll('[scope="colgroup"]'), cell => cell.textContent.trim());
    const rows = [...karuak.tBodies[0].rows, ...karuak.tFoot.rows];
    addView(karuak, 'Difficulty', difficulties, (result, i) => {
      buildTable(result, ['Level', 'Crystals', 'Coins'], rows,
        row => [row.cells[0], row.cells[2 + i * 2], row.cells[3 + i * 2]]);
      rows.forEach((source, index) => {
        const production = source.cells[1].textContent.trim();
        if (production === '—') return;
        const boost = document.createElement('small');
        boost.textContent = production;
        boost.title = 'Crystal production';
        result.tBodies[0].rows[index].cells[0].append(boost);
      });
    });
  }
})();
