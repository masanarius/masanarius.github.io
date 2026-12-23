const labelColors = {
  journal: 'orange',
  international: 'blue',
  domestic: 'green',
  other: 'gray',
  award: 'yellow',
  fund: 'purple',
  thesis: 'pink'
};

const sectionHeadings = {
  journal: { ja: '原著論文', en: 'Journal Papers' },
  international: { ja: '国際会議での発表', en: 'Presentation at International Conferences' },
  domestic: { ja: '国内会議での発表', en: 'Presentation at Domestic Conferences' },
  other: { ja: 'その他の発表', en: 'Other Presentations' },
  award: { ja: '受賞', en: 'Awards' },
  fund: { ja: '助成金等', en: 'Funding' },
  thesis: { ja: '学位論文', en: 'Theses' }
};

window.currentLang = window.currentLang || 'ja';

function applyLang() {
  document.querySelectorAll('[data-lang]').forEach(el => {
    el.style.display = el.getAttribute('data-lang') === window.currentLang ? 'block' : 'none';
  });
  document.querySelectorAll('.lang-toggle').forEach(btn => {
    btn.textContent = window.currentLang === 'ja' ? 'English' : '日本語';
  });
}

function toggleLang() {
  window.currentLang = window.currentLang === 'ja' ? 'en' : 'ja';
  applyLang();
}

function createCategoryIndex(containerId = 'category-index') {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';
  const displayOrder = ['journal', 'international', 'domestic', 'other', 'award', 'fund', 'thesis'];

  displayOrder.forEach(label => {
    const color = labelColors[label] || 'gray';
    const heading = sectionHeadings[label];
    if (!heading) return;
    const link = document.createElement('a');
    link.href = `#section-${label}`;
    link.className = `text-sm text-gray-700 mr-4 mb-2 inline-flex items-center gap-2`;
    link.innerHTML = `
      <span class="inline-block w-3 h-3 bg-${color}-500 rounded"></span>
      <span data-lang="ja">${heading.ja}</span>
      <span data-lang="en">${heading.en}</span>
    `;
    container.appendChild(link);
  });
  applyLang();
}

function createCard(entry) {
  const labelColor = labelColors[entry.label?.trim()] || 'gray';
  const tagStyle = `bg-gray-100 text-xs px-1 py-0.5 rounded-none leading-tight`;

  const tagElems = [];
  for (let i = 1; i <= 5; i++) {
    const tagEn = entry[`tag${i}_en`];
    const tagJp = entry[`tag${i}_jp`];
    if (tagJp && tagJp.trim()) {
      tagElems.push(`<span class="${tagStyle}" data-lang="ja">${tagJp.trim()}</span>`);
    }
    if (tagEn && tagEn.trim()) {
      tagElems.push(`<span class="${tagStyle}" data-lang="en">${tagEn.trim()}</span>`);
    }
  }

  if (entry.url) {
    tagElems.push(`
      <span class="${tagStyle} flex items-center gap-1">
        <a href="${entry.url}" target="_blank" class="flex items-center gap-1">
          Link <img src="img/popup.png" alt="popup icon" class="w-3 h-3">
        </a>
      </span>
    `);
  }

  const partsEn = [entry.conference_en, entry.book_en, entry.issue, entry.vol, entry.no, entry.page].filter(x => x && x.trim()).join(', ');
  const partsJp = [entry.conference_jp, entry.book_jp, entry.issue, entry.vol, entry.no, entry.page].filter(x => x && x.trim()).join(', ');

  const monthYear = [entry.month, entry.year].filter(Boolean).join(' ');
  const dateStr = monthYear ? ', ' + monthYear + (entry.year ? '.' : '') : '';

  return `
    <div class="relative pl-4 mt-2 text-sm leading-tight">
      <div class="absolute left-0 top-[0.1rem] bottom-[0.0rem] w-0.5 bg-${labelColor}-500"></div>
      <div class="space-y-1">
        <h2 class="font-bold text-base">
          <span data-lang="ja">${entry.title_jp}</span>
          <span data-lang="en">${entry.title_en}</span>
        </h2>
        <p class="text-xs text-gray-700">
          <span data-lang="ja">${entry.author_jp}</span>
          <span data-lang="en">${entry.author_en}</span>
        </p>
        <p class="text-xs text-gray-700">
          <span data-lang="ja">${partsJp}${dateStr}</span>
          <span data-lang="en">${partsEn}${dateStr}</span>
        </p>
        ${entry.note_jp || entry.note_en ? `
          <p class="text-xs text-gray-700">
            <span data-lang="ja">${entry.note_jp || ''}</span>
            <span data-lang="en">${entry.note_en || ''}</span>
          </p>
        ` : ''}
        <div class="flex flex-wrap gap-1 pt-1">${tagElems.join('\n')}</div>
      </div>
    </div>
  `;
}

function createSectionHeading(titles, color, sectionId) {
  const wrapper = document.createElement('div');
  wrapper.className = 'relative pl-4 mt-0 mb-0 text-xl font-bold leading-tight flex items-center scroll-mt-24';

  const line = document.createElement('div');
  line.className = `absolute left-0 top-0 bottom-0 w-1.5 bg-${color}-500`;
  wrapper.appendChild(line);

  const heading = document.createElement('h2');
  heading.className = 'm-0';
  heading.id = sectionId;
  for (const [lang, text] of Object.entries(titles)) {
    const title = document.createElement('span');
    title.setAttribute('data-lang', lang);
    title.textContent = text;
    heading.appendChild(title);
  }

  wrapper.appendChild(heading);
  return wrapper;
}

function renderCards(data, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';

  const grouped = {};
  data.forEach(entry => {
    const label = entry.label?.trim() || 'unknown';
    if (!grouped[label]) grouped[label] = [];
    grouped[label].push(entry);
  });

  const displayOrder = ['journal', 'international', 'domestic', 'other', 'award', 'fund', 'thesis'];

  displayOrder.forEach(label => {
    const entries = grouped[label];
    if (!entries) return;

    const color = labelColors[label] || 'gray';

    const sectionId = `section-${label}`;
    const buttonId = `button-${label}`;

    const sectionWrapper = document.createElement('div');

    const heading = createSectionHeading(sectionHeadings[label], color, sectionId);

    const section = document.createElement('div');
    section.className = 'space-y-6';

    const buttonWrapper = document.createElement('div');
    buttonWrapper.className = 'flex justify-center mt-2';

    const button = document.createElement('button');
    button.id = buttonId;
    button.className = `mt-2 text-sm font-semibold text-${color}-700 bg-${color}-100 hover:bg-${color}-200 px-4 py-1 rounded transition`;
    button.innerHTML = 'Show All <span class="ml-1">▼</span>';

    let visibleCount = 1000;
    function renderSection(showAll = false) {
      const count = showAll ? entries.length : visibleCount;
      section.innerHTML = entries.slice(0, count).map(createCard).join('\n');
      if (count >= entries.length) button.style.display = 'none';
      applyLang();
    }

    button.addEventListener('click', () => {
      renderSection(true);
    });

    renderSection();

    sectionWrapper.appendChild(heading);
    sectionWrapper.appendChild(section);
    buttonWrapper.appendChild(button);
    sectionWrapper.appendChild(buttonWrapper);
    container.appendChild(sectionWrapper);
  });

  renderSummary(grouped);
  applyLang();
}

function fiscalYear(entry) {
  const months = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  const year = entry.year?.trim();
  const month = months.indexOf(entry.month?.trim().slice(0, 3).toLowerCase()) + 1;
  if (!/^\d{4}$/.test(year) || month < 1 || month > 12) return null;
  return Number(year) - (month < 4 ? 1 : 0);
}

function renderSummary(grouped) {
  const container = document.getElementById('works-summary');
  const labels = Object.keys(sectionHeadings).filter(label => grouped[label]?.length);
  const total = labels.reduce((sum, label) => sum + grouped[label].length, 0);
  if (!total) return;

  const bilingual = (ja, en) => `<span data-lang="ja">${ja}</span><span data-lang="en">${en}</span>`;
  const years = new Map();
  let offset = 0;
  const stops = labels.map(label => {
    for (const entry of grouped[label]) {
      const fy = fiscalYear(entry);
      if (!years.has(fy)) years.set(fy, { total: 0 });
      const row = years.get(fy);
      row[label] = (row[label] || 0) + 1;
      row.total++;
    }
    const start = offset;
    offset += grouped[label].length;
    return `${tailwind.colors[labelColors[label]][500]} ${start / total * 100}% ${offset / total * 100}%`;
  });
  const legend = labels.map(label => {
    const count = grouped[label].length;
    const title = sectionHeadings[label];
    return `<li class="flex items-center gap-3">
      <span class="w-3 h-3 rounded-sm shrink-0 bg-${labelColors[label]}-500"></span>
      <span class="flex-1">${bilingual(title.ja, title.en)}</span>
      <strong>${count}</strong>
      <span class="w-14 text-right text-gray-600">${(100 * count / total).toFixed(1)}%</span>
    </li>`;
  }).join('');

  const peak = Math.max(...Array.from(years.values(), row => row.total));
  const grades = ['B1', 'B2', 'B3', 'B4', 'M1', 'M2', 'D1', 'D2', 'D3'];
  const step = Math.ceil(peak / 5);
  const ceiling = Math.ceil((peak + 1) / step) * step;
  const grid = Array.from({ length: ceiling / step + 1 }, (_, i) => `
    <div class="absolute inset-x-0 border-t border-gray-200" style="bottom:${100 * i * step / ceiling}%">
      <span class="absolute right-full mr-2 -translate-y-1/2 text-xs text-gray-500">${i * step}</span>
    </div>`).join('');
  const bars = [...years.keys()].sort((a, b) => (a ?? Infinity) - (b ?? Infinity)).map(fy => {
    const row = years.get(fy);
    const segments = labels.filter(label => row[label]).map(label => {
      const title = sectionHeadings[label];
      return `<div class="bg-${labelColors[label]}-500 flex items-center justify-center text-xs font-semibold"
        style="height:${100 * row[label] / ceiling}%" title="${title.ja} / ${title.en} (${row[label]})">
        <span class="sr-only">${bilingual(title.ja, title.en)}</span>
        <span class="bg-white/90 rounded px-1 leading-tight">${row[label]}</span>
      </div>`;
    }).join('');
    return `<li class="relative flex-1 min-w-0 text-center">
      <div class="mx-auto h-full w-3/5 max-w-12 flex flex-col-reverse">
        ${segments}
        <strong class="mb-1">${row.total}</strong>
      </div>
      <div class="mt-2 text-xs font-medium">
        ${fy === null ? bilingual('年度不明', 'Unknown') : 'FY' + fy}
        <span class="block mt-1 text-gray-500">${grades[fy - 2018] || ''}</span>
      </div>
    </li>`;
  }).join('');

  // Keep the two-column layout with the markup that groups each chart and its heading.
  container.classList.add('grid', 'gap-10', 'lg:-mx-12', 'lg:grid-cols-[1fr_1.9fr]',
    'xl:-mx-32', 'xl:grid-cols-[2fr_3fr]');
  container.innerHTML = `
    <div class="min-w-0">
      <h2 class="text-xl font-bold mb-6">${bilingual('カテゴリー別の業績', 'Works by category')}</h2>
      <div class="flex flex-col items-center gap-6">
        <div class="w-48 h-48 shrink-0 rounded-full grid place-items-center" style="background:conic-gradient(${stops.join(',')})">
          <div class="w-32 h-32 rounded-full bg-white flex flex-col justify-center items-center">
            <span class="text-gray-500">${bilingual('合計', 'Total')}</span>
            <strong class="text-3xl">${total}</strong>
          </div>
        </div>
        <ul class="w-full max-w-xl space-y-3">${legend}</ul>
      </div>
    </div>
    <div class="min-w-0">
      <h2 class="text-xl font-bold mb-6">${bilingual('年度別の業績件数', 'Works by fiscal year')}</h2>
      <div class="text-xs text-gray-600">${bilingual('件数', 'Count')}</div>
      <div class="overflow-x-auto pt-4 pb-14">
        <div class="relative ml-7 h-72 lg:h-96 border-l border-gray-300" style="min-width:${years.size * 62}px">
          ${grid}
          <ul class="relative flex h-full">${bars}</ul>
        </div>
      </div>
    </div>`;
}

Papa.parse("csv/works.csv", {
  download: true,
  header: true,
  complete: function (results) {
    createCategoryIndex();
    renderCards(results.data, 'card-container');
  }
});

