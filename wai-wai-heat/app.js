(() => {
  const STORAGE_KEY = 'waiwai_campus_heat_v1';

  const INITIAL_CAMPUSES = [
    { id: 'ju-kol', name: 'Jadavpur University, Kolkata', region: 'East & North-East', heat: 14850, students: 312 },
    { id: 'iit-guwahati', name: 'IIT Guwahati', region: 'East & North-East', heat: 14200, students: 289 },
    { id: 'du-north', name: 'Delhi University (North Campus)', region: 'North', heat: 13640, students: 340 },
    { id: 'cotton-ghy', name: 'Cotton University, Guwahati', region: 'East & North-East', heat: 12180, students: 245 },
    { id: 'sxc-kol', name: "St. Xavier's College, Kolkata", region: 'East & North-East', heat: 11490, students: 221 },
    { id: 'nehu-shl', name: 'NEHU, Shillong', region: 'East & North-East', heat: 10950, students: 198 },
    { id: 'iit-kgp', name: 'IIT Kharagpur', region: 'East & North-East', heat: 10320, students: 215 },
    { id: 'christ-blr', name: 'Christ University, Bengaluru', region: 'South', heat: 9840, students: 204 },
    { id: 'nit-silchar', name: 'NIT Silchar', region: 'East & North-East', heat: 9120, students: 176 },
    { id: 'presidency-kol', name: 'Presidency University, Kolkata', region: 'East & North-East', heat: 8650, students: 162 },
    { id: 'vit-vellore', name: 'VIT Vellore', region: 'South', heat: 8340, students: 190 },
    { id: 'gauhati-uni', name: 'Gauhati University', region: 'East & North-East', heat: 7890, students: 158 },
    { id: 'sxc-mum', name: "St. Xavier's College, Mumbai", region: 'West', heat: 7450, students: 147 },
    { id: 'bhu-varanasi', name: 'BHU, Varanasi', region: 'North', heat: 7120, students: 154 },
    { id: 'tezpur-uni', name: 'Tezpur University', region: 'East & North-East', heat: 6680, students: 132 },
    { id: 'symbiosis-pune', name: 'Symbiosis International, Pune', region: 'West', heat: 6190, students: 128 },
    { id: 'nit-trichy', name: 'NIT Trichy', region: 'South', heat: 5740, students: 119 },
    { id: 'iit-delhi', name: 'IIT Delhi', region: 'North', heat: 5490, students: 115 }
  ];

  const REWARDS = [
    {
      id: 'spotify-student',
      category: 'platform',
      partner: 'SPOTIFY',
      icon: '🎧',
      title: 'Spotify Premium 1-Month Pass',
      desc: 'Ad-free K-pop & late-night hostel study playlists on us.',
      cost: 25,
      tag: 'Digital Token'
    },
    {
      id: 'zomato-crave',
      category: 'platform',
      partner: 'ZOMATO',
      icon: '🍜',
      title: 'Zomato ₹150 Midnight Drop',
      desc: 'Flat ₹150 off midnight food & snack orders on campus.',
      cost: 30,
      tag: 'Partner Voucher'
    },
    {
      id: 'bms-concert',
      category: 'platform',
      partner: 'BOOKMYSHOW',
      icon: '🎤',
      title: '₹250 Concert & Cinema Pass',
      desc: 'Save on K-pop screenings, fests & weekend movie nights.',
      cost: 45,
      tag: 'Entertainment Token'
    },
    {
      id: 'myntra-drip',
      category: 'platform',
      partner: 'MYNTRA',
      icon: '🧢',
      title: 'Myntra ₹300 Streetwear Drop',
      desc: 'Gen-Z Seoul-inspired oversized tees & campus drip.',
      cost: 55,
      tag: 'Partner Voucher'
    },
    {
      id: 'gaming-card',
      category: 'platform',
      partner: 'STEAM / BGMI',
      icon: '🎮',
      title: '₹200 Gaming Top-Up Token',
      desc: 'Redeemable on Steam Wallet or mobile esports credits.',
      cost: 40,
      tag: 'Gaming Token'
    },
    {
      id: 'ww-2pack',
      category: 'waiwai',
      partner: 'WAI WAI',
      icon: '🔥',
      title: 'Buy 2 Get 1 Free Veg Masala',
      desc: 'Show code at campus canteen or partner quick-commerce.',
      cost: 15,
      tag: 'Next Purchase Offer'
    },
    {
      id: 'ww-hostel-box',
      category: 'waiwai',
      partner: 'WAI WAI',
      icon: '📦',
      title: '40% Off Hostel 12-Pack Box',
      desc: 'Stock up your dorm shelf with crunchy brown masala.',
      cost: 35,
      tag: 'Next Purchase Offer'
    },
    {
      id: 'ww-kwave-kit',
      category: 'waiwai',
      partner: 'WAI WAI × K-WAVE',
      icon: '✨',
      title: 'Holo Chopsticks + Photocard Set',
      desc: 'Limited Crunch Era metallic chopsticks & collectible card.',
      cost: 65,
      tag: 'Limited Merch'
    }
  ];

  const SAMPLE_CODES = {
    'WAI-MASALA-100': { baseHeat: 100, label: 'Veg Masala 70g Pack' },
    'WAI-CRUNCH-150': { baseHeat: 150, label: 'Crunchy Hostel Combo' },
    'WAI-SOUP-200': { baseHeat: 200, label: 'Hot Masala Soup Edition' },
    'WAI-KPOP-350': { baseHeat: 350, label: 'Limited K-Wave Stage Drop' }
  };

  let state = {
    campuses: structuredClone(INITIAL_CAMPUSES),
    user: null, // { name, authMethod, contact, campusId, campusName, vibe, heat, tokens, packs, usedCodes, history, vouchers }
    pendingQrCode: '',
    activeAuthTab: 'google',
    generatedOtp: '',
    rewardCategory: 'all',
    regionFilter: 'all',
    chartSearch: ''
  };

  // DOM helpers
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function showToast(msg) {
    const container = $('#toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3800);
  }

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.campuses) && parsed.campuses.length) {
        state.campuses = parsed.campuses;
      }
      if (parsed.user) {
        state.user = parsed.user;
      }
    } catch (_) {
      // ignore storage errors
    }
  }

  function saveLocalState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          campuses: state.campuses,
          user: state.user
        })
      );
    } catch (_) {
      // ignore storage errors
    }
  }

  async function syncServerState() {
    try {
      const res = await fetch('/api/state');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.campuses) && data.campuses.length) {
        // Merge server campus scores with local updates (keep highest so neither loses progress)
        const byId = new Map(state.campuses.map((c) => [c.id, c]));
        for (const sc of data.campuses) {
          const existing = byId.get(sc.id);
          if (!existing || sc.heat > existing.heat) {
            byId.set(sc.id, sc);
          }
        }
        state.campuses = Array.from(byId.values());
        saveLocalState();
        renderAll();
      }
    } catch (_) {
      // Static file mode — localStorage handles persistence cleanly
    }
  }

  async function postToServer(path, payload) {
    try {
      await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (_) {
      // Ignore when running purely client-side
    }
  }

  function getSortedCampuses() {
    return [...state.campuses].sort((a, b) => b.heat - a.heat);
  }

  function getCampusRank(campusId) {
    const sorted = getSortedCampuses();
    const idx = sorted.findIndex((c) => c.id === campusId);
    return idx >= 0 ? idx + 1 : null;
  }

  function getHeatTier(heat) {
    if (heat >= 1000) return 'WAI WAI ALL-KILL';
    if (heat >= 500) return 'SPICY MAIN DANCER';
    if (heat >= 250) return 'MASALA BIAS';
    if (heat >= 100) return 'CRUNCH ROOKIE';
    return 'MILD CRUNCH';
  }

  function getNextMilestone(heat) {
    const milestones = [250, 500, 1000, 2000, 5000];
    const next = milestones.find((m) => heat < m) || Math.ceil((heat + 100) / 1000) * 1000;
    const prev = milestones.filter((m) => m <= heat).pop() || 0;
    const pct = Math.min(100, Math.max(0, Math.round(((heat - prev) / (next - prev)) * 100)));
    return { next, pct };
  }

  function populateCampusSelect(filterText = '') {
    const select = $('#campus-select');
    const prevVal = select.value;
    const query = filterText.trim().toLowerCase();
    const sorted = [...state.campuses].sort((a, b) => a.name.localeCompare(b.name));
    const filtered = query ? sorted.filter((c) => c.name.toLowerCase().includes(query) || c.region.toLowerCase().includes(query)) : sorted;

    select.innerHTML = '<option value="">-- Choose your College Campus --</option>';
    for (const c of filtered) {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.name} (${c.region})`;
      select.appendChild(opt);
    }

    const customOpt = document.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = '+ My campus is not listed (Add Campus)';
    select.appendChild(customOpt);

    if (prevVal && Array.from(select.options).some((o) => o.value === prevVal)) {
      select.value = prevVal;
    }
  }

  function renderAuthOrStudio() {
    const authCard = $('#auth-gate-card');
    const studioCard = $('#student-studio-card');
    const navLoginBtn = $('#btn-nav-login');
    const navUserPill = $('#nav-user-pill');

    if (!state.user) {
      authCard.classList.remove('hidden');
      studioCard.classList.add('hidden');
      navLoginBtn.classList.remove('hidden');
      navUserPill.classList.add('hidden');
      return;
    }

    authCard.classList.add('hidden');
    studioCard.classList.remove('hidden');
    navLoginBtn.classList.add('hidden');
    navUserPill.classList.remove('hidden');

    const u = state.user;
    $('#nav-heat-val').textContent = u.heat.toLocaleString();
    $('#nav-token-val').textContent = u.tokens.toLocaleString();

    $('#card-avatar').textContent = (u.name || 'W').charAt(0).toUpperCase();
    $('#card-handle').textContent = u.name.startsWith('@') ? u.name : `@${u.name}`;
    $('#card-campus').textContent = u.campusName;
    $('#card-auth-method').textContent = u.authMethod === 'google' ? `Google (${u.contact})` : `Phone (+91 ${u.contact})`;
    $('#card-vibe').textContent = u.vibe;
    $('#card-tier').textContent = getHeatTier(u.heat);

    const rank = getCampusRank(u.campusId);
    $('#card-campus-rank').textContent = rank ? `#${rank}` : '#--';

    $('#stat-my-heat').textContent = u.heat.toLocaleString();
    $('#stat-my-tokens').textContent = u.tokens.toLocaleString();
    $('#stat-my-packs').textContent = u.packs;
    const streakMult = Math.min(1.5, 1 + u.packs * 0.1).toFixed(1);
    $('#stat-streak').textContent = `⚡ ${streakMult}x Streak`;

    const { next, pct } = getNextMilestone(u.heat);
    $('#milestone-text').textContent = `Next Bonus Token Drop at ${next.toLocaleString()} Heat`;
    $('#milestone-pct').textContent = `${pct}%`;
    $('#milestone-bar').style.width = `${pct}%`;

    // Update sample chip disabled states for already used codes
    $$('.sample-chip').forEach((chip) => {
      const code = chip.dataset.code;
      chip.disabled = u.usedCodes.includes(code);
    });

    if (state.pendingQrCode) {
      $('#coupon-input').value = state.pendingQrCode;
      state.pendingQrCode = '';
      showToast('Packet QR code loaded! Click DROP CODE to claim your Heat.');
    }
  }

  function renderRewards() {
    const grid = $('#rewards-grid');
    const cat = state.rewardCategory;
    const items = cat === 'all' ? REWARDS : REWARDS.filter((r) => r.category === cat);

    grid.innerHTML = items
      .map((r) => {
        const canAfford = state.user && state.user.tokens >= r.cost;
        const btnLabel = !state.user
          ? 'Login to Redeem'
          : canAfford
            ? 'Redeem Drop'
            : `Need ${r.cost - state.user.tokens} more`;
        return `
        <article class="reward-card">
          <div>
            <div class="reward-top">
              <span class="reward-partner-badge">${r.partner}</span>
              <span class="reward-cost">🪙 ${r.cost} Tokens</span>
            </div>
            <div class="reward-icon">${r.icon}</div>
            <h3 class="reward-title">${r.title}</h3>
            <p class="reward-desc">${r.desc}</p>
          </div>
          <div class="reward-footer">
            <span class="reward-tag">${r.tag}</span>
            <button
              type="button"
              class="btn btn-sm ${canAfford ? 'btn-yellow' : 'btn-secondary'} btn-redeem-reward"
              data-reward-id="${r.id}"
            >
              ${btnLabel}
            </button>
          </div>
        </article>`;
      })
      .join('');
  }

  function renderCampusChart() {
    const allSorted = getSortedCampuses();
    const top1 = allSorted[0];
    if (top1) {
      $('#hero-top-campus-text').innerHTML = `#1 HOTTEST CAMPUS RIGHT NOW: <strong>${top1.name}</strong> (${top1.heat.toLocaleString()} 🔥)`;
    }

    // Filter by region & search
    const q = state.chartSearch.trim().toLowerCase();
    const filtered = allSorted.filter((c) => {
      const regionMatch = state.regionFilter === 'all' || c.region === state.regionFilter;
      const searchMatch = !q || c.name.toLowerCase().includes(q) || c.region.toLowerCase().includes(q);
      return regionMatch && searchMatch;
    });

    // Callout for logged-in student's campus
    const callout = $('#my-campus-callout');
    if (state.user) {
      const myRank = getCampusRank(state.user.campusId);
      const myCampus = allSorted.find((c) => c.id === state.user.campusId);
      if (myCampus && myRank) {
        callout.classList.remove('hidden');
        $('#callout-campus-name').textContent = `${myCampus.name} (#${myRank})`;
        if (myRank === 1) {
          $('#callout-gap-text').textContent = '👑 Leading All-India! Keep dropping packs to defend #1.';
        } else {
          const above = allSorted[myRank - 2];
          const gap = Math.max(1, above.heat - myCampus.heat + 1);
          $('#callout-gap-text').textContent = `• Only ${gap.toLocaleString()} Heat to overtake #${myRank - 1}!`;
        }
      }
    } else {
      callout.classList.add('hidden');
    }

    // Top 3 Podium (always reflects filtered top 3 or global top 3)
    const podiumItems = (state.regionFilter === 'all' && !q ? allSorted : filtered).slice(0, 3);
    const podiumOrder = podiumItems.length === 3 ? [podiumItems[1], podiumItems[0], podiumItems[2]] : podiumItems;
    const podiumGrid = $('#podium-grid');

    podiumGrid.innerHTML = podiumOrder
      .map((c) => {
        const globalRank = allSorted.findIndex((x) => x.id === c.id) + 1;
        const badge = globalRank === 1 ? '👑 #1 HOTTEST CAMPUS' : globalRank === 2 ? '🥈 #2 RUNNER-UP' : '🥉 #3 ON FIRE';
        return `
        <div class="podium-card podium-${globalRank}">
          <div class="podium-rank">${badge}</div>
          <h3 class="podium-name">${c.name}</h3>
          <p class="podium-meta">${c.region} • ${c.students.toLocaleString()} Students</p>
          <div class="podium-score">${c.heat.toLocaleString()} 🔥</div>
        </div>`;
      })
      .join('');

    // Table Rows
    const maxHeat = allSorted[0]?.heat || 1;
    const rowsEl = $('#chart-rows');
    if (!filtered.length) {
      rowsEl.innerHTML = '<div class="chart-row"><span></span><span>No matching college found.</span></div>';
      return;
    }

    rowsEl.innerHTML = filtered
      .map((c) => {
        const globalRank = allSorted.findIndex((x) => x.id === c.id) + 1;
        const pct = Math.max(6, Math.round((c.heat / maxHeat) * 100));
        const isMine = state.user && state.user.campusId === c.id;
        return `
        <div class="chart-row ${isMine ? 'is-user-campus' : ''}">
          <span class="row-rank">#${globalRank}</span>
          <span class="row-campus-name">${c.name} ${isMine ? '⭐ (You)' : ''}</span>
          <span class="row-region">${c.region}</span>
          <span class="row-students">${c.students.toLocaleString()}</span>
          <div class="row-heat-wrap">
            <span class="row-heat-val">${c.heat.toLocaleString()} 🔥</span>
            <div class="row-heat-bar"><div class="row-heat-fill" style="width:${pct}%"></div></div>
          </div>
        </div>`;
      })
      .join('');
  }

  function renderVault() {
    const vouchersEl = $('#vault-vouchers');
    const historyEl = $('#vault-history');

    if (!state.user) {
      vouchersEl.innerHTML = '<p class="empty-state">Login and redeem rewards above to collect your voucher codes here.</p>';
      historyEl.innerHTML = '<p class="empty-state">No packet codes dropped yet. Scan a Wai Wai pack to start earning Heat!</p>';
      return;
    }

    if (!state.user.vouchers.length) {
      vouchersEl.innerHTML = '<p class="empty-state">No rewards claimed yet. Drop packet codes to earn Wai Tokens!</p>';
    } else {
      vouchersEl.innerHTML = state.user.vouchers
        .map(
          (v) => `
        <div class="vault-item">
          <div>
            <strong>${v.title}</strong>
            <div class="vault-code">${v.voucherCode}</div>
            <small style="color:var(--muted)">${v.partner} • ${v.date}</small>
          </div>
          <button type="button" class="btn btn-secondary btn-sm btn-copy-code" data-copy="${v.voucherCode}">Copy</button>
        </div>`
        )
        .join('');
    }

    if (!state.user.history.length) {
      historyEl.innerHTML = '<p class="empty-state">No packet codes dropped yet. Try a sample packet code above!</p>';
    } else {
      historyEl.innerHTML = state.user.history
        .map(
          (h) => `
        <div class="vault-item">
          <div>
            <strong class="vault-code">${h.code}</strong>
            <div style="font-size:0.82rem;color:var(--muted)">${h.label} • ${h.date}</div>
          </div>
          <span style="font-weight:800;color:var(--ww-yellow)">+${h.heatEarned} 🔥</span>
        </div>`
        )
        .join('');
    }
  }

  function renderAll() {
    renderAuthOrStudio();
    renderRewards();
    renderCampusChart();
    renderVault();
  }

  // Event Handlers
  function bindEvents() {
    // Auth Tabs
    $$('.auth-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.authTab;
        state.activeAuthTab = target;
        $$('.auth-tab').forEach((t) => {
          const active = t.dataset.authTab === target;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        $('#pane-google').classList.toggle('hidden', target !== 'google');
        $('#pane-phone').classList.toggle('hidden', target !== 'phone');
        $('#auth-error').classList.add('hidden');
      });
    });

    // Quick Demo Google fill
    $('#btn-google-quick').addEventListener('click', () => {
      $('#google-email').value = 'aanya.kpop@jadavpur.edu.in';
      if (!$('#student-name').value.trim()) {
        $('#student-name').value = 'Aanya_Crunch';
      }
      showToast('Demo Google campus account ready!');
    });

    // Phone OTP generator
    $('#btn-send-otp').addEventListener('click', () => {
      const phone = $('#phone-number').value.replace(/\D/g, '');
      if (phone.length !== 10) {
        $('#auth-error').textContent = 'Enter a valid 10-digit Indian mobile number first.';
        $('#auth-error').classList.remove('hidden');
        return;
      }
      $('#auth-error').classList.add('hidden');
      const otp = String(Math.floor(1000 + Math.random() * 9000));
      state.generatedOtp = otp;
      $('#otp-box').classList.remove('hidden');
      $('#otp-demo-hint').textContent = `(Demo OTP: ${otp})`;
      $('#otp-input').value = otp;
      showToast(`OTP ${otp} sent to +91 ${phone}`);
    });

    // Campus search filter
    $('#campus-search').addEventListener('input', (e) => {
      populateCampusSelect(e.target.value);
    });

    // Custom campus toggle
    $('#campus-select').addEventListener('change', (e) => {
      $('#custom-campus-wrap').classList.toggle('hidden', e.target.value !== '__custom__');
    });

    // Login Form Submit
    $('#login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('#auth-error');
      errBox.classList.add('hidden');

      let contact = '';
      if (state.activeAuthTab === 'google') {
        const email = $('#google-email').value.trim();
        if (!email || !email.includes('@')) {
          errBox.textContent = 'Please enter a valid Google or college email address (or click Use Demo Google).';
          errBox.classList.remove('hidden');
          return;
        }
        contact = email;
      } else {
        const phone = $('#phone-number').value.replace(/\D/g, '');
        const otp = $('#otp-input').value.trim();
        if (phone.length !== 10) {
          errBox.textContent = 'Please enter a 10-digit mobile number.';
          errBox.classList.remove('hidden');
          return;
        }
        if (!state.generatedOtp || otp !== state.generatedOtp) {
          errBox.textContent = 'Click Send OTP and enter the 4-digit OTP code.';
          errBox.classList.remove('hidden');
          return;
        }
        contact = phone;
      }

      const studentName = $('#student-name').value.trim() || 'WaiWai_Stan';
      const vibe = $('#noodle-vibe').value;
      const selectedCampusVal = $('#campus-select').value;

      let campusObj = null;
      if (!selectedCampusVal) {
        errBox.textContent = 'Please select your College Campus so your Heat Score ranks your college.';
        errBox.classList.remove('hidden');
        return;
      }

      if (selectedCampusVal === '__custom__') {
        const customName = $('#custom-campus-name').value.trim();
        const customRegion = $('#custom-campus-region').value;
        if (customName.length < 3) {
          errBox.textContent = 'Please enter your College / University name.';
          errBox.classList.remove('hidden');
          return;
        }
        const customId = 'custom-' + customName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28);
        campusObj = state.campuses.find((c) => c.id === customId);
        if (!campusObj) {
          campusObj = { id: customId, name: customName, region: customRegion, heat: 100, students: 1 };
          state.campuses.push(campusObj);
        } else {
          campusObj.students += 1;
        }
      } else {
        campusObj = state.campuses.find((c) => c.id === selectedCampusVal);
        if (campusObj) {
          campusObj.students += 1;
        }
      }

      state.user = {
        name: studentName,
        authMethod: state.activeAuthTab,
        contact,
        campusId: campusObj.id,
        campusName: campusObj.name,
        vibe,
        heat: 0,
        tokens: 0,
        packs: 0,
        usedCodes: [],
        history: [],
        vouchers: []
      };

      saveLocalState();
      populateCampusSelect();
      renderAll();
      showToast(`Welcome ${studentName}! Your ${campusObj.name} Heat Pass is live 🔥`);

      postToServer('/api/login', {
        campus: campusObj,
        user: { name: studentName, authMethod: state.activeAuthTab }
      });
    });

    // Logout / Switch account
    $('#btn-logout').addEventListener('click', () => {
      state.user = null;
      saveLocalState();
      renderAll();
      showToast('Signed out. Login with another campus or account.');
    });

    $('#btn-nav-login').addEventListener('click', () => {
      $('#drop-zone').scrollIntoView({ behavior: 'smooth' });
      $('#google-email').focus();
    });

    // Coupon Code Redemption
    $('#coupon-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!state.user) {
        showToast('Please login first to drop your packet code!');
        return;
      }

      const rawCode = $('#coupon-input').value.trim().toUpperCase();
      const feedback = $('#coupon-feedback');
      feedback.classList.remove('hidden', 'success', 'error');

      if (!rawCode) {
        feedback.textContent = 'Enter a coupon code from your Wai Wai packet.';
        feedback.classList.add('error');
        return;
      }

      if (state.user.usedCodes.includes(rawCode)) {
        feedback.textContent = `Code ${rawCode} was already redeemed on your pass! Try another packet code.`;
        feedback.classList.add('error');
        return;
      }

      // Validate known sample codes or valid pattern WAI-XXXX-XXX / WW-XXXX
      const known = SAMPLE_CODES[rawCode];
      const customPattern = /^(WAI|WW)-[A-Z0-9]{3,10}(-[A-Z0-9]{2,6})?$/;
      if (!known && !customPattern.test(rawCode)) {
        feedback.textContent = 'Invalid packet code format. Try e.g. WAI-MASALA-100 or WAI-777-26.';
        feedback.classList.add('error');
        return;
      }

      const baseHeat = known ? known.baseHeat : 120;
      const streakMultiplier = Math.min(1.5, 1 + state.user.packs * 0.1);
      const heatEarned = Math.round(baseHeat * streakMultiplier);
      const prevHeat = state.user.heat;
      const newHeat = prevHeat + heatEarned;

      // Token calculation: 1 Token per 10 Heat + Milestone bonus (+10 tokens at 250, +25 at 500, +50 at 1000)
      let tokensEarned = Math.floor(newHeat / 10) - Math.floor(prevHeat / 10);
      let milestoneBonus = 0;
      for (const [m, bonus] of [
        [250, 10],
        [500, 25],
        [1000, 50]
      ]) {
        if (prevHeat < m && newHeat >= m) {
          milestoneBonus += bonus;
        }
      }
      tokensEarned += milestoneBonus;

      state.user.heat = newHeat;
      state.user.tokens += tokensEarned;
      state.user.packs += 1;
      state.user.usedCodes.push(rawCode);
      state.user.history.unshift({
        code: rawCode,
        label: known ? known.label : 'Wai Wai Packet Drop',
        heatEarned,
        date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });

      const targetCampus = state.campuses.find((c) => c.id === state.user.campusId);
      if (targetCampus) {
        targetCampus.heat += heatEarned;
      }

      saveLocalState();
      $('#coupon-input').value = '';
      renderAll();

      const bonusText = milestoneBonus ? ` (+${milestoneBonus} Milestone Bonus 🪙!)` : '';
      feedback.textContent = `BOOM! +${heatEarned} Heat Score & +${tokensEarned} Wai Tokens minted${bonusText} — Added to ${state.user.campusName}!`;
      feedback.classList.add('success');
      showToast(`🔥 +${heatEarned} Heat added to ${state.user.campusName}!`);

      postToServer('/api/redeem-code', {
        campusId: state.user.campusId,
        heatEarned,
        code: rawCode
      });
    });

    // Sample code chips
    $$('.sample-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        $('#coupon-input').value = chip.dataset.code;
        $('#coupon-input').focus();
      });
    });

    // Reward Category Filters
    $$('#reward-filters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('#reward-filters .filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.rewardCategory = btn.dataset.rewardCat;
        renderRewards();
      });
    });

    // Redeem Reward Click (Delegated)
    $('#rewards-grid').addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-redeem-reward');
      if (!btn) return;
      if (!state.user) {
        showToast('Login with your campus first to unlock & redeem tokens!');
        $('#drop-zone').scrollIntoView({ behavior: 'smooth' });
        return;
      }

      const reward = REWARDS.find((r) => r.id === btn.dataset.rewardId);
      if (!reward) return;

      if (state.user.tokens < reward.cost) {
        showToast(`You need ${reward.cost - state.user.tokens} more Wai Tokens. Drop another packet code!`);
        return;
      }

      state.user.tokens -= reward.cost;
      const randSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
      const voucherCode = `WW-${reward.partner.replace(/[^A-Z]/g, '').slice(0, 4)}-${randSuffix}`;

      state.user.vouchers.unshift({
        title: reward.title,
        partner: reward.partner,
        voucherCode,
        date: new Date().toLocaleDateString()
      });

      saveLocalState();
      renderAll();
      showToast(`🎉 Unlocked ${reward.title}! Code ${voucherCode} saved to My Vault.`);
    });

    // Copy voucher code in Vault (Delegated)
    $('#vault-vouchers').addEventListener('click', async (e) => {
      const btn = e.target.closest('.btn-copy-code');
      if (!btn) return;
      const code = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(code);
        showToast(`Copied ${code} to clipboard!`);
      } catch (_) {
        showToast(`Voucher code: ${code}`);
      }
    });

    // Region Filters
    $$('#region-filters .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('#region-filters .filter-pill').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.regionFilter = btn.dataset.region;
        renderCampusChart();
      });
    });

    // Chart search
    $('#chart-search').addEventListener('input', (e) => {
      state.chartSearch = e.target.value;
      renderCampusChart();
    });

    // QR Simulator Modal
    $('#btn-sim-qr').addEventListener('click', () => {
      $('#qr-modal').classList.remove('hidden');
    });
    $('#btn-close-qr').addEventListener('click', () => {
      $('#qr-modal').classList.add('hidden');
    });
    $('#qr-modal').addEventListener('click', (e) => {
      if (e.target === $('#qr-modal')) {
        $('#qr-modal').classList.add('hidden');
      }
    });

    $$('.qr-trigger-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qrCode = btn.dataset.qrCode;
        $('#qr-modal').classList.add('hidden');
        if (state.user) {
          $('#coupon-input').value = qrCode;
          $('#drop-zone').scrollIntoView({ behavior: 'smooth' });
          showToast(`QR scanned! Packet code ${qrCode} ready — hit DROP CODE!`);
        } else {
          state.pendingQrCode = qrCode;
          $('#qr-arrival-badge').textContent = `QR LOADED: ${qrCode}`;
          $('#drop-zone').scrollIntoView({ behavior: 'smooth' });
          showToast(`QR scanned (${qrCode})! Login with your campus to claim Heat.`);
        }
      });
    });
  }

  function handleUrlQrParams() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      const clean = code.trim().toUpperCase();
      $('#qr-arrival-badge').textContent = `QR SCANNED: ${clean}`;
      if (state.user) {
        $('#coupon-input').value = clean;
      } else {
        state.pendingQrCode = clean;
      }
    }
  }

  // Boot
  loadLocalState();
  populateCampusSelect();
  handleUrlQrParams();
  bindEvents();
  renderAll();
  syncServerState();
})();
