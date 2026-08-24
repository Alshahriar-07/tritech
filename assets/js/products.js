/* ==========================================================================
   TRITECH COMPUTERS & ENGINEERS — PRODUCT CATALOGUE
   Data-driven rendering, category filtering, live search, sorting.
   Runs only on pages containing #productGrid.
   --------------------------------------------------------------------------
   01. Icon Library
   02. Catalogue Data
   03. Card Template
   04. Render
   05. Filter / Search / Sort
   06. Boot
   ========================================================================== */

'use strict';

(() => {
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  const { $, $$, debounce } = window.Tritech;

  /* ========================================================================
     01. ICON LIBRARY
     Stroke-based 24px SVGs, inherit currentColor. Kept here so the catalogue
     stays a single source of truth for both markup and data.
     ======================================================================== */
  const ICONS = {
    desktop: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    laptop:
      '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20M10 16h4"/>',
    server:
      '<rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><path d="M6 6.5h.01M6 17.5h.01"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
    keyboard:
      '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>',
    printer:
      '<path d="M6 9V3h12v6"/><rect x="2" y="9" width="20" height="8" rx="2"/><path d="M6 14h12v7H6z"/>',
    toner:
      '<path d="M4 8h16l-1.5 9.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5z"/><rect x="6" y="4" width="12" height="4" rx="1"/><path d="M10 12h4"/>',
    code: '<path d="m9 18-6-6 6-6M15 6l6 6-6 6"/>',
    database:
      '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    network:
      '<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4M5 16v-2h14v2"/>',
    wifi: '<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5.5 5.5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
    router:
      '<rect x="2" y="13" width="20" height="8" rx="2"/><path d="M6.5 17h.01M10 17h.01M12 9V5M8.5 8 12 4.5 15.5 8"/>',
    shield:
      '<path d="M12 2 4 6v6c0 5 3.4 8.8 8 10 4.6-1.2 8-5 8-10V6z"/><path d="m9 12 2 2 4-4"/>',
    fingerprint:
      '<path d="M12 10a2 2 0 0 1 2 2c0 3-.5 5.5-1.5 8"/><path d="M8.5 12a3.5 3.5 0 0 1 7 0c0 4-1 6.5-2 9"/><path d="M5 12a7 7 0 0 1 14 0c0 1.5-.2 3-.5 4.5"/><path d="M5.5 17.5c.6-1.5 1-3.4 1-5.5a5.5 5.5 0 0 1 11 0"/>',
    flame:
      '<path d="M12 2c1 4 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 .5 1 1 1.5 2 1.5C11 6 10.5 4 12 2z"/><path d="M4 20h16"/>',
    camera:
      '<path d="M3 7h11a2 2 0 0 1 2 2v6H5a2 2 0 0 1-2-2z"/><path d="m16 10 5-3v10l-5-3M7 15v5"/>',
    cctv: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v2M12 19v2"/>',
    phone:
      '<path d="M6.5 3h11a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 17.5 21h-11A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3z"/><path d="M9 7h6M9 11h6M9 15h3"/>',
    headset:
      '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="13" width="5" height="7" rx="2"/><rect x="17" y="13" width="5" height="7" rx="2"/><path d="M20 20a3 3 0 0 1-3 3h-3"/>',
    gps: '<path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    satellite:
      '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><path d="M5.6 5.6 7.8 7.8M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    layers:
      '<path d="m12 2 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
    monitor:
      '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4M8 21h8M6 8h6"/>',
    battery:
      '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M6 11v2M10 11v2"/>',
    plug: '<path d="M9 2v6M15 2v6M6 8h12v3a6 6 0 0 1-12 0z"/><path d="M12 17v5"/>',
  };

  const icon = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${
      ICONS[name] || ICONS.box
    }</svg>`;

  /* ========================================================================
     02. CATALOGUE DATA
     Reflects Tritech's actual supply lines. `tag` drives the corner badge.
     ======================================================================== */
  const PRODUCTS = [
    /* --- Computer Hardware --- */
    {
      name: 'Branded & Assembled Desktops',
      cat: 'hardware',
      catLabel: 'Computer Hardware',
      icon: 'desktop',
      tag: 'Best Seller',
      desc: 'Business desktops configured for office, design and engineering workloads, supplied with warranty and on-site setup.',
      specs: ['Intel / AMD', 'Custom build', 'Warranty'],
    },
    {
      name: 'Laptops & Notebooks',
      cat: 'hardware',
      catLabel: 'Computer Hardware',
      icon: 'laptop',
      desc: 'Corporate-grade notebooks and ultrabooks from leading brands, delivered imaged and ready to deploy.',
      specs: ['Corporate models', 'Bulk supply', 'Imaging'],
    },
    {
      name: 'Servers & Storage',
      cat: 'hardware',
      catLabel: 'Computer Hardware',
      icon: 'server',
      desc: 'Tower and rack servers, NAS units and RAID storage sized for your data growth, with installation and migration.',
      specs: ['Rack / Tower', 'RAID', 'Backup'],
    },
    {
      name: 'Components & Spare Parts',
      cat: 'hardware',
      catLabel: 'Computer Hardware',
      icon: 'chip',
      desc: 'Processors, memory, SSDs, hard drives, motherboards and power supplies held for fast replacement.',
      specs: ['SSD / HDD', 'RAM', 'PSU'],
    },
    {
      name: 'Monitors & Displays',
      cat: 'hardware',
      catLabel: 'Computer Hardware',
      icon: 'monitor',
      desc: 'Office, professional and large-format displays with mounting, calibration and cable management.',
      specs: ['FHD / 4K', 'Mounts', 'Multi-screen'],
    },
    {
      name: 'Accessories & Peripherals',
      cat: 'hardware',
      catLabel: 'Accessories',
      icon: 'keyboard',
      desc: 'Keyboards, mice, headsets, webcams, docking stations, cables and UPS units for the full workstation.',
      specs: ['Ergonomic', 'Docking', 'Cabling'],
    },
    {
      name: 'UPS & Power Protection',
      cat: 'hardware',
      catLabel: 'Accessories',
      icon: 'battery',
      desc: 'Line-interactive and online UPS systems that keep critical machines running through grid interruptions.',
      specs: ['Online / Line', 'Battery service', 'Sizing'],
    },

    /* --- Software --- */
    {
      name: 'Business & Office Software',
      cat: 'software',
      catLabel: 'Software',
      icon: 'layers',
      desc: 'Genuine licensed productivity, operating system and utility software with licence tracking and renewal reminders.',
      specs: ['Genuine licence', 'Volume', 'Renewals'],
    },
    {
      name: 'Custom Software Development',
      cat: 'software',
      catLabel: 'Software',
      icon: 'code',
      tag: 'In-House',
      desc: 'Bespoke management, inventory, HR and reporting systems built by our own development team to your process.',
      specs: ['Web based', 'Reporting', 'Support'],
    },
    {
      name: 'Database & Backup Solutions',
      cat: 'software',
      catLabel: 'Software',
      icon: 'database',
      desc: 'Database deployment, scheduled backup automation and tested restore procedures for business continuity.',
      specs: ['Scheduled', 'Off-site', 'Restore drills'],
    },
    {
      name: 'Antivirus & Endpoint Security',
      cat: 'software',
      catLabel: 'Software',
      icon: 'shield',
      desc: 'Centrally managed endpoint protection across every workstation, with policy control and reporting.',
      specs: ['Central console', 'Licensing', 'Policy'],
    },

    /* --- Networking --- */
    {
      name: 'Structured Cabling',
      cat: 'networking',
      catLabel: 'Networking',
      icon: 'network',
      desc: 'Cat6 and fibre backbone cabling, patch panels, racks and labelled termination to a documented standard.',
      specs: ['Cat6 / Fibre', 'Patch panel', 'Certified'],
    },
    {
      name: 'Switches & Routers',
      cat: 'networking',
      catLabel: 'Networking',
      icon: 'router',
      desc: 'Managed and unmanaged switching, enterprise routers and firewalls configured, secured and documented.',
      specs: ['Managed', 'VLAN', 'Firewall'],
    },
    {
      name: 'Enterprise Wi-Fi',
      cat: 'networking',
      catLabel: 'Networking',
      icon: 'wifi',
      desc: 'Site-surveyed access point deployment with seamless roaming, guest isolation and central management.',
      specs: ['Site survey', 'Roaming', 'Guest SSID'],
    },

    /* --- Printing --- */
    {
      name: 'Printers & Multifunction Devices',
      cat: 'printing',
      catLabel: 'Printing',
      icon: 'printer',
      desc: 'Laser, inkjet and multifunction printers supplied, networked and maintained under a single agreement.',
      specs: ['Laser / Inkjet', 'Network', 'AMC'],
    },
    {
      name: 'PolyToner Refill Service',
      cat: 'printing',
      catLabel: 'Toner',
      icon: 'toner',
      tag: 'Save 70%',
      desc: 'Professionally refilled toner delivering OEM-comparable output at a fraction of the cost of new cartridges.',
      specs: ['Up to 70% saving', 'OEM quality', 'Eco friendly'],
    },
    {
      name: 'Remanufactured Cartridges',
      cat: 'printing',
      catLabel: 'Toner',
      icon: 'box',
      tag: 'Go Green',
      desc: 'Cartridges stripped, cleaned, re-parted and refilled to specification, then tested before dispatch.',
      specs: ['Tested', 'Recycled shell', 'Warranty'],
    },
    {
      name: 'Corporate Consumable Supply',
      cat: 'printing',
      catLabel: 'Corporate Supply',
      icon: 'plug',
      desc: 'Scheduled delivery of toner, paper, media and IT consumables against an annual corporate agreement.',
      specs: ['Scheduled', 'Contract rate', 'Single invoice'],
    },

    /* --- Security Systems --- */
    {
      name: 'Analogue CCTV Systems',
      cat: 'security',
      catLabel: 'CCTV',
      icon: 'camera',
      desc: 'HD analogue camera systems with DVR recording, remote viewing and configurable retention.',
      specs: ['HD', 'DVR', 'Remote view'],
    },
    {
      name: 'IP CCTV & NVR',
      cat: 'security',
      catLabel: 'IP CCTV',
      icon: 'cctv',
      tag: 'Popular',
      desc: 'Megapixel IP cameras with NVR storage, motion analytics and secure access from phone or desktop.',
      specs: ['2MP–8MP', 'NVR', 'Analytics'],
    },
    {
      name: 'Access Control Systems',
      cat: 'security',
      catLabel: 'Access Control',
      icon: 'fingerprint',
      desc: 'Card, PIN and biometric door control with time-attendance reporting and zone-level permissions.',
      specs: ['Biometric', 'Card / PIN', 'Attendance'],
    },
    {
      name: 'Fire Alarm Systems',
      cat: 'security',
      catLabel: 'Fire Alarm',
      icon: 'flame',
      desc: 'Addressable and conventional fire detection with control panels, sounders and scheduled testing.',
      specs: ['Addressable', 'Panel', 'Testing'],
    },
    {
      name: 'GPS Vehicle Tracking',
      cat: 'security',
      catLabel: 'GPS Tracking',
      icon: 'gps',
      desc: 'Fleet tracking with live location, route history, geo-fencing alerts and fuel monitoring reports.',
      specs: ['Live tracking', 'Geo-fence', 'Reports'],
    },

    /* --- Communication --- */
    {
      name: 'PABX Systems',
      cat: 'communication',
      catLabel: 'PABX',
      icon: 'headset',
      desc: 'Digital and hybrid PABX exchanges for multi-extension offices, with programming and extension cabling.',
      specs: ['Hybrid', 'Multi-line', 'Programming'],
    },
    {
      name: 'IP Phone Solutions',
      cat: 'communication',
      catLabel: 'IP Phone',
      icon: 'phone',
      desc: 'VoIP handsets and IP-PBX deployment that cut call costs and unify branch communication over your network.',
      specs: ['VoIP', 'IP-PBX', 'Branch link'],
    },
    {
      name: 'Intercom Systems',
      cat: 'communication',
      catLabel: 'Intercom',
      icon: 'satellite',
      desc: 'Audio and video intercom for entrances, floors and gates, integrated with door release and access control.',
      specs: ['Audio / Video', 'Door release', 'Multi-unit'],
    },
  ];

  /* ========================================================================
     03. CARD TEMPLATE
     ======================================================================== */
  const cardHTML = (product, index) => `
    <article class="card product-card hover-lift"
             data-cat="${product.cat}"
             data-name="${product.name.toLowerCase()}"
             data-keywords="${(product.catLabel + ' ' + product.specs.join(' ')).toLowerCase()}"
             data-reveal="up"
             style="animation-delay:${(index % 3) * 80}ms">
      <div class="product-card__media">
        ${product.tag ? `<span class="badge product-card__tag">${product.tag}</span>` : ''}
        ${icon(product.icon)}
      </div>
      <div class="product-card__body">
        <p class="product-card__cat">${product.catLabel}</p>
        <h3>${product.name}</h3>
        <p>${product.desc}</p>
        <ul class="spec-list">
          ${product.specs.map((s) => `<li>${s}</li>`).join('')}
        </ul>
        <div class="product-card__foot">
          <span class="badge badge--soft">Corporate rate</span>
          <a class="link-underline text-sm" href="contact.html?product=${encodeURIComponent(
            product.name
          )}">
            Request quote
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </a>
        </div>
      </div>
    </article>
  `;

  /* ========================================================================
     04. RENDER
     ======================================================================== */
  const emptyState = $('#productEmpty');
  const countEl = $('#productCount');

  function render(list) {
    grid.innerHTML = list.map(cardHTML).join('');

    // Cards render after the reveal observer has already run, so show them.
    requestAnimationFrame(() => {
      $$('[data-reveal]', grid).forEach((el) => el.classList.add('is-revealed'));
    });

    emptyState?.classList.toggle('is-visible', list.length === 0);

    if (countEl) {
      countEl.textContent =
        list.length === PRODUCTS.length
          ? `Showing all ${PRODUCTS.length} products`
          : `Showing ${list.length} of ${PRODUCTS.length} products`;
    }
  }

  /* ========================================================================
     05. FILTER / SEARCH / SORT
     ======================================================================== */
  const state = { cat: 'all', query: '', sort: 'default' };

  function apply() {
    const q = state.query.trim().toLowerCase();

    let list = PRODUCTS.filter((p) => {
      const matchesCat = state.cat === 'all' || p.cat === state.cat;
      const haystack = `${p.name} ${p.catLabel} ${p.desc} ${p.specs.join(' ')}`.toLowerCase();
      const matchesQuery = q === '' || haystack.includes(q);
      return matchesCat && matchesQuery;
    });

    if (state.sort === 'az') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (state.sort === 'za') {
      list = [...list].sort((a, b) => b.name.localeCompare(a.name));
    } else if (state.sort === 'featured') {
      list = [...list].sort(
        (a, b) => (b.tag ? 1 : 0) - (a.tag ? 1 : 0)
      );
    }

    render(list);
  }

  // --- Category chips ---
  $$('[data-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('[data-filter]').forEach((c) => {
        c.classList.remove('is-active');
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('is-active');
      chip.setAttribute('aria-pressed', 'true');
      state.cat = chip.dataset.filter;
      apply();
    });
  });

  // --- Live search ---
  const search = $('#productSearch');
  search?.addEventListener(
    'input',
    debounce((e) => {
      state.query = e.target.value;
      apply();
    }, 180)
  );

  // Escape clears the field.
  search?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.target.value = '';
      state.query = '';
      apply();
    }
  });

  // --- Sort select ---
  $('#productSort')?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    apply();
  });

  // --- Reset button inside the empty state ---
  $('#productReset')?.addEventListener('click', () => {
    state.cat = 'all';
    state.query = '';
    state.sort = 'default';
    if (search) search.value = '';
    const sortEl = $('#productSort');
    if (sortEl) sortEl.value = 'default';
    $$('[data-filter]').forEach((c) => {
      const isAll = c.dataset.filter === 'all';
      c.classList.toggle('is-active', isAll);
      c.setAttribute('aria-pressed', String(isAll));
    });
    apply();
  });

  /* ========================================================================
     06. BOOT
     Honour a ?category= parameter so deep links from the mega menu land
     on a pre-filtered view.
     ======================================================================== */
  const param = new URLSearchParams(window.location.search).get('category');
  if (param && PRODUCTS.some((p) => p.cat === param)) {
    state.cat = param;
    $$('[data-filter]').forEach((c) => {
      const match = c.dataset.filter === param;
      c.classList.toggle('is-active', match);
      c.setAttribute('aria-pressed', String(match));
    });
  }

  apply();
})();