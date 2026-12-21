'use strict';

let currentReport = null;

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'className') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k === 'onClick') node.addEventListener('click', v);
      else if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    }
  }
  if (Array.isArray(children)) {
    for (const child of children) {
      if (child === null || child === undefined) continue;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
  }
  return node;
}

function formatBytes(n) {
  if (n === null || n === undefined) return '—';
  return Number(n).toLocaleString('en-US') + ' B';
}

function statusBadge(status) {
  const s = String(status || 'UNKNOWN');
  let cls = 'badge-muted';
  if (s === 'PASS' || s === 'PASS_NONE_FOUND') cls = 'badge-pass';
  else if (s.includes('BLOCKED') || s === 'MISSING' || s === 'FAIL' || s === 'HASH_MISMATCH' || s === 'SIZE_MISMATCH') cls = 'badge-blocked';
  else if (s.includes('NOT') || s === 'DEFERRED' || s === 'FLAGGED') cls = 'badge-warn';
  return el('span', { className: `badge ${cls}`, text: s.replace(/_/g, ' ') });
}

function buildTable(headers, rows, rowClassFn) {
  const thead = el(
    'thead',
    null,
    [el('tr', null, headers.map((h) => el('th', { className: h.className || '', text: h.label })))]
  );
  const tbody = el(
    'tbody',
    null,
    rows.map((row) => {
      const cls = rowClassFn ? rowClassFn(row) : '';
      return el(
        'tr',
        cls ? { className: cls } : null,
        headers.map((h) => {
          const val = h.render(row);
          return el('td', { className: h.cellClass || '' }, [typeof val === 'string' ? val : val]);
        })
      );
    })
  );
  return el('div', { className: 'table-wrap' }, [el('table', null, [thead, tbody])]);
}

function renderBanner(data) {
  const banner = document.getElementById('statusBanner');
  banner.className = `banner ${data.overallStatus === 'PASS' ? 'banner-pass' : 'banner-blocked'}`;

  const badge = document.getElementById('overallBadge');
  badge.className = `badge ${data.overallStatus === 'PASS' ? 'badge-pass' : 'badge-blocked'}`;
  badge.textContent = data.overallStatus;

  const title = document.getElementById('bannerTitle');
  const meta = document.getElementById('bannerMeta');
  if (data.overallStatus === 'PASS') {
    title.textContent = 'Preflight PASS — All 5/5 required authority inputs, archives, and P10/P11 prompt bodies verified.';
    meta.textContent = `G01 v1.1.6 and G02 v1.0.2 preserved inside ${data.exportArchive.fileName}; Architecture v3.1.0, Prompt Package v2.2.0, and Master Operating Prompt v2.0.3 verified inside ${data.authorityArchive ? data.authorityArchive.fileName : 'supplementary archive'}.`;
  } else {
    title.textContent = `Preflight BLOCKED — ${data.blockers.length} required input(s) missing from repository.`;
    meta.textContent = `G01 v1.1.6 and G02 v1.0.2 verified byte-for-byte inside ${data.exportArchive.fileName}. P10/P11 implementation cannot start until all 5 required inputs match manifest SHA-256.`;
  }

  const kpiRow = document.getElementById('kpiRow');
  kpiRow.replaceChildren(
    makeKpi('Required Inputs', `${data.summary.requiredInputsPassed} / ${data.summary.requiredInputsTotal}`),
    makeKpi('Kit SHA256SUMS', `${data.summary.kitFilesPassed} / ${data.summary.kitFilesTotal}`),
    makeKpi('Prohibited Sources', String(data.summary.prohibitedSourcesFound)),
    makeKpi('G03 Scope', data.mandatoryExecutionOrder.join(' → ')),
    makeKpi('Android SDK / JDK', data.runtimeEnvironment.androidSdkOrJdkAvailable ? 'Available' : 'Not present')
  );

  document.getElementById('footerTimestamp').textContent = `Verified at ${data.generatedAtUtc} (${data.runtimeEnvironment.nodeVersion}, ${data.runtimeEnvironment.platform})`;
}

function makeKpi(label, value) {
  return el('div', { className: 'kpi' }, [
    el('div', { className: 'kpi-label', text: label }),
    el('div', { className: 'kpi-value', text: value }),
  ]);
}

function renderInputsPanel(data) {
  const panel = document.getElementById('tab-inputs');
  panel.replaceChildren();

  // Group approval order card
  const orderItems = [];
  data.mandatoryGroupApprovalOrder.forEach((g, idx) => {
    if (idx > 0) orderItems.push(el('span', { className: 'order-arrow', text: '→' }));
    let cls = 'order-node';
    if (data.requiredApprovedPredecessorGroups.includes(g)) cls += ' approved';
    else if (g === 'G03') cls += ' current';
    orderItems.push(el('span', { className: cls, text: g }));
  });

  panel.appendChild(
    el('div', { className: 'card' }, [
      el('h3', { text: 'Mandatory Group Approval Order & Predecessors' }),
      el('p', {
        className: 'card-sub',
        text: 'G03 predecessors are approved G01 v1.1.6 and G02 v1.0.2 (highlighted green). Internal execution order is P10 (M03) → P11 (M04).',
      }),
      el('div', { className: 'order-strip' }, orderItems),
    ])
  );

  // Stop conditions / blockers
  if (data.blockers.length > 0) {
    panel.appendChild(
      el('div', { className: 'card' }, [
        el('h3', { text: 'Active Stop Conditions (FAIL_CLOSED)' }),
        el('p', {
          className: 'card-sub',
          text: 'The following required external inputs from G03_REQUIRED_INPUTS_MANIFEST_v1.0.0.json are missing and block P10/P11 implementation:',
        }),
        el(
          'ul',
          { className: 'blocker-list' },
          data.blockers.map((b) =>
            el('li', null, [
              el('strong', { text: `${b.artifact || b.code}: ` }),
              b.detail,
            ])
          )
        ),
      ])
    );
  }

  // Required inputs table
  panel.appendChild(
    el('div', { className: 'card' }, [
      el('h3', { text: 'Required Source Artifacts (5 Manifest Entries)' }),
      el('p', {
        className: 'card-sub',
        text: 'Live SHA-256 and byte sizes recomputed directly on disk and inside the nested archive.',
      }),
      buildTable(
        [
          { label: 'ID', render: (r) => el('code', { text: r.id }) },
          { label: 'Artifact & Location', render: (r) => el('div', null, [
            el('div', { text: `${r.file} (v${r.version})` }),
            el('div', { className: 'mono', style: 'color:#526071;margin-top:2px', text: r.sourceLocation || 'Not found in repository' }),
          ]) },
          { label: 'Bytes', className: 'num', cellClass: 'num', render: (r) => formatBytes(r.actualSizeBytes) },
          { label: 'Expected SHA-256', cellClass: 'hash-cell', render: (r) => r.expectedSha256 },
          { label: 'Actual SHA-256', cellClass: 'hash-cell', render: (r) => r.actualSha256 || '—' },
          { label: 'Result', render: (r) => statusBadge(r.status) },
        ],
        data.requiredInputs
      ),
    ])
  );

  // Prompt locations
  panel.appendChild(
    el('div', { className: 'card' }, [
      el('h3', { text: 'Canonical Prompt Locations (P10 & P11)' }),
      el('p', {
        className: 'card-sub',
        text: 'Exact prompt bodies and acceptance criteria require the Original 24-Prompt Package v2.2.0 ZIP.',
      }),
      buildTable(
        [
          { label: 'Prompt', render: (p) => el('code', { text: p.prompt }) },
          { label: 'Module', render: (p) => el('code', { text: p.module }) },
          { label: 'Canonical Title', render: (p) => p.title },
          { label: 'Internal Path', render: (p) => p.internalPath || '—' },
          { label: 'SHA-256', cellClass: 'hash-cell', render: (p) => p.sha256 || '—' },
          { label: 'Status', render: (p) => statusBadge(p.status) },
        ],
        data.promptLocations
      ),
    ])
  );

  // Prohibited sources check
  panel.appendChild(
    el('div', { className: 'card' }, [
      el('h3', { text: 'Prohibited / Superseded Source Check' }),
      el('p', {
        className: 'card-sub',
        text: `Checked patterns: ${data.prohibitedSources.patternsChecked.join(', ')}.`,
      }),
      el('div', null, [
        statusBadge(data.prohibitedSources.status),
        document.createTextNode(
          `  ${data.prohibitedSources.matches.length} prohibited archive or version match(es) detected in repository root.`
        ),
      ]),
    ])
  );
}

function renderArchivesPanel(data) {
  const panel = document.getElementById('tab-archives');
  panel.replaceChildren();

  panel.appendChild(
    el('div', { className: 'card' }, [
      el('h3', { text: 'Outer Export Container' }),
      el('p', { className: 'card-sub', text: data.exportArchive.fileName }),
      el('div', { className: 'kv-grid' }, [
        kvItem('Size', formatBytes(data.exportArchive.sizeBytes)),
        kvItem('Valid ZIP / CRC-32', data.exportArchive.validZip ? 'PASS (0 errors)' : 'FAIL'),
        kvItem('Duplicate Paths', String(data.exportArchive.duplicatePaths.length)),
        kvItem('SHA-256', data.exportArchive.sha256 || '—'),
      ]),
      data.exportArchive.exportReport
        ? el('div', { style: 'margin-top:12px' }, [
            el('pre', { className: 'code-block', text: data.exportArchive.exportReport }),
          ])
        : null,
    ])
  );

  if (data.authorityArchive && data.authorityArchive.present) {
    const asums = data.authorityArchive.internalSha256Sums;
    panel.appendChild(
      el('div', { className: 'card' }, [
        el('h3', { text: 'Supplementary Authority Source Container' }),
        el('p', {
          className: 'card-sub',
          text: `${data.authorityArchive.fileName} — files under 99_SOURCE_PROVENANCE/ are strictly excluded as substitutes.`,
        }),
        el('div', { className: 'kv-grid' }, [
          kvItem('Size', formatBytes(data.authorityArchive.sizeBytes)),
          kvItem('Valid ZIP / CRC-32', data.authorityArchive.validZip ? 'PASS (0 errors)' : 'FAIL'),
          kvItem('Internal SHA256SUMS', asums ? `${asums.verified} / ${asums.total}` : '—'),
          kvItem('SHA-256', data.authorityArchive.sha256 || '—'),
        ]),
      ])
    );
  }

  panel.appendChild(
    el('div', { className: 'card' }, [
      el('h3', { text: 'Required Archive Integrity & Internal SHA256SUMS' }),
      el('p', {
        className: 'card-sub',
        text: 'Every non-directory entry inside present ZIPs is verified with Node.js native zlib.crc32() against the ZIP header CRC and cross-checked against internal SHA256SUMS.',
      }),
      buildTable(
        [
          { label: 'Archive', render: (a) => el('code', { text: a.id }) },
          { label: 'Filename', render: (a) => a.file },
          { label: 'Entries (Files)', className: 'num', cellClass: 'num', render: (a) => (a.entryCount !== null && a.entryCount !== undefined ? `${a.entryCount} (${a.fileCount})` : '—') },
          { label: 'CRC-32', render: (a) => (a.status === 'MISSING' ? '—' : a.crcValid ? 'PASS (0 bad)' : `${a.badCrcCount} bad`) },
          { label: 'Duplicates', className: 'num', cellClass: 'num', render: (a) => (a.entryCount !== null && a.entryCount !== undefined ? String(a.duplicatePaths.length) : '—') },
          {
            label: 'Internal SHA256SUMS',
            render: (a) => (a.internalSha256Sums ? `${a.internalSha256Sums.verified} / ${a.internalSha256Sums.total}` : '—'),
          },
          { label: 'Result', render: (a) => statusBadge(a.status) },
        ],
        data.archiveIntegrity
      ),
    ])
  );

  panel.appendChild(
    el('div', { className: 'card' }, [
      el('h3', { text: 'G03 Handoff Kit File Parity (SHA256SUMS.txt)' }),
      el('p', {
        className: 'card-sub',
        text: 'All 12 kit files are stored flattened at the repository root and verified byte-for-byte against SHA256SUMS.txt.',
      }),
      buildTable(
        [
          { label: 'Kit Path', render: (k) => el('code', { text: k.kitPath }) },
          { label: 'Bytes', className: 'num', cellClass: 'num', render: (k) => formatBytes(k.sizeBytes) },
          { label: 'Expected SHA-256', cellClass: 'hash-cell', render: (k) => k.expectedSha256 },
          { label: 'Actual SHA-256', cellClass: 'hash-cell', render: (k) => k.actualSha256 || '—' },
          { label: 'Status', render: (k) => statusBadge(k.status) },
        ],
        data.kitVerification
      ),
    ])
  );
}

function renderG01Panel(data) {
  const panel = document.getElementById('tab-g01');
  panel.replaceChildren();
  const g1 = data.g01Baseline;
  if (!g1) {
    panel.appendChild(el('div', { className: 'card', text: 'G01 baseline archive unavailable.' }));
    return;
  }

  panel.appendChild(
    el('div', { className: 'card' }, [
      el('h3', { text: 'P02 Gradle Module Map & Single-Owner Path Registry' }),
      el('p', {
        className: 'card-sub',
        text: 'Rows owned by G03 (P10 / M03 and P11 / M04) are highlighted. Shared root rule: ' + g1.sharedRootOwnerNote,
      }),
      buildTable(
        [
          { label: 'Gradle Module / Root Tree', render: (m) => el('code', { text: m.module }) },
          { label: 'Owning Prompt', render: (m) => el('code', { text: m.ownerPrompt }) },
          { label: 'Module ID(s)', render: (m) => el('code', { text: m.moduleIds }) },
          { label: 'Exclusive Production Path Prefix', render: (m) => el('code', { text: m.pathPrefix }) },
        ],
        g1.moduleMap,
        (m) => (m.ownerPrompt === 'P10' || m.ownerPrompt === 'P11' ? 'highlight-g03' : '')
      ),
    ])
  );

  panel.appendChild(
    el('div', { className: 'card' }, [
      el('h3', { text: 'P02 Public Contract Catalog (CTR-01 to CTR-10)' }),
      el('p', {
        className: 'card-sub',
        text: 'Each contract JSON schema hash is recomputed directly from the verified G01 v1.1.6 archive.',
      }),
      buildTable(
        [
          { label: 'ID', render: (c) => el('code', { text: `${c.id} v${c.version}` }) },
          { label: 'Producer → Consumer', render: (c) => `${c.producer} → ${c.consumers}` },
          { label: 'Purpose', render: (c) => c.purpose },
          { label: 'Schema SHA-256', cellClass: 'hash-cell', render: (c) => c.actualSha256 || '—' },
          { label: 'Match', render: (c) => statusBadge(c.hashMatch ? 'PASS' : 'HASH_MISMATCH') },
        ],
        g1.contracts
      ),
    ])
  );

  if (g1.dependencyGraphText) {
    panel.appendChild(
      el('div', { className: 'card' }, [
        el('h3', { text: 'P02 Acyclic Dependency Graph (DAG)' }),
        el('pre', { className: 'code-block', text: g1.dependencyGraphText }),
      ])
    );
  }
}

function renderG02Panel(data) {
  const panel = document.getElementById('tab-g02');
  panel.replaceChildren();
  const g2 = data.g02Baseline;
  if (!g2) {
    panel.appendChild(el('div', { className: 'card', text: 'G02 baseline archive unavailable.' }));
    return;
  }

  panel.appendChild(
    el('div', { className: 'card' }, [
      el('h3', { text: 'Inherited G02 Toolchain & Version Catalog (libs.versions.toml)' }),
      el('p', {
        className: 'card-sub',
        text: `Gradle Wrapper: ${g2.wrapperDistributionUrl || '—'} — G03 must inherit these exact pins without replacing G02 root files.`,
      }),
      el(
        'div',
        { className: 'kv-grid' },
        Object.entries(g2.versions || {}).map(([k, v]) => kvItem(k, v))
      ),
    ])
  );

  panel.appendChild(
    el('div', { className: 'card' }, [
      el('h3', { text: 'Preserved G02 P09 Validation Status (NOT_RUN & DEFERRED)' }),
      el('p', {
        className: 'card-sub',
        text: 'Physical Android hardware checks and GitHub provenance remain honestly recorded as NOT RUN / DEFERRED — never relabeled as PASS.',
      }),
      buildTable(
        [
          { label: 'ID', render: (i) => el('code', { text: i.id }) },
          { label: 'Criterion', render: (i) => i.criterion },
          { label: 'Status', render: (i) => statusBadge(i.status) },
          { label: 'Reason', render: (i) => i.reason || '—' },
        ],
        g2.notRunOrDeferredItems
      ),
    ])
  );

  panel.appendChild(
    el('div', { className: 'card' }, [
      el('h3', { text: 'G02 Root Template Files (P08_IMPLEMENTATION/production/templates/root/)' }),
      buildTable(
        [
          { label: 'Relative Template Path', render: (f) => el('code', { text: f.path }) },
          { label: 'Bytes', className: 'num', cellClass: 'num', render: (f) => formatBytes(f.sizeBytes) },
          { label: 'SHA-256', cellClass: 'hash-cell', render: (f) => f.sha256 },
        ],
        g2.templateFiles
      ),
    ])
  );

  if (g2.integrationSpec) {
    panel.appendChild(
      el('div', { className: 'card' }, [
        el('h3', { text: 'P08 Integration Root Specification' }),
        el('pre', { className: 'code-block', text: g2.integrationSpec }),
      ])
    );
  }
}

async function renderDocsPanel() {
  const panel = document.getElementById('tab-docs');
  if (panel.dataset.loaded === 'true') return;
  panel.replaceChildren(el('div', { className: 'card', text: 'Loading kit documents…' }));

  const res = await fetch('/api/docs');
  const { documents } = await res.json();

  const list = el('div', { className: 'doc-list' });
  const meta = el('div', { className: 'doc-meta', text: 'Select a document to inspect.' });
  const viewer = el('pre', { className: 'code-block', text: '' });

  async function selectDoc(name, btn) {
    list.querySelectorAll('.doc-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    meta.textContent = `Loading ${name}…`;
    const docRes = await fetch(`/api/docs/${encodeURIComponent(name)}`);
    const doc = await docRes.json();
    meta.textContent = `${doc.fileName}  •  ${formatBytes(doc.sizeBytes)}  •  SHA-256: ${doc.sha256}`;
    viewer.textContent = doc.content;
  }

  documents.forEach((name, idx) => {
    const btn = el('button', {
      type: 'button',
      className: 'doc-btn',
      text: name,
      onClick: () => selectDoc(name, btn),
    });
    list.appendChild(btn);
    if (idx === 0) setTimeout(() => selectDoc(name, btn), 0);
  });

  panel.replaceChildren(
    el('div', { className: 'card' }, [
      el('h3', { text: 'Imported Handoff Kit Documents' }),
      el('p', {
        className: 'card-sub',
        text: 'Read-only view of all text, Markdown, and JSON files present in the repository root.',
      }),
      el('div', { className: 'docs-layout' }, [
        list,
        el('div', null, [meta, viewer]),
      ]),
    ])
  );
  panel.dataset.loaded = 'true';
}

function kvItem(k, v) {
  return el('div', { className: 'kv-item' }, [
    el('div', { className: 'kv-k', text: k }),
    el('div', { className: 'kv-v', text: String(v) }),
  ]);
}

async function loadPreflight() {
  const refreshBtn = document.getElementById('refreshBtn');
  refreshBtn.disabled = true;
  refreshBtn.textContent = 'Verifying…';
  try {
    const res = await fetch('/api/preflight', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    currentReport = await res.json();
    renderBanner(currentReport);
    renderInputsPanel(currentReport);
    renderArchivesPanel(currentReport);
    renderG01Panel(currentReport);
    renderG02Panel(currentReport);
  } catch (err) {
    document.getElementById('bannerTitle').textContent = `Verification error: ${err.message}`;
  } finally {
    refreshBtn.disabled = false;
    refreshBtn.textContent = 'Re-verify';
  }
}

document.querySelectorAll('.tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    document.querySelectorAll('.tab').forEach((t) => {
      t.classList.toggle('active', t === tab);
      t.setAttribute('aria-selected', String(t === tab));
    });
    document.querySelectorAll('.panel').forEach((p) => {
      p.classList.toggle('active', p.id === `tab-${target}`);
    });
    if (target === 'docs') renderDocsPanel();
  });
});

document.getElementById('refreshBtn').addEventListener('click', loadPreflight);
loadPreflight();
