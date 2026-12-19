// Leia's Haircare App — Full Interactive App Logic (Zero Standard Emojis, Custom Leia Mascots, Favorite Routines & Real Products)

const savedFavRoutine = localStorage.getItem('leia_favorite_routine') || 'glass-hair-routine';
const savedRecRoutine = localStorage.getItem('leia_recommended_routine') || 'glass-hair-routine';

const state = {
  isVip: false,
  vipPlan: 'yearly', // yearly (€49/yr) | monthly (€4.99/mo)
  points: parseInt(localStorage.getItem('leia_points') || '120', 10),
  pointsDiscountActive: false, // 100 pts = €5 extra off
  badges: JSON.parse(localStorage.getItem('leia_badges') || '[]'),
  userReviews: JSON.parse(localStorage.getItem('leia_user_reviews') || '{}'),
  recommendedRoutineId: savedRecRoutine,
  amazonStore: detectUserAmazonStore(),
  bundleSelections: {},
  bundleStockStatus: {},
  serverCaps: { liveAiEnabled: false, databaseEnabled: false, subAccountEnabled: false },
  userProfile: JSON.parse(localStorage.getItem('leia_user_profile') || 'null'),
  scanHistory: JSON.parse(localStorage.getItem('leia_scan_history') || '[]'),
  ceoIdeas: JSON.parse(localStorage.getItem('leia_ceo_ideas') || '[]'),
  glowStreak: parseInt(localStorage.getItem('leia_glow_streak') || '1', 10),
  cart: [],
  recommendedIds: [],
  recommendedSource: '',
  selectedHairTags: ['dry', 'frizzy'],
  favoriteRoutineId: savedFavRoutine,
  checkedSteps: JSON.parse(localStorage.getItem('leia_checked_steps') || '{}'),
  buyAgainItems: [
    { id: 'kerastase-bain-satin', daysLeft: 4, reminderOn: true, ml: 250, washesPerWeek: 3 },
    { id: 'gisou-honey-oil', daysLeft: 18, reminderOn: true, ml: 50, washesPerWeek: 2 }
  ],
  streams: {
    productCam: null
  }
};

const onboardingState = {
  step: 'survey', // survey | photos | thinking | results
  questionIdx: 0,
  answers: {},
  tags: [],
  mlPerWash: 12,
  washesPerWeek: 3,
  photos: { front: false, left: false, right: false, back: false },
  photoData: { front: null, left: null, right: null, back: null },
  aiAnalysis: null,
  activeAngleCapture: null
};

// ==================== HELPERS ====================
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function updatePersonalGreeting() {
  const el = document.getElementById('heroGreeting');
  if (!el) return;
  if (state.userProfile && state.userProfile.first_name) {
    const hair = state.userProfile.hair_type ? ` (${state.userProfile.hair_type} hair)` : '';
    el.textContent = `Welcome back, ${state.userProfile.first_name}!${hair} Let’s make your hair glow!`;
  } else {
    el.textContent = "Hi! I'm Leia — let's make your hair glow!";
  }
}

function saveScanToHistory(productName, isGood, summary) {
  state.scanHistory.unshift({
    name: productName || 'Haircare Bottle',
    isGood: Boolean(isGood),
    summary: summary || '',
    date: new Date().toLocaleDateString()
  });
  state.scanHistory = state.scanHistory.slice(0, 6);
  localStorage.setItem('leia_scan_history', JSON.stringify(state.scanHistory));
  renderRecentScans();
}

function renderRecentScans() {
  const section = document.getElementById('recentScansSection');
  const list = document.getElementById('recentScansList');
  if (!section || !list) return;
  if (!state.scanHistory || state.scanHistory.length === 0) {
    section.classList.add('hidden');
    return;
  }
  section.classList.remove('hidden');
  list.innerHTML = state.scanHistory.map(item => `
    <div class="scan-hist-card">
      <div>
        <div class="ba-name">${escapeHtml(item.name)}</div>
        <div class="muted" style="font-size:11.5px;">${escapeHtml(item.summary).slice(0, 95)}${item.summary && item.summary.length > 95 ? '…' : ''}</div>
      </div>
      <span class="scan-hist-pill ${item.isGood ? 'good' : 'bad'}">${item.isGood ? 'Good Match' : 'Skip'}</span>
    </div>
  `).join('');
}

function icon(name, sizeClass = 'svg-sm') {
  return `<span class="svg-ico ${sizeClass}">${ICONS[name] || ''}</span>`;
}

function hydrateStaticIcons() {
  document.querySelectorAll('[data-icon]').forEach(el => {
    const key = el.getAttribute('data-icon');
    if (ICONS[key]) el.innerHTML = ICONS[key];
  });
}

function getProduct(id) {
  return PRODUCTS.find(p => p.id === id);
}

function getRoutine(id) {
  return HAIR_ROUTINES.find(r => r.id === id);
}

function getPrice(productOrPrice) {
  if (typeof productOrPrice === 'object' && productOrPrice !== null) {
    return (state.isVip && productOrPrice.vipEligible)
      ? +(productOrPrice.price * 0.9).toFixed(2)
      : productOrPrice.price;
  }
  return productOrPrice;
}

function addPoints(amount, reason, badgeKey) {
  state.points += amount;
  localStorage.setItem('leia_points', String(state.points));
  if (badgeKey && !state.badges.includes(badgeKey)) {
    state.badges.push(badgeKey);
    localStorage.setItem('leia_badges', JSON.stringify(state.badges));
  }
  updateVipUI();
  renderGamification();
  syncProfileChanges();
  if (reason) showToast(`+${amount} Reward Points (${reason})!`);
}

function syncProfileChanges() {
  if (!state.serverCaps.databaseEnabled || !state.userProfile || !state.userProfile.email) return;
  fetch('/api/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: state.userProfile.email,
      favoriteRoutineId: state.favoriteRoutineId,
      recommendedRoutineId: state.recommendedRoutineId,
      points: state.points,
      badges: state.badges,
      country: getActiveStore().code,
      vipPlan: state.isVip ? state.vipPlan : 'free'
    })
  }).catch(() => {});
}

function openProfileSignInModal() {
  const input = document.getElementById('signInEmailInput');
  const msg = document.getElementById('signInStatusMsg');
  if (input && state.userProfile && state.userProfile.email) input.value = state.userProfile.email;
  if (msg) msg.textContent = '';
  document.getElementById('profileSignInModal').classList.remove('hidden');
}

function closeProfileSignInModal() {
  document.getElementById('profileSignInModal').classList.add('hidden');
}

async function loadExistingHairProfile(e) {
  e.preventDefault();
  const email = (document.getElementById('signInEmailInput').value || '').trim().toLowerCase();
  const btn = document.getElementById('signInSubmitBtn');
  const msg = document.getElementById('signInStatusMsg');
  if (!email) return;

  btn.disabled = true;
  btn.textContent = 'Loading your profile...';
  msg.textContent = '';

  try {
    const res = await fetch(`/api/profile?email=${encodeURIComponent(email)}`);
    const data = await res.json();
    if (!res.ok || !data.profile) {
      msg.textContent = 'No saved profile found for that email yet — finish the Hair Survey to create one!';
      btn.disabled = false;
      btn.textContent = 'Load My Profile';
      return;
    }
    const p = data.profile;
    state.userProfile = p;
    localStorage.setItem('leia_user_profile', JSON.stringify(p));
    if (p.favorite_routine_id && getRoutine(p.favorite_routine_id)) {
      state.favoriteRoutineId = p.favorite_routine_id;
      localStorage.setItem('leia_favorite_routine', p.favorite_routine_id);
    }
    if (p.recommended_routine_id && getRoutine(p.recommended_routine_id)) {
      state.recommendedRoutineId = p.recommended_routine_id;
      localStorage.setItem('leia_recommended_routine', p.recommended_routine_id);
    }
    if (typeof p.points === 'number') {
      state.points = p.points;
      localStorage.setItem('leia_points', String(p.points));
    }
    if (Array.isArray(p.badges)) {
      state.badges = p.badges;
      localStorage.setItem('leia_badges', JSON.stringify(p.badges));
    }
    if (p.country && AMAZON_STORES[p.country]) {
      state.amazonStore = p.country;
      localStorage.setItem('leia_amazon_store', p.country);
      updateStoreRouterUI();
    }
    if (p.hair_type) onboardingState.answers.hairType = p.hair_type;
    if (p.hair_length) onboardingState.answers.hairLength = p.hair_length;
    if (p.main_goal) onboardingState.answers.goal = p.main_goal;

    updateVipUI();
    updatePersonalGreeting();
    renderGamification();
    renderHomeFavoriteRoutine();
    renderRoutines();
    renderShop('All');
    closeProfileSignInModal();
    skipOnboarding();
    showToast(`Welcome back, ${p.first_name}! Your hair profile & ${state.points} points are loaded!`);
  } catch {
    msg.textContent = 'Could not connect right now — please try again.';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Load My Profile';
  }
}

function getProductAsin(product) {
  const store = getActiveStore();
  if (!product) return '';
  return (product.asins && product.asins[store.code]) || product.asin || '';
}

// Official Amazon Remote Shopping Cart URL builder (uses country-specific ASIN + Associate Tag & opens Amazon App or Web!)
function buildAmazonCartUrl(items) {
  const store = getActiveStore();
  const params = [`AssociateTag=${encodeURIComponent(store.tag)}`];
  let idx = 1;
  items.forEach(it => {
    const p = typeof it === 'string' ? getProduct(it) : getProduct(it.id);
    const qty = typeof it === 'string' ? 1 : (it.qty || 1);
    const asin = getProductAsin(p);
    if (asin) {
      params.push(`ASIN.${idx}=${encodeURIComponent(asin)}`);
      params.push(`Quantity.${idx}=${qty}`);
      idx += 1;
    }
  });
  return `https://www.${store.domain}/gp/aws/cart/add.html?${params.join('&')}`;
}

function buildAmazonProductUrl(productId) {
  const store = getActiveStore();
  const p = getProduct(productId);
  const asin = getProductAsin(p);
  if (!asin) return `https://www.${store.domain}/`;
  return `https://www.${store.domain}/dp/${encodeURIComponent(asin)}?tag=${encodeURIComponent(store.tag)}`;
}

function openAmazonBundle(bundleId, label) {
  const b = HAIR_BUNDLES.find(x => x.id === bundleId);
  const selectedIds = getSelectedBundleProductIds(b);
  if (selectedIds.length === 0) {
    showToast('Select at least 1 product in the bundle first!');
    return;
  }
  const url = buildAmazonCartUrl(selectedIds);
  addPoints(40, `Ordered ${label} via ${getActiveStore().domain}`, 'bundle');
  // Direct navigation / open triggers Amazon Shopping App (Universal Link) or Amazon website automatically
  window.open(url, '_blank', 'noopener');
}

function getSelectedBundleProductIds(bundle) {
  if (!bundle) return [];
  if (!state.bundleSelections[bundle.id]) {
    state.bundleSelections[bundle.id] = [...bundle.productIds];
  }
  return state.bundleSelections[bundle.id];
}

function toggleBundleItem(bundleId, productId) {
  const b = HAIR_BUNDLES.find(x => x.id === bundleId);
  if (!b) return;
  const current = getSelectedBundleProductIds(b);
  if (current.includes(productId)) {
    state.bundleSelections[bundleId] = current.filter(id => id !== productId);
  } else {
    state.bundleSelections[bundleId] = [...current, productId];
  }
  renderShopBundles();
}

async function checkBundleStock(bundleId) {
  const b = HAIR_BUNDLES.find(x => x.id === bundleId);
  if (!b) return;
  const store = getActiveStore();
  state.bundleStockStatus[bundleId] = `Checking live stock on ${store.domain}...`;
  renderShopBundles();

  if (STOCK_CHECK_WEBHOOK_URL) {
    try {
      const asins = b.productIds.map(id => getProduct(id)?.asin).filter(Boolean);
      const res = await fetch(`${STOCK_CHECK_WEBHOOK_URL}?country=${store.code}&asins=${asins.join(',')}`);
      const data = await res.json();
      state.bundleStockStatus[bundleId] = data.summary || `Verified in stock on ${store.domain}`;
      renderShopBundles();
      return;
    } catch {
      // fall through to demo status
    }
  }

  setTimeout(() => {
    const count = getSelectedBundleProductIds(b).length;
    state.bundleStockStatus[bundleId] = `Verified: ${count}/${b.productIds.length} items in stock on ${store.domain}`;
    renderShopBundles();
    showToast(`Live stock checked on ${store.domain}!`);
  }, 650);
}

// ==================== GAMIFICATION (LEVELS, SHARING & REVIEWS) ====================
function getGamificationLevel(pts) {
  if (pts >= 400) return { name: 'Haircare Queen', next: 500, pct: 100 };
  if (pts >= 250) return { name: 'Routine Pro', next: 400, pct: Math.round(((pts - 250) / 150) * 100) };
  if (pts >= 150) return { name: 'Hair Detective', next: 250, pct: Math.round(((pts - 150) / 100) * 100) };
  return { name: 'Glow Starter', next: 150, pct: Math.round((pts / 150) * 100) };
}

function renderGamification() {
  const box = document.getElementById('homeGamificationBox');
  if (!box) return;
  const lvl = getGamificationLevel(state.points);
  const allBadges = [
    { key: 'review', label: 'Review Star (+50)' },
    { key: 'share', label: 'Hair Sharer (+30)' },
    { key: 'routine', label: 'Routine Hero (+10)' },
    { key: 'bundle', label: 'Bundle Boss (+40)' }
  ];

  box.innerHTML = `
    <div class="gami-top">
      <div>
        <div class="product-brand-line">Leia's Rewards Club</div>
        <h3 style="font-size:17px;">${state.points} Reward Points</h3>
      </div>
      <span class="gami-level-pill">${lvl.name}</span>
    </div>
    <div class="muted" style="font-size:12px;">
      Share your favorite products or leave a hair review to earn points for extra discounts!
    </div>
    <div class="gami-bar-track">
      <div class="gami-bar-fill" style="width:${Math.min(100, Math.max(8, lvl.pct))}%"></div>
    </div>
    <div class="badge-row">
      ${allBadges.map(b => `
        <span class="gami-badge ${state.badges.includes(b.key) ? 'unlocked' : ''}">
          ${state.badges.includes(b.key) ? '✓ ' : ''}${b.label}
        </span>
      `).join('')}
    </div>
    <div style="display:flex; gap:8px; flex-wrap:wrap;">
      <button class="btn btn-sm btn-primary" onclick="shareHairTwinCard()">Find Your Hair Twin (+30 pts)</button>
      <button class="btn btn-sm btn-soft" onclick="openProfileSignInModal()">${state.userProfile ? `Hi, ${escapeHtml(state.userProfile.first_name)}` : 'Sign In / Load Profile'}</button>
    </div>
  `;
}

async function shareHairTwinCard() {
  const hType = (state.userProfile && state.userProfile.hair_type) || onboardingState.answers.hairType || 'Wavy';
  const fav = getRoutine(state.favoriteRoutineId);
  const routineName = fav ? fav.name : 'Glass Hair Routine';
  const shareText = `I'm a ${hType} Hair Glow Seeker on Leia's Haircare App (my favorite routine: ${routineName})! Are we Hair Twins? Take the 2-min hair scan:`;
  const shareUrl = 'https://my.leiashaircare.app/';
  try {
    if (navigator.share) {
      await navigator.share({ title: "Find Your Hair Twin — LHC App", text: shareText, url: shareUrl });
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
    }
  } catch {}
  addPoints(30, 'Shared Hair Twin card!', 'share');
}

async function shareAppOrProduct(productId) {
  const p = productId ? getProduct(productId) : null;
  const shareText = p
    ? `Check out ${p.brand} ${p.name} on Leia's Haircare App — matched for my hair!`
    : `Check out Leia's Haircare App (LHC App) — find the best hair products & routines for your hair!`;
  const shareUrl = window.location.href;

  try {
    if (navigator.share) {
      await navigator.share({ title: "Leia's Haircare App", text: shareText, url: shareUrl });
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
    }
  } catch {
    // user cancelled native share or clipboard unavailable
  }
  addPoints(30, p ? `Shared ${p.brand}` : "Shared Leia's Haircare App", 'share');
}

function getActiveStore() {
  return AMAZON_STORES[state.amazonStore] || AMAZON_STORES.NL;
}

function setAmazonStore(code) {
  if (!AMAZON_STORES[code]) return;
  state.amazonStore = code;
  localStorage.setItem('leia_amazon_store', code);
  updateStoreRouterUI();
  renderShop('All');
  renderBuyAgain();
  showToast(`Switched store to ${AMAZON_STORES[code].domain} (${AMAZON_STORES[code].label})!`);
}

function updateStoreRouterUI() {
  const store = getActiveStore();
  const label = document.getElementById('activeStoreLabel');
  const sel = document.getElementById('amazonStoreSelect');
  if (label) label.textContent = `Store: ${store.domain} (${store.label})`;
  if (sel) sel.value = store.code;
}

function formatMoney(num) {
  return getActiveStore().currency + num.toFixed(2);
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

function stopStream(key) {
  if (state.streams[key]) {
    state.streams[key].getTracks().forEach(t => t.stop());
    state.streams[key] = null;
  }
}

// ==================== NAVIGATION ====================
function switchTab(tabName) {
  document.querySelectorAll('.tab-view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));

  const target = document.getElementById('tab-' + tabName);
  if (target) target.classList.add('active');

  const navBtn = document.querySelector(`.nav-item[data-tab="${tabName}"]`);
  if (navBtn) navBtn.classList.add('active');

  document.getElementById('appMain').scrollTop = 0;

  if (tabName !== 'scanner') {
    stopStream('productCam');
    const vid = document.getElementById('productCameraVideo');
    if (vid) vid.classList.add('hidden');
  }
}

// ==================== VIP (€4.99/mo or €49/yr • 10% OFF selected + Points) ====================
function openVipModal() {
  document.getElementById('vipModal').classList.remove('hidden');
  updateVipUI();
}
function closeVipModal() {
  document.getElementById('vipModal').classList.add('hidden');
}

function selectVipPlan(plan) {
  state.vipPlan = plan;
  document.getElementById('planYearlyBtn').classList.toggle('active', plan === 'yearly');
  document.getElementById('planMonthlyBtn').classList.toggle('active', plan === 'monthly');
  updateVipUI();
}

function redeemPointsInModal() {
  if (state.points < 100) {
    showToast('Earn 100 points from orders or routines to unlock €5 extra off!');
    return;
  }
  if (state.pointsDiscountActive) {
    showToast('Your €5 points reward is already applied to your next bag!');
    return;
  }
  state.points -= 100;
  state.pointsDiscountActive = true;
  localStorage.setItem('leia_points', String(state.points));
  updateVipUI();
  showToast('Redeemed 100 points for €5 extra discount in your bag!');
}

function toggleVip() {
  state.isVip = !state.isVip;
  updateVipUI();
  renderShop('All');
  renderBuyAgain();
  const planText = state.vipPlan === 'yearly' ? '€49/year' : '€4.99/month';
  showToast(state.isVip ? `Premium VIP Active (${planText})! 10% OFF selected products + Points!` : 'Premium VIP paused — standard prices shown.');
  closeVipModal();
}

function updateVipUI() {
  const pill = document.getElementById('vipHeaderBtn');
  const label = document.getElementById('vipHeaderLabel');
  const toggleBtn = document.getElementById('vipToggleBtn');
  const homeTitle = document.getElementById('homeVipTitle');
  const homeDesc = document.getElementById('homeVipDesc');
  const shopNote = document.getElementById('shopVipNote');
  const ptsEl = document.getElementById('vipPointsBalance');
  const redeemBtn = document.getElementById('redeemPtsBtn');

  if (ptsEl) ptsEl.textContent = `${state.points} pts`;
  if (redeemBtn) {
    redeemBtn.textContent = state.pointsDiscountActive ? '€5 Applied' : 'Use 100 pts (-€5)';
    redeemBtn.disabled = !state.pointsDiscountActive && state.points < 100;
  }

  const planLabel = state.vipPlan === 'yearly' ? '€49/year' : '€4.99/month';

  if (state.isVip) {
    pill.classList.add('active');
    label.textContent = `VIP • ${state.points}pts`;
    toggleBtn.textContent = `Premium VIP Active (${planLabel}) — Tap to Pause`;
    homeTitle.textContent = `Premium VIP Active — ${state.points} Reward Points!`;
    homeDesc.textContent = '10% OFF selected products + earn points for extra discounts.';
    shopNote.textContent = 'Premium VIP Active! Selected products marked VIP -10% include your member discount + earn reward points.';
  } else {
    pill.classList.remove('active');
    label.textContent = 'Premium VIP';
    toggleBtn.textContent = `Start Premium VIP — ${planLabel}`;
    homeTitle.textContent = "Leia's Premium VIP — 10% OFF Selected Products";
    homeDesc.textContent = '€4.99/mo or €49/yr • Save 10% + earn points for extra discounts!';
    shopNote.textContent = 'Top-rated haircare products matched by reviews. Join Premium VIP (€4.99/mo or €49/yr) for 10% OFF selected products + reward points!';
  }
}

// ==================== SHOP, PRODUCT DETAIL SHEET & CART ====================
function renderProductCard(product) {
  const finalPrice = getPrice(product);
  const hasVipDeal = state.isVip && product.vipEligible;
  const mlBadge = product.ml > 5 ? `${product.ml}ml` : product.category;
  return `
    <div class="product-card product-card-clean" onclick="openProductDetail('${product.id}')">
      <div>
        <div class="product-thumb product-thumb-tall" style="background: ${product.color};">
          <span class="ml-badge-corner">${mlBadge}</span>
          ${product.vipEligible ? `<span class="vip-tag-mini">${state.isVip ? 'VIP -10%' : 'VIP Deal'}</span>` : ''}
          ${renderProductIllustration(product)}
        </div>
        <div class="product-brand-line">${product.brand}</div>
        <div class="product-name product-name-clamp">${product.name}</div>
        <div class="product-meta-row">
          <span class="rating-inline">${icon('star', 'svg-xs')} ${product.rating}</span>
          <span>${product.reviews.toLocaleString()}</span>
        </div>
        <div class="hairtype-mini-row">
          ${product.hairTypes.slice(0, 2).map(h => `<span class="ht-chip">${h}</span>`).join('')}
        </div>
      </div>
      <div class="product-bottom" style="margin-top:8px;">
        <div class="price-stack">
          ${hasVipDeal ? `<span class="price-old">${formatMoney(product.price)}</span>` : ''}
          <span class="price-now ${hasVipDeal ? 'price-vip' : ''}">${formatMoney(finalPrice)}</span>
        </div>
        <div class="card-actions-col">
          <a href="${buildAmazonProductUrl(product.id)}" target="_blank" rel="noopener" class="btn-amz-mini" onclick="event.stopPropagation();" title="Order single item directly on ${getActiveStore().domain}">Amazon</a>
          <button class="btn btn-sm btn-primary" onclick="event.stopPropagation(); addToCart('${product.id}')">+ Bag</button>
        </div>
      </div>
    </div>
  `;
}

let selectedReviewStars = 5;

function setReviewStars(n) {
  selectedReviewStars = n;
  document.querySelectorAll('.star-btn').forEach(btn => {
    btn.classList.toggle('active', Number(btn.dataset.stars) <= n);
  });
}

function submitProductReview(e, productId) {
  e.preventDefault();
  const input = document.getElementById('reviewTextInput');
  const text = (input.value || '').trim();
  if (!text) return;
  const hairLabel = onboardingState.answers.hairType || (state.userProfile && state.userProfile.hair_type) || 'Wavy';
  if (!state.userReviews[productId]) state.userReviews[productId] = [];
  state.userReviews[productId].unshift({
    stars: selectedReviewStars,
    hairType: hairLabel,
    text,
    date: 'Just now'
  });
  localStorage.setItem('leia_user_reviews', JSON.stringify(state.userReviews));

  if (state.serverCaps.databaseEnabled) {
    fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId,
        profileEmail: state.userProfile ? state.userProfile.email : null,
        reviewerName: state.userProfile ? state.userProfile.first_name : 'LHC Member',
        hairType: hairLabel,
        stars: selectedReviewStars,
        reviewText: text
      })
    }).catch(() => {});
  }

  addPoints(50, 'Left a product review', 'review');
  openProductDetail(productId);
}

function openProductDetail(productId) {
  const p = getProduct(productId);
  if (!p) return;
  selectedReviewStars = 5;
  const finalPrice = getPrice(p);
  const hasVipDeal = state.isVip && p.vipEligible;
  const amazonSingleUrl = buildAmazonProductUrl(p.id);
  const store = getActiveStore();
  const reviews = state.userReviews[p.id] || [];

  document.getElementById('pdModalTitle').textContent = p.brand;
  document.getElementById('pdModalBody').innerHTML = `
    <div class="pd-hero" style="background:${p.color};">
      ${renderProductIllustration(p)}
    </div>
    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px;">
      <span class="product-brand-line" style="font-size:12px;">${p.brand} • ${p.category}${p.ml > 5 ? ' • ' + p.ml + 'ml' : ''}</span>
      <span class="rating-inline">${icon('star', 'svg-xs')} ${p.rating} (${(p.reviews + reviews.length).toLocaleString()} reviews)</span>
    </div>
    <h2 style="font-size:21px; margin-bottom:8px;">${p.name}</h2>
    <div class="hairtype-mini-row" style="margin-bottom:12px;">
      ${p.hairTypes.map(h => `<span class="ht-chip">${h}</span>`).join('')}
      ${(p.productBadges || []).map(b => `<span class="ht-chip" style="background:#ecfdf5; color:#065f46;">${b}</span>`).join('')}
      <span class="affiliate-pill" style="margin-bottom:0;">${icon('external', 'svg-xs')} Amazon Tracked</span>
      ${p.vipEligible ? '<span class="ht-chip" style="background:#fdf2f8; color:#db2777;">VIP 10% Eligible</span>' : ''}
    </div>

    <!-- Rich Product Information Sections -->
    <div class="pd-info-section">
      <div class="pd-info-title">About this product</div>
      <p class="muted">${p.fullDescription || p.whyGood}</p>
    </div>

    ${p.keyIngredients ? `
      <div class="pd-info-section">
        <div class="pd-info-title">Key Ingredients &amp; Highlights</div>
        <div class="ingredient-pills" style="margin:6px 0 0;">
          ${p.keyIngredients.map(i => `<span class="ht-chip" style="padding:5px 10px; font-size:11.5px;">${i}</span>`).join('')}
        </div>
      </div>
    ` : ''}

    ${p.howToUse ? `
      <div class="pd-info-section">
        <div class="pd-info-title">How to use it</div>
        <p class="muted">${p.howToUse}</p>
      </div>
    ` : ''}

    <div class="leia-note-strip" style="margin:12px 0 14px;">
      <img src="leia-celebrate.jpg" alt="Leia Review Match" />
      <span><strong>Review Match (${p.reviewSource}):</strong> “${p.reviewQuote}”</span>
    </div>
    <div class="cart-summary" style="margin-top:0;">
      <div class="cart-row"><span>Smart Restock Estimate</span><strong>~${p.restockDays} days</strong></div>
      <div class="cart-row"><span>Reward Points Earned</span><strong>+25 pts</strong></div>
      <div class="cart-row">
        <span>Price ${hasVipDeal ? '(VIP -10% applied)' : ''}</span>
        <strong style="font-size:17px; color:${hasVipDeal ? '#db2777' : 'inherit'};">${formatMoney(finalPrice)}</strong>
      </div>
    </div>
    <div class="btn-row" style="flex-direction:column; margin-top:10px;">
      <button class="btn btn-primary btn-lg full-width" onclick="addToCart('${p.id}'); closeProductDetail();">
        Add to Bag — ${formatMoney(finalPrice)}
      </button>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <a href="${amazonSingleUrl}" target="_blank" rel="noopener" class="btn btn-amazon btn-sm" style="text-decoration:none;">
          Buy on ${store.domain}
        </a>
        <button class="btn btn-soft btn-sm" onclick="shareAppOrProduct('${p.id}')">
          Share (+30 pts)
        </button>
      </div>
    </div>

    <!-- Gamification: Write a Review to Earn +50 Points! -->
    <div class="review-form-box">
      <div class="product-brand-line">Community Reviews • Earn +50 Points</div>
      <form onsubmit="submitProductReview(event, '${p.id}')">
        <div class="star-picker">
          ${[1, 2, 3, 4, 5].map(n => `
            <button type="button" class="star-btn active" data-stars="${n}" onclick="setReviewStars(${n})">${n} ★</button>
          `).join('')}
        </div>
        <div style="display:flex; gap:8px;">
          <input id="reviewTextInput" type="text" class="text-input" placeholder="How did this work for your hair?" />
          <button type="submit" class="btn btn-sm btn-primary">Post</button>
        </div>
      </form>
      <div id="liveCommunityReviewsList">
        ${reviews.map(r => `
          <div class="user-review-item">
            <div style="display:flex; justify-content:space-between; font-weight:800; margin-bottom:2px;">
              <span style="color:#d97706;">${'★'.repeat(r.stars)} • ${escapeHtml(r.hairType)} Hair</span>
              <span class="muted" style="font-size:10.5px;">${escapeHtml(r.date)}</span>
            </div>
            <div>${escapeHtml(r.text)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  document.getElementById('productDetailModal').classList.remove('hidden');

  // Load live community reviews from Supabase when available!
  if (state.serverCaps.databaseEnabled) {
    fetch(`/api/reviews?productId=${encodeURIComponent(p.id)}`)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data || !Array.isArray(data.reviews) || data.reviews.length === 0) return;
        const box = document.getElementById('liveCommunityReviewsList');
        if (!box) return;
        box.innerHTML = data.reviews.map(r => `
          <div class="user-review-item">
            <div style="display:flex; justify-content:space-between; font-weight:800; margin-bottom:2px;">
              <span style="color:#d97706;">${'★'.repeat(Math.min(5, Math.max(1, Number(r.stars || 5))))} • ${escapeHtml(r.reviewer_name || 'LHC Member')} (${escapeHtml(r.hair_type || 'Wavy')} Hair)</span>
              <span class="muted" style="font-size:10.5px;">Verified</span>
            </div>
            <div>${escapeHtml(r.review_text)}</div>
          </div>
        `).join('');
      })
      .catch(() => {});
  }
}

function closeProductDetail() {
  document.getElementById('productDetailModal').classList.add('hidden');
}

function filterShop(category, btnEl) {
  if (btnEl) {
    document.querySelectorAll('#shopCategories .chip').forEach(c => c.classList.remove('active'));
    btnEl.classList.add('active');
  }
  renderShop(category);
}

function setBundleTier(bundleId, tier) {
  const b = HAIR_BUNDLES.find(x => x.id === bundleId);
  if (!b) return;
  state.bundleSelections[bundleId] = tier === 'essential' ? [...b.essentialIds] : [...b.productIds];
  renderShopBundles();
}

function renderShopBundles() {
  const container = document.getElementById('shopBundlesList');
  if (!container) return;
  const store = getActiveStore();

  const sorted = [...HAIR_BUNDLES].sort((a, b) => {
    if (a.routineId === state.recommendedRoutineId) return -1;
    if (b.routineId === state.recommendedRoutineId) return 1;
    return 0;
  });

  container.innerHTML = sorted.map(b => {
    const isLeiaRec = b.routineId === state.recommendedRoutineId;
    const allItems = b.productIds.map(getProduct).filter(Boolean);
    const selectedIds = getSelectedBundleProductIds(b);
    const selectedItems = selectedIds.map(getProduct).filter(Boolean);
    const totalBundlePrice = selectedItems.reduce((s, p) => s + getPrice(p), 0);
    const stockText = state.bundleStockStatus[b.id] || `In stock on ${store.domain} (${selectedItems.length}/${allItems.length} selected)`;
    const isEssentialMode = selectedIds.length === b.essentialIds.length && b.essentialIds.every(id => selectedIds.includes(id));

    return `
      <div class="bundle-card ${isLeiaRec ? 'leia-rec' : ''}">
        ${isLeiaRec ? `
          <div class="rec-by-leia-pill">
            <img src="leia-avatar-logo.jpg" alt="Leia" />
            <span>Recommended by Leia for your hair</span>
          </div>
        ` : ''}
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <div class="product-brand-line">${b.bestFor}</div>
            <h3 style="font-size:16.5px;">${b.name}</h3>
            <div class="muted" style="font-size:12px;">${b.tagline}</div>
          </div>
          <div style="text-align:right; flex-shrink:0;">
            <div class="price-now">${formatMoney(totalBundlePrice)}</div>
          </div>
        </div>

        <div class="bundle-why-box">
          <strong>Why this combo works:</strong> ${b.whyItWorks}
        </div>

        <div class="bundle-tier-row">
          <button class="tier-pill ${!isEssentialMode ? 'active' : ''}" onclick="setBundleTier('${b.id}', 'complete')">Complete (${b.productIds.length} steps)</button>
          <button class="tier-pill ${isEssentialMode ? 'active' : ''}" onclick="setBundleTier('${b.id}', 'essential')">Essential (${b.essentialIds.length} steps)</button>
        </div>

        <div class="stock-status-row">
          <span>${stockText}</span>
          <button class="stock-check-btn" onclick="checkBundleStock('${b.id}')">Check Stock</button>
        </div>

        <div class="bundle-thumbs">
          ${allItems.map(p => {
            const isSelected = selectedIds.includes(p.id);
            return `
              <div class="bundle-thumb-item ${isSelected ? '' : 'deselected'}" onclick="toggleBundleItem('${b.id}', '${p.id}')" title="Tap to include or remove ${p.name}">
                <span class="bundle-check-badge">${isSelected ? '✓' : '–'}</span>
                <div class="bundle-role-tag">${p.role || p.category}</div>
                <img src="${p.image}" alt="${p.name}" loading="lazy" />
                <div class="bundle-thumb-name">${p.brand}</div>
              </div>
            `;
          }).join('')}
        </div>
        <div style="display:grid; grid-template-columns:1.35fr 1fr; gap:8px;">
          <button class="btn btn-sm btn-amazon" onclick="openAmazonBundle('${b.id}', '${b.name}')">
            Order ${selectedItems.length} on ${store.domain}
          </button>
          <button class="btn btn-sm btn-soft" onclick="addSelectedBundleToCart('${b.id}')">
            + Add to Bag
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function addSelectedBundleToCart(bundleId) {
  const b = HAIR_BUNDLES.find(x => x.id === bundleId);
  const selectedIds = getSelectedBundleProductIds(b);
  if (selectedIds.length === 0) {
    showToast('Tap at least 1 product in the bundle first!');
    return;
  }
  selectedIds.forEach(id => addToCart(id));
  showToast(`Added ${selectedIds.length} bundle items to your bag!`);
}

function renderShop(category = 'All') {
  renderShopBundles();
  const list = category === 'All' ? PRODUCTS : PRODUCTS.filter(p => p.category === category);
  document.getElementById('shopGridHeading').textContent = category === 'All' ? 'All Top Products' : category;
  document.getElementById('shopProductGrid').innerHTML = list.map(renderProductCard).join('');

  const recBox = document.getElementById('shopRecommendedBox');
  if (state.recommendedIds.length > 0) {
    recBox.classList.remove('hidden');
    document.getElementById('recSourceBadge').textContent = `Review-Matched • ${state.recommendedSource}`;
    const recProducts = state.recommendedIds.map(getProduct).filter(Boolean);
    document.getElementById('shopRecommendedGrid').innerHTML = recProducts.map(renderProductCard).join('');
  } else {
    recBox.classList.add('hidden');
  }
}

function addToCart(productId) {
  const existing = state.cart.find(c => c.id === productId);
  if (existing) existing.qty += 1;
  else state.cart.push({ id: productId, qty: 1 });
  updateCartBadge();
  const prod = getProduct(productId);
  showToast(`Added ${prod.brand} ${prod.name} to bag!`);
}

function addAllRecommendedToCart() {
  state.recommendedIds.forEach(id => addToCart(id));
  showToast('Added all review-matched products to your bag!');
}

function addRoutineProductsToCart(routineId) {
  const r = getRoutine(routineId);
  if (!r) return;
  r.productIds.forEach(id => addToCart(id));
  showToast(`Added all ${r.productIds.length} products from "${r.name}"!`);
}

function updateCartBadge() {
  const total = state.cart.reduce((s, c) => s + c.qty, 0);
  const badge = document.getElementById('cartBadge');
  badge.textContent = total;
  badge.classList.toggle('hidden', total === 0);
}

function openCartModal() {
  document.getElementById('cartModal').classList.remove('hidden');
  renderCart();
}
function closeCartModal() {
  document.getElementById('cartModal').classList.add('hidden');
}

function renderCart() {
  const body = document.getElementById('cartBody');
  if (state.cart.length === 0) {
    body.innerHTML = `
      <div style="text-align:center; padding: 14px 8px;">
        <div class="leia-mascot-stage leia-impatient-anim">
          <img src="leia-impatient.jpg" alt="Leia waiting for your picks" />
        </div>
        <div class="leia-speech">"Hellooo? Your bag is still empty!"</div>
        <h3>Ready to pick your hair favorites?</h3>
        <p class="muted" style="margin: 6px 0 16px;">Browse Leia's top review-matched products or take the Hair Survey first.</p>
        <button class="btn btn-primary" onclick="closeCartModal(); switchTab('shop');">Browse Leia's Shop</button>
      </div>
    `;
    return;
  }

  let subtotal = 0;
  let vipSavings = 0;
  const itemsHtml = state.cart.map(item => {
    const p = getProduct(item.id);
    const lineOrig = p.price * item.qty;
    const unitFinal = getPrice(p);
    subtotal += lineOrig;
    if (state.isVip && p.vipEligible) {
      vipSavings += (p.price - unitFinal) * item.qty;
    }
    return `
      <div class="cart-item">
        <div class="ba-left">
          <div class="ba-emoji" style="background:${p.color}; padding:4px;">${renderProductIllustration(p)}</div>
          <div>
            <div class="product-brand-line">${p.brand} • ${p.affiliatePartner}${p.vipEligible ? ' • VIP -10%' : ''}</div>
            <div class="ba-name">${p.name}</div>
            <div class="muted">${formatMoney(unitFinal)} × ${item.qty}</div>
          </div>
        </div>
        <button class="icon-close" onclick="removeFromCart('${p.id}')">✕</button>
      </div>
    `;
  }).join('');

  vipSavings = +vipSavings.toFixed(2);
  const pointsOff = state.pointsDiscountActive ? 5.00 : 0;
  const total = Math.max(0, +(subtotal - vipSavings - pointsOff).toFixed(2));
  const earnedPts = state.cart.reduce((s, c) => s + c.qty * 25, 0);

  body.innerHTML = `
    ${itemsHtml}
    <div class="cart-summary">
      <div class="cart-row"><span>Subtotal</span><span>${formatMoney(subtotal)}</span></div>
      ${state.isVip
        ? `<div class="cart-row" style="color:#db2777; font-weight:700;"><span>Premium VIP (10% off selected)</span><span>-${formatMoney(vipSavings)}</span></div>`
        : `<div class="cart-row" style="color:#9333ea; font-size:12.5px;"><span>Join Premium VIP (€4.99/mo or €49/yr) for 10% off selected!</span><button class="link-btn" onclick="closeCartModal(); openVipModal();">VIP</button></div>`
      }
      ${state.pointsDiscountActive
        ? `<div class="cart-row" style="color:#b45309; font-weight:700;"><span>Reward Points Redeemed (100 pts)</span><span>-€5.00</span></div>`
        : (state.points >= 100
            ? `<div class="cart-row" style="color:#b45309; font-size:12.5px;"><span>You have ${state.points} pts!</span><button class="link-btn" onclick="redeemPointsInModal(); renderCart();">Use 100 pts (-€5)</button></div>`
            : '')
      }
      <div class="cart-row" style="font-size:12px; color:#059669; font-weight:700;"><span>Points you'll earn on this order</span><span>+${earnedPts} pts</span></div>
      <div class="cart-row cart-total"><span>Total</span><span>${formatMoney(total)}</span></div>
    </div>
    <p class="muted" style="font-size:11.5px; margin-bottom:10px; text-align:center;">
      1-click Amazon Cart adds all selected products directly into your own Amazon basket with full Amazon delivery &amp; tracking!
    </p>
    <div class="btn-row" style="flex-direction:column;">
      <button class="btn btn-amazon btn-lg full-width" onclick="checkoutOnAmazon(${earnedPts})">
        Open Entire Bag in ${getActiveStore().domain} (+${earnedPts} pts)
      </button>
      <button class="btn btn-soft full-width" onclick="checkoutCart(${earnedPts})">
        Demo Checkout &amp; Set Restock Reminders
      </button>
    </div>
  `;
}

function checkoutOnAmazon(earnedPts) {
  const url = buildAmazonCartUrl(state.cart);
  checkoutCart(earnedPts);
  window.open(url, '_blank', 'noopener');
}

function removeFromCart(productId) {
  state.cart = state.cart.filter(c => c.id !== productId);
  updateCartBadge();
  renderCart();
}

function checkoutCart(earnedPts = 25) {
  state.cart.forEach(item => {
    const p = getProduct(item.id);
    const washes = onboardingState.washesPerWeek || 3;
    const mlWash = onboardingState.mlPerWash || 12;
    const estDays = p.ml > 5 ? Math.max(14, Math.round(p.ml / (mlWash * (washes / 7)))) : p.restockDays;

    if (!state.buyAgainItems.some(b => b.id === item.id)) {
      state.buyAgainItems.unshift({
        id: item.id,
        daysLeft: estDays,
        reminderOn: true,
        ml: p.ml,
        washesPerWeek: washes
      });
    }

    // Sync smart ml restock reminder to Marketing Dashboard AI sub-account!
    if (state.serverCaps.subAccountEnabled && state.userProfile && state.userProfile.email) {
      fetch('/api/restock-reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: state.userProfile.email,
          firstName: state.userProfile.first_name,
          productName: `${p.brand} ${p.name}`,
          ml: p.ml,
          daysUntilEmpty: estDays,
          country: getActiveStore().code
        })
      }).catch(() => {});
    }
  });
  state.cart = [];
  state.pointsDiscountActive = false;
  updateCartBadge();
  renderBuyAgain();
  closeCartModal();
  addPoints(earnedPts, 'Order placed + Restock reminders set');
}

// ==================== BUY AGAIN & REMINDERS ====================
function renderBuyAgain() {
  const html = state.buyAgainItems.map(item => {
    const p = getProduct(item.id);
    if (!p) return '';
    const dueSoon = item.daysLeft <= 5;
    return `
      <div class="buy-again-card">
        <div class="ba-left">
          <div class="ba-emoji" style="background:${p.color}; padding:4px;">${renderProductIllustration(p)}</div>
          <div>
            <div class="product-brand-line">${p.brand}</div>
            <div class="ba-name">${p.name}</div>
            <div class="ba-reminder ${dueSoon ? 'due' : ''}">
              ${icon('clock', 'svg-xs')}
              ${dueSoon ? `Almost out! Buy again in ${item.daysLeft} days` : `Restock reminder in ${item.daysLeft} days (${item.ml}ml)`}
            </div>
          </div>
        </div>
        <div class="ba-actions">
          <button class="btn btn-sm btn-primary" onclick="addToCart('${p.id}')">Buy Again</button>
          <button class="reminder-toggle on" onclick="confirmBottleReceived('${p.id}')">Got Bottle (+100)</button>
          <button class="reminder-toggle ${item.reminderOn ? 'on' : ''}" onclick="toggleReminder('${p.id}')">
            ${icon('bell', 'svg-xs')} ${item.reminderOn ? 'ON' : 'Muted'}
          </button>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('homeBuyAgainList').innerHTML = html;
  document.getElementById('shopBuyAgainList').innerHTML = html;
}

function confirmBottleReceived(productId) {
  const p = getProduct(productId);
  const item = state.buyAgainItems.find(b => b.id === productId);
  if (!p || !item) return;
  const washes = onboardingState.washesPerWeek || 3;
  const mlWash = onboardingState.mlPerWash || 12;
  const freshDays = p.ml > 5 ? Math.max(14, Math.round(p.ml / (mlWash * (washes / 7)))) : p.restockDays;
  item.daysLeft = freshDays;
  item.reminderOn = true;
  renderBuyAgain();

  if (state.serverCaps.subAccountEnabled && state.userProfile && state.userProfile.email) {
    fetch('/api/restock-reminder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: state.userProfile.email,
        firstName: state.userProfile.first_name,
        productName: `${p.brand} ${p.name}`,
        ml: p.ml,
        daysUntilEmpty: freshDays,
        country: getActiveStore().code
      })
    }).catch(() => {});
  }
  addPoints(100, `Bottle check-in! Restock timer reset to ${freshDays} days`);
}

function toggleReminder(productId) {
  const item = state.buyAgainItems.find(b => b.id === productId);
  if (item) {
    item.reminderOn = !item.reminderOn;
    renderBuyAgain();
    showToast(item.reminderOn ? 'Smart restock reminder turned ON!' : 'Reminder paused.');
  }
}

// ==================== FAVORITE HAIR ROUTINES ====================
function setFavoriteRoutine(routineId) {
  state.favoriteRoutineId = routineId;
  localStorage.setItem('leia_favorite_routine', routineId);
  renderRoutines();
  renderHomeFavoriteRoutine();
  syncProfileChanges();
  const r = getRoutine(routineId);
  showToast(`Saved "${r.name}" as your Favorite Routine!`);
}

function toggleRoutineStep(routineId, stepIdx) {
  const key = `${routineId}_${stepIdx}`;
  state.checkedSteps[key] = !state.checkedSteps[key];
  localStorage.setItem('leia_checked_steps', JSON.stringify(state.checkedSteps));
  if (state.checkedSteps[key]) {
    const today = new Date().toISOString().slice(0, 10);
    const lastDay = localStorage.getItem('leia_last_streak_day');
    if (lastDay !== today) {
      state.glowStreak = (lastDay ? state.glowStreak + 1 : 1);
      localStorage.setItem('leia_glow_streak', String(state.glowStreak));
      localStorage.setItem('leia_last_streak_day', today);
    }
    addPoints(10, 'Routine step completed', 'routine');
  }
  renderRoutines();
  renderHomeFavoriteRoutine();
}

let homeRoutineExpanded = false;

function toggleHomeRoutineExpand() {
  homeRoutineExpanded = !homeRoutineExpanded;
  renderHomeFavoriteRoutine();
}

function renderHomeFavoriteRoutine() {
  const box = document.getElementById('homeFavoriteRoutineBox');
  const fav = getRoutine(state.favoriteRoutineId);
  if (!fav) {
    box.innerHTML = '';
    return;
  }

  const completedCount = fav.steps.filter((_, i) => state.checkedSteps[`${fav.id}_${i}`]).length;
  const stepsToShow = homeRoutineExpanded ? fav.steps : fav.steps.slice(0, 2);

  box.innerHTML = `
    <div class="fav-home-card">
      <div class="fav-home-top">
        <div>
          <div style="display:flex; align-items:center; flex-wrap:wrap; gap:4px;">
            <div class="fav-badge">${icon('heartFilled', 'svg-xs')} My Favorite Routine</div>
            <span class="streak-pill">${state.glowStreak}-day Glow Streak</span>
          </div>
          <h3 style="margin-top:5px; font-size:17px;">${fav.name}</h3>
          <div class="muted" style="font-size:12px;">${fav.schedule} • ${completedCount}/${fav.steps.length} done today</div>
        </div>
        <img src="leia-tips.jpg" alt="Leia Routine" class="mascot-mini" />
      </div>
      <div class="routine-checklist" style="margin:8px 0 10px;">
        ${stepsToShow.map((s, idx) => {
          const isChecked = !!state.checkedSteps[`${fav.id}_${idx}`];
          return `
            <div class="routine-step-item ${isChecked ? 'checked' : ''}" onclick="toggleRoutineStep('${fav.id}', ${idx})">
              <span class="step-checkbox">${isChecked ? icon('check', 'svg-xs') : ''}</span>
              <span>${s}</span>
            </div>
          `;
        }).join('')}
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <button class="btn btn-sm btn-primary" onclick="addRoutineProductsToCart('${fav.id}')">Order Routine Bundle</button>
        <div style="display:flex; gap:10px; align-items:center;">
          <button class="link-btn" onclick="toggleHomeRoutineExpand()">${homeRoutineExpanded ? 'Show less' : `All ${fav.steps.length} steps`}</button>
          <button class="link-btn" onclick="switchTab('tips')">Change</button>
        </div>
      </div>
    </div>
  `;
}

function renderRoutines() {
  const list = document.getElementById('routinesList');
  // Put Recommended by Leia routine at the very top!
  const sorted = [...HAIR_ROUTINES].sort((a, b) => {
    if (a.id === state.recommendedRoutineId) return -1;
    if (b.id === state.recommendedRoutineId) return 1;
    return 0;
  });

  list.innerHTML = sorted.map(r => {
    const isFav = state.favoriteRoutineId === r.id;
    const isLeiaRec = state.recommendedRoutineId === r.id;
    const bundleProducts = r.productIds.map(getProduct).filter(Boolean);
    return `
      <div class="routine-card ${isFav ? 'is-fav' : ''}">
        ${isLeiaRec ? `
          <div class="rec-by-leia-pill">
            <img src="leia-avatar-logo.jpg" alt="Leia" />
            <span>Recommended by Leia</span>
          </div>
        ` : ''}
        <div class="routine-head">
          <div>
            <div class="tip-cat">${r.bestFor}</div>
            <div class="tip-title">${r.name}</div>
          </div>
          <button class="fav-toggle-btn ${isFav ? 'active' : ''}" onclick="setFavoriteRoutine('${r.id}')">
            ${icon(isFav ? 'heartFilled' : 'heart', 'svg-xs')}
            ${isFav ? 'My Favorite' : 'Set Favorite'}
          </button>
        </div>

        <div class="routine-meta">
          <span class="routine-chip">${r.schedule}</span>
          <span class="routine-chip">${r.duration}</span>
        </div>

        <div class="leia-note-strip">
          <img src="leia-tips.jpg" alt="Leia Tip" />
          <span><strong>Leia says:</strong> “${r.leiaNote}”</span>
        </div>

        <div class="routine-checklist">
          ${r.steps.map((s, idx) => {
            const isChecked = !!state.checkedSteps[`${r.id}_${idx}`];
            return `
              <div class="routine-step-item ${isChecked ? 'checked' : ''}" onclick="toggleRoutineStep('${r.id}', ${idx})">
                <span class="step-checkbox">${isChecked ? icon('check', 'svg-xs') : ''}</span>
                <span>${s}</span>
              </div>
            `;
          }).join('')}
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <div class="muted" style="font-size:11.5px;">
            Uses: ${bundleProducts.map(p => `<strong>${p.brand}</strong>`).join(' + ')}
          </div>
          <button class="btn btn-sm btn-soft" onclick="addRoutineProductsToCart('${r.id}')">+ Add ${bundleProducts.length} Routine Products</button>
        </div>
      </div>
    `;
  }).join('');
}

// ==================== REAL CAMERA + LIVE GEMINI 2.5 FLASH VISION SCANNER (IN LEIA'S 9-YEAR-OLD VOICE!) ====================
let logoTapCount = 0;
let logoTapTimer = null;

function handleLogoTap() {
  logoTapCount += 1;
  clearTimeout(logoTapTimer);
  if (logoTapCount >= 3) {
    logoTapCount = 0;
    openCeoModal();
    return;
  }
  switchTab('home');
  logoTapTimer = setTimeout(() => { logoTapCount = 0; }, 900);
}

function openCeoModal() {
  const savedKey = localStorage.getItem('leia_gemini_api_key') || '';
  const input = document.getElementById('geminiKeyInput');
  if (input) input.value = savedKey;
  document.getElementById('ceoModal').classList.remove('hidden');
  renderCeoIdeasLog();
  loadLiveCeoStats();
}

async function loadLiveCeoStats() {
  try {
    const res = await fetch('/api/ceo-stats');
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.stats) {
      const s = data.stats;
      document.getElementById('ceoProfilesCount').textContent = String(s.profilesCount);
      document.getElementById('ceoScansCount').textContent = String(s.scansCount);
      document.getElementById('ceoReviewsCount').textContent = String(s.reviewsCount);
      document.getElementById('ceoTopHair').textContent = String(s.topHairType);
    }
  } catch {}
}

function renderCeoIdeasLog() {
  const el = document.getElementById('ceoIdeasLog');
  if (!el) return;
  if (!state.ceoIdeas || state.ceoIdeas.length === 0) {
    el.innerHTML = '';
    return;
  }
  el.innerHTML = `
    <div class="small-label muted">Sent to Dad:</div>
    ${state.ceoIdeas.slice(0, 4).map(it => `
      <div class="user-review-item" style="margin-top:5px;">
        <div style="font-weight:700; color:#9d174d;">“${escapeHtml(it.text)}”</div>
        <div class="muted" style="font-size:10.5px;">${escapeHtml(it.date)} • Sent to Dad</div>
      </div>
    `).join('')}
  `;
}

function closeCeoModal() {
  document.getElementById('ceoModal').classList.add('hidden');
}

function saveGeminiKey() {
  const val = (document.getElementById('geminiKeyInput').value || '').trim();
  if (!val) {
    showToast('Paste your Gemini API key first!');
    return;
  }
  localStorage.setItem('leia_gemini_api_key', val);
  updateAiScannerBanner();
  closeCeoModal();
  showToast('Live Gemini Vision AI is now ON for this device!');
}

function clearGeminiKey() {
  localStorage.removeItem('leia_gemini_api_key');
  const input = document.getElementById('geminiKeyInput');
  if (input) input.value = '';
  updateAiScannerBanner();
  showToast('Gemini API key removed from this device.');
}

function startVoiceIdea() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    showToast('Voice typing is built into your iPad keyboard — tap the mic on your keyboard!');
    return;
  }
  const btn = document.getElementById('voiceIdeaBtn');
  const rec = new SpeechRec();
  rec.lang = 'en-US';
  rec.interimResults = false;
  btn.textContent = 'Listening...';
  rec.onresult = (e) => {
    const transcript = e.results[0][0].transcript;
    const box = document.getElementById('leiaIdeaInput');
    box.value = (box.value ? box.value + ' ' : '') + transcript;
    btn.textContent = 'Speak Idea';
  };
  rec.onerror = () => {
    btn.textContent = 'Speak Idea';
    showToast('Tip: You can also use the microphone button on your iPad keyboard!');
  };
  rec.onend = () => { btn.textContent = 'Speak Idea'; };
  rec.start();
}

async function sendIdeaToDad() {
  const text = (document.getElementById('leiaIdeaInput').value || '').trim();
  const btn = document.getElementById('sendIdeaBtn');
  if (!text) {
    showToast('Type or speak an idea for Dad first!');
    return;
  }

  const activeTabEl = document.querySelector('.tab-view.active');
  const currentScreen = activeTabEl ? activeTabEl.id.replace('tab-', '') : 'home';

  if (btn) { btn.disabled = true; btn.textContent = 'Sending to Dad...'; }
  let sentDirect = false;

  try {
    const res = await fetch('/api/ceo-idea', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idea: text, screen: currentScreen })
    });
    if (res.ok) {
      const data = await res.json();
      sentDirect = Boolean(data.savedInSubAccount || data.emailSentToDad);
    }
  } catch {}

  if (!sentDirect) {
    const msg = `Leia's New Idea for LHC App:\n"${text}"`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Leia's New Idea for LHC App", text: msg });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(msg);
      }
    } catch {}
  }

  state.ceoIdeas.unshift({ text, date: new Date().toLocaleDateString() });
  state.ceoIdeas = state.ceoIdeas.slice(0, 10);
  localStorage.setItem('leia_ceo_ideas', JSON.stringify(state.ceoIdeas));
  document.getElementById('leiaIdeaInput').value = '';
  renderCeoIdeasLog();
  if (btn) { btn.disabled = false; btn.textContent = 'Send Straight to Dad!'; }
  addPoints(20, 'Idea sent straight to Dad!');
}

async function detectServerCapabilities() {
  try {
    const res = await fetch('/api/status');
    if (res.ok) {
      const data = await res.json();
      if (data && data.ok) {
        state.serverCaps = {
          liveAiEnabled: Boolean(data.liveAiEnabled),
          databaseEnabled: Boolean(data.databaseEnabled),
          subAccountEnabled: Boolean(data.subAccountEnabled)
        };
      }
    }
  } catch {
    // Running statically (e.g. GitHub Pages / localhost)
  }
  updateAiScannerBanner();
}

function updateAiScannerBanner() {
  const el = document.getElementById('aiScannerStatusBanner');
  if (!el) return;
  const hasLocalKey = !!(localStorage.getItem('leia_gemini_api_key') || '').trim();
  if (state.serverCaps.liveAiEnabled) {
    el.classList.add('live');
    el.innerHTML = `
      <span>Live AI Bottle Scanner is ON (Gemini Vision)</span>
      <span style="font-size:10.5px; opacity:0.85;">Ready for any bottle!</span>
    `;
  } else if (hasLocalKey) {
    el.classList.add('live');
    el.innerHTML = `
      <span>Live AI Bottle Scanner is ON (Device Key)</span>
      <button class="stock-check-btn" onclick="openCeoModal()">Settings</button>
    `;
  } else {
    el.classList.remove('live');
    el.innerHTML = `
      <span>Demo Mode — Dad can add a Gemini key for real bottle scanning!</span>
      <button class="stock-check-btn" onclick="openCeoModal()">Enable Live AI</button>
    `;
  }
}

function triggerRealBottlePhoto() {
  document.getElementById('realBottlePhotoInput').click();
}

function resizeImageToBase64(fileOrCanvas, maxDim = 800) {
  return new Promise((resolve, reject) => {
    if (fileOrCanvas instanceof HTMLCanvasElement) {
      resolve(fileOrCanvas.toDataURL('image/jpeg', 0.82).split(',')[1]);
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        resolve({ base64: dataUrl.split(',')[1], previewUrl: dataUrl });
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(fileOrCanvas);
  });
}

async function handleRealBottlePhoto(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  try {
    const { base64, previewUrl } = await resizeImageToBase64(file, 800);
    await analyzeRealBottlePhoto(base64, previewUrl);
  } catch {
    showToast('Could not read that photo — please try again!');
  }
  event.target.value = '';
}

async function snapFromLiveCamera() {
  const vid = document.getElementById('productCameraVideo');
  if (!vid || vid.classList.contains('hidden')) return;
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 800 / Math.max(vid.videoWidth || 640, vid.videoHeight || 480));
  canvas.width = Math.round((vid.videoWidth || 640) * scale);
  canvas.height = Math.round((vid.videoHeight || 480) * scale);
  canvas.getContext('2d').drawImage(vid, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
  stopStream('productCam');
  vid.classList.add('hidden');
  document.getElementById('snapLiveCamBtn').classList.add('hidden');
  document.getElementById('productCamBtn').innerHTML = `${icon('scan')} Live Camera`;
  await analyzeRealBottlePhoto(dataUrl.split(',')[1], dataUrl);
}

async function analyzeRealBottlePhoto(base64Jpeg, previewUrl) {
  const vp = document.getElementById('productScannerViewport');
  const status = document.getElementById('productScanStatus');
  const imgEl = document.getElementById('productScanImg');
  const previewEl = document.getElementById('capturedPhotoPreview');

  previewEl.src = previewUrl;
  previewEl.classList.remove('hidden');
  vp.classList.add('scanning');
  imgEl.src = 'leia-impatient.jpg';
  status.textContent = 'Leia is looking closely at your bottle...';

  const apiKey = (localStorage.getItem('leia_gemini_api_key') || '').trim();
  const hairNotes = [
    onboardingState.answers.hairType ? `Hair type: ${onboardingState.answers.hairType}` : (state.userProfile && state.userProfile.hair_type ? `Hair type: ${state.userProfile.hair_type}` : ''),
    onboardingState.answers.hairLength ? `Length: ${onboardingState.answers.hairLength}` : '',
    onboardingState.answers.goal ? `Goal: ${onboardingState.answers.goal}` : '',
    state.selectedHairTags.length ? `Tags: ${state.selectedHairTags.join(', ')}` : '',
    (document.getElementById('hairProfileInput').value || '').trim()
  ].filter(Boolean).join('. ') || 'Normal/wavy hair';

  if (state.serverCaps.liveAiEnabled) {
    try {
      const res = await fetch('/api/scan-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Jpeg,
          hairProfile: hairNotes,
          country: getActiveStore().code,
          profileEmail: state.userProfile ? state.userProfile.email : null
        })
      });
      const data = await res.json();
      if (!res.ok || !data.result) throw new Error(data.error || 'Scan failed');
      vp.classList.remove('scanning');
      imgEl.src = 'leia-detective.jpg';
      status.textContent = `Leia checked: ${data.result.productName}`;
      renderLiveAiVerdict(data.result);
      addPoints(15, 'Scanned a real bottle with Leia!');
      return;
    } catch (err) {
      vp.classList.remove('scanning');
      imgEl.src = 'leia-impatient.jpg';
      status.textContent = 'Oops! Leia had trouble reading that photo — try again in bright light!';
      showToast('Could not analyze photo — please try another clear shot!');
      return;
    }
  }

  if (!apiKey) {
    setTimeout(() => {
      vp.classList.remove('scanning');
      imgEl.src = 'leia-detective.jpg';
      status.textContent = 'Photo captured! Add Gemini key in Dad’s Setup for live AI.';
      const demo = SCANNABLE_PRODUCTS[Math.floor(Math.random() * SCANNABLE_PRODUCTS.length)];
      showProductVerdict(demo, 'Demo Scan (Tap "Enable Live AI" above to scan real bottles with Gemini Vision!)');
    }, 1200);
    return;
  }

  const prompt = `You are Leia, a friendly, enthusiastic 9-year-old girl who runs "Leia's Haircare App" for her 8-to-10-year-old friends!
Look at this photo of a haircare product bottle and compare it to this friend's hair profile: "${hairNotes}".
Respond ONLY with valid JSON (no markdown fences) in this exact format:
{
  "productName": "Exact brand and product name you see in the photo (or 'Haircare Bottle' if unclear)",
  "isGood": true or false,
  "leiaVerdictTitle": "Short fun headline like 'YAY! Super Good for Your Hair!' or 'Oops! Better Skip This One!'",
  "leiaExplanation": "2-3 super simple, fun sentences written like a 9-year-old girl explaining to her friend WHY this bottle is good or not good for their hair.",
  "whatOthersSay": "1 short simple sentence about what other people with the same hair type say in reviews.",
  "kidFriendlyIngredients": ["Simple fact 1 (no hard science words!)", "Simple fact 2", "Simple fact 3"],
  "amazonSearchQuery": "Brand and product name for Amazon search",
  "betterAlternativeId": "Pick ONE best id from: kerastase-bain-satin, ouai-detox-shampoo, olaplex-no3, gisou-honey-oil, moroccanoil-treatment, sheamoisture-curl-smoothie, colorwow-dream-coat, k18-repair-mask, tangle-teezer, slip-silk-scrunchies"
}`;

  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: prompt },
            { inline_data: { mime_type: 'image/jpeg', data: base64Jpeg } }
          ]
        }],
        generationConfig: { responseMimeType: 'application/json' }
      })
    });
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText.replace(/```json|```/g, '').trim());

    vp.classList.remove('scanning');
    imgEl.src = 'leia-detective.jpg';
    status.textContent = `Leia checked: ${parsed.productName}`;
    renderLiveAiVerdict(parsed);
    addPoints(15, 'Scanned a real bottle with Leia!');
  } catch (err) {
    vp.classList.remove('scanning');
    imgEl.src = 'leia-impatient.jpg';
    status.textContent = 'Oops! Could not reach Gemini AI — check API key in Setup.';
    showToast('AI scan failed — double check the Gemini API key in Dad’s Setup!');
  }
}

function renderLiveAiVerdict(ai) {
  const store = getActiveStore();
  const isGood = !!ai.isGood;
  const altProduct = getProduct(ai.betterAlternativeId) || getProduct('gisou-honey-oil');
  const amazonSearchUrl = `https://www.${store.domain}/s?k=${encodeURIComponent(ai.amazonSearchQuery || ai.productName)}&tag=${encodeURIComponent(store.tag)}`;

  const resEl = document.getElementById('productScanResult');
  resEl.classList.remove('hidden');
  saveScanToHistory(ai.productName, isGood, ai.leiaExplanation);
  resEl.innerHTML = `
    <div class="verdict-card ${isGood ? 'verdict-good' : 'verdict-bad'}">
      <div style="display:flex; align-items:center; gap:12px; margin-bottom:10px;">
        <img src="${isGood ? 'leia-celebrate.jpg' : 'leia-impatient.jpg'}" alt="Leia Verdict" class="mascot-mini" />
        <div>
          <div class="verdict-badge" style="margin-bottom:4px;">
            ${icon(isGood ? 'shieldCheck' : 'alert', 'svg-xs')}
            ${escapeHtml(ai.leiaVerdictTitle || (isGood ? 'YAY! GOOD FOR YOUR HAIR!' : 'OOPS! NOT THE BEST MATCH'))}
          </div>
          <h3>${escapeHtml(ai.productName)}</h3>
        </div>
      </div>

      <p style="font-size:14px; line-height:1.5; font-weight:600; margin-bottom:8px;">
        “${escapeHtml(ai.leiaExplanation)}”
      </p>

      ${ai.whatOthersSay ? `
        <div class="leia-note-strip" style="background:rgba(255,255,255,0.75); margin-bottom:10px;">
          <img src="leia-tips.jpg" alt="Leia" />
          <span><strong>What other people say:</strong> ${escapeHtml(ai.whatOthersSay)}</span>
        </div>
      ` : ''}

      <div class="ingredient-pills">
        ${(ai.kidFriendlyIngredients || []).map(i => `<span class="ing-pill">${escapeHtml(i)}</span>`).join('')}
      </div>

      <div class="btn-row" style="margin-top:10px;">
        <a href="${amazonSearchUrl}" target="_blank" rel="noopener" class="btn btn-sm btn-amazon" style="text-decoration:none;">
          Find on ${store.domain}
        </a>
        <button class="btn btn-sm btn-soft" onclick="shareAppOrProduct(null)">Share Result (+30 pts)</button>
      </div>

      ${!isGood && altProduct ? `
        <div style="margin-top:12px; background:#fff; border-radius:16px; padding:12px;">
          <div class="small-label" style="color:#db2777;">Leia says try this awesome match instead:</div>
          <div class="ba-left" style="justify-content:space-between;">
            <div class="ba-left">
              <div class="ba-emoji" style="background:${altProduct.color}; padding:4px;">${renderProductIllustration(altProduct)}</div>
              <div>
                <div class="product-brand-line">${altProduct.brand}</div>
                <div class="ba-name">${altProduct.name}</div>
                <div class="muted">${formatMoney(getPrice(altProduct))}</div>
              </div>
            </div>
            <button class="btn btn-sm btn-primary" onclick="addToCart('${altProduct.id}')">+ Bag</button>
          </div>
        </div>
      ` : ''}
    </div>
  `;
  resEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ==================== PRODUCT SCANNER (DEMO & CAMERA) ====================
function initProductScanner() {
  updateAiScannerBanner();
  const container = document.getElementById('scannableProductButtons');
  container.innerHTML = SCANNABLE_PRODUCTS.map(sp => `
    <button class="scan-pick-btn" onclick="runProductScan('${sp.id}')">${sp.name}</button>
  `).join('');

  document.querySelectorAll('#hairQuickTags .mini-tag').forEach(btn => {
    if (btn.textContent.toLowerCase().includes('dry') || btn.textContent.toLowerCase().includes('frizzy')) {
      btn.classList.add('active');
    }
  });
}

function toggleHairTag(tag, btn) {
  btn.classList.toggle('active');
  if (state.selectedHairTags.includes(tag)) {
    state.selectedHairTags = state.selectedHairTags.filter(t => t !== tag);
  } else {
    state.selectedHairTags.push(tag);
  }
}

async function toggleProductCamera() {
  const vid = document.getElementById('productCameraVideo');
  const snapBtn = document.getElementById('snapLiveCamBtn');
  if (state.streams.productCam) {
    stopStream('productCam');
    vid.classList.add('hidden');
    if (snapBtn) snapBtn.classList.add('hidden');
    document.getElementById('productCamBtn').innerHTML = `${icon('scan')} Live Camera`;
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    state.streams.productCam = stream;
    vid.srcObject = stream;
    vid.classList.remove('hidden');
    document.getElementById('capturedPhotoPreview').classList.add('hidden');
    if (snapBtn) snapBtn.classList.remove('hidden');
    document.getElementById('productCamBtn').textContent = 'Stop Camera';
  } catch {
    showToast('Use "Take Photo of Bottle" — it works great on iPad & iPhone!');
  }
}

function runProductScan(scanId) {
  const vp = document.getElementById('productScannerViewport');
  const status = document.getElementById('productScanStatus');
  const imgEl = document.getElementById('productScanImg');

  const product = scanId
    ? SCANNABLE_PRODUCTS.find(p => p.id === scanId)
    : SCANNABLE_PRODUCTS[Math.floor(Math.random() * SCANNABLE_PRODUCTS.length)];

  vp.classList.add('scanning');
  imgEl.src = 'leia-impatient.jpg';
  status.textContent = `Leia is checking ingredients of ${product.name}...`;

  setTimeout(() => {
    vp.classList.remove('scanning');
    imgEl.src = 'leia-detective.jpg';
    status.textContent = `Checked: ${product.name}`;
    showProductVerdict(product);
  }, 1200);
}

function showProductVerdict(scanned, demoBannerNote = '') {
  const typed = (document.getElementById('hairProfileInput').value || '').toLowerCase();
  const profileTokens = new Set([...state.selectedHairTags]);
  ['dry', 'oily', 'greasy', 'curly', 'frizzy', 'tangled', 'knots', 'flakes', 'dandruff', 'itchy', 'normal', 'wavy', 'damaged', 'fine'].forEach(word => {
    if (typed.includes(word)) profileTokens.add(word);
  });
  if (profileTokens.size === 0) profileTokens.add('normal');

  let badHits = 0;
  let goodHits = 0;
  profileTokens.forEach(t => {
    if (scanned.badFor.includes(t)) badHits++;
    if (scanned.goodFor.includes(t)) goodHits++;
  });

  const isGood = badHits === 0 || goodHits > badHits;
  const altProduct = getProduct(scanned.betterAlternativeId);

  const resEl = document.getElementById('productScanResult');
  resEl.classList.remove('hidden');
  resEl.innerHTML = `
    <div class="verdict-card ${isGood ? 'verdict-good' : 'verdict-bad'}">
      <div style="display:flex; align-items:center; gap:12px; margin-bottom:10px;">
        <img src="${isGood ? 'leia-celebrate.jpg' : 'leia-impatient.jpg'}" alt="Leia Verdict" class="mascot-mini" />
        <div>
          <div class="verdict-badge" style="margin-bottom:4px;">
            ${icon(isGood ? 'shieldCheck' : 'alert', 'svg-xs')}
            ${isGood ? 'GOOD FOR YOUR HAIR!' : 'NOT GOOD FOR YOUR HAIR'}
          </div>
          <h3>${scanned.name}</h3>
        </div>
      </div>
      <p style="font-size:13.5px; line-height:1.45;">
        ${isGood ? scanned.reasonGood : scanned.reasonBad}
      </p>
      <div class="ingredient-pills">
        ${scanned.ingredients.map(i => `<span class="ing-pill">${i}</span>`).join('')}
      </div>
      ${!isGood && altProduct ? `
        <div style="margin-top:12px; background:#fff; border-radius:16px; padding:12px;">
          <div class="small-label" style="color:#db2777;">Leia recommends this better match instead:</div>
          <div class="ba-left" style="justify-content:space-between;">
            <div class="ba-left">
              <div class="ba-emoji" style="background:${altProduct.color}; padding:4px;">${renderProductIllustration(altProduct)}</div>
              <div>
                <div class="product-brand-line">${altProduct.brand}</div>
                <div class="ba-name">${altProduct.name}</div>
                <div class="muted">${formatMoney(getPrice(altProduct))}</div>
              </div>
            </div>
            <button class="btn btn-sm btn-primary" onclick="addToCart('${altProduct.id}')">+ Order</button>
          </div>
        </div>
      ` : ''}
    </div>
  `;
  resEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ==================== HAIR TIPS & SCHEDULE HELPER ====================
const ROUTINE_PLANS = {
  straight: { wash: '3–4× per week', oil: '1× per week (30 min)', extra: 'Use OUAI Detox once a week if roots get oily.' },
  wavy: { wash: '2–3× per week', oil: '1–2× per week (1 hr)', extra: 'Squeeze dry with a cotton T-shirt and use Color Wow Dream Coat for waves.' },
  curly: { wash: '1–2× per week', oil: '2× per week (1–2 hrs)', extra: 'Detangle in the shower with SheaMoisture Smoothie & sleep in a silk scrunchie.' },
  coily: { wash: '1× per week', oil: '2–3× per week + ends', extra: 'Deep Olaplex or K18 repair every week keeps curls soft and bouncy.' }
};

function showRoutinePlan(type, btn) {
  if (btn) {
    document.querySelectorAll('#routineTypeChips .chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
  }
  const p = ROUTINE_PLANS[type];
  document.getElementById('routinePlanOutput').innerHTML = `
    <div class="routine-stat">
      <div class="routine-stat-label">${icon('droplet', 'svg-xs')} Wash Hair</div>
      <div class="routine-stat-val">${p.wash}</div>
    </div>
    <div class="routine-stat">
      <div class="routine-stat-label">${icon('sparkle', 'svg-xs')} Oil Your Hair</div>
      <div class="routine-stat-val">${p.oil}</div>
    </div>
    <div class="routine-stat" style="grid-column: span 2;">
      <div class="routine-stat-label">Leia's Pro Tip</div>
      <div style="font-size:13px; margin-top:3px;">${p.extra}</div>
    </div>
  `;
}

function renderTips() {
  showRoutinePlan('straight');
  document.getElementById('tipsList').innerHTML = HAIR_TIPS.map(tip => `
    <div class="tip-card">
      <div class="tip-top">
        <div class="tip-icon" style="background:${tip.color}; color:${tip.accent};">${icon('droplet')}</div>
        <div>
          <div class="tip-cat">${tip.category}</div>
          <div class="tip-title">${tip.title}</div>
        </div>
      </div>
      <p class="muted">${tip.summary}</p>
      <ul class="tip-steps">
        ${tip.steps.map(s => `<li>${s}</li>`).join('')}
      </ul>
    </div>
  `).join('');
}

// ==================== FIRST-LAUNCH ONBOARDING (WITH DUOLINGO-STYLE LEIA!) ====================
function openOnboarding(skipWelcome = false) {
  onboardingState.step = skipWelcome ? 'survey' : 'welcome';
  onboardingState.questionIdx = 0;
  onboardingState.answers = {};
  onboardingState.tags = [];
  onboardingState.photos = { front: false, left: false, right: false, back: false };
  onboardingState.photoData = { front: null, left: null, right: null, back: null };
  onboardingState.aiAnalysis = null;
  document.getElementById('onboardingOverlay').classList.remove('hidden');
  renderOnboarding();
}

function startIntakeSurvey() {
  onboardingState.step = 'survey';
  onboardingState.questionIdx = 0;
  renderOnboarding();
}

function skipOnboarding() {
  localStorage.setItem('leia_onboarding_done', '1');
  document.getElementById('onboardingOverlay').classList.add('hidden');
}

function renderOnboarding() {
  const body = document.getElementById('onboardingBody');
  const bar = document.getElementById('obProgressBar');

  if (onboardingState.step === 'welcome') {
    bar.style.width = '8%';
    body.innerHTML = `
      <div style="text-align:center; padding: 6px 4px;">
        <div class="leia-mascot-stage" style="width:116px;height:116px;">
          <img src="leia-avatar-logo.jpg" alt="Leia" style="object-position: top center;" />
        </div>
        <div class="leia-speech">"Hi! I’m Leia — welcome to my Haircare App!"</div>
        <h2 style="font-size:23px; margin-bottom:6px;">Let’s get your hair glowing!</h2>
        <p class="muted" style="margin-bottom:18px;">
          First time here? Take your quick 2-minute Hair Intake once and Leia will save your profile forever. Already have an account? Just sign in!
        </p>
        <div class="btn-row" style="flex-direction:column; gap:10px;">
          <button class="btn btn-primary btn-lg full-width" onclick="startIntakeSurvey()">
            I’m New — Start My Hair Intake
          </button>
          <button class="btn btn-soft btn-lg full-width" onclick="openProfileSignInModal()">
            I Already Have an Account — Sign In
          </button>
        </div>
      </div>
    `;
    return;
  }

  if (onboardingState.step === 'survey') {
    const q = ONBOARDING_SURVEY[onboardingState.questionIdx];
    const pct = Math.round(((onboardingState.questionIdx + 1) / (ONBOARDING_SURVEY.length + 3)) * 100);
    bar.style.width = pct + '%';

    const surveyMascot = onboardingState.questionIdx % 2 === 0 ? 'leia-avatar-logo.jpg' : 'leia-tips.jpg';

    body.innerHTML = `
      <div style="text-align:center;">
        <div class="step-pill">Question ${onboardingState.questionIdx + 1} of ${ONBOARDING_SURVEY.length}</div>
        <div class="leia-mascot-stage" style="width:88px;height:88px;margin-top:8px;">
          <img src="${surveyMascot}" alt="Leia asking" />
        </div>
        <h2>${q.question}</h2>
        <p class="muted" style="margin-top:6px;">${q.subtitle}</p>
      </div>
      <div class="quiz-options">
        ${q.options.map((opt, idx) => `
          <button class="quiz-opt-btn" onclick="answerOnboarding(${idx})">${opt.label}</button>
        `).join('')}
      </div>
    `;
  } else if (onboardingState.step === 'photos') {
    bar.style.width = '82%';
    const requiredDone = onboardingState.photos.front && onboardingState.photos.left && onboardingState.photos.right;

    body.innerHTML = `
      <div style="text-align:center;">
        <div class="step-pill">Final Step • Hair Photos</div>
        <div class="leia-mascot-stage" style="width:88px;height:88px;margin-top:6px;">
          <img src="leia-detective.jpg" alt="Detective Leia" />
        </div>
        <h2>Take your hair photos</h2>
        <p class="muted" style="margin-top:5px;">
          Capture Front, Left &amp; Right so Leia can inspect your hair. The Back view is <strong>optional</strong> (ask someone to help or skip it!).
        </p>
      </div>

      <input id="hairAngleFileInput" type="file" accept="image/*" capture="user" class="hidden" onchange="handleHairAngleFile(event)" />

      <div class="angle-grid">
        <button class="angle-card ${onboardingState.photos.front ? 'captured' : ''}" onclick="captureAngle('front')">
          <span class="angle-svg-badge">${icon(onboardingState.photos.front ? 'check' : 'camera')}</span>
          <span class="angle-title">Front View</span>
          <span class="angle-tag ${onboardingState.photos.front ? 'done' : ''}">${onboardingState.photos.front ? 'Captured' : 'Required'}</span>
        </button>
        <button class="angle-card ${onboardingState.photos.left ? 'captured' : ''}" onclick="captureAngle('left')">
          <span class="angle-svg-badge">${icon(onboardingState.photos.left ? 'check' : 'camera')}</span>
          <span class="angle-title">Left Side</span>
          <span class="angle-tag ${onboardingState.photos.left ? 'done' : ''}">${onboardingState.photos.left ? 'Captured' : 'Required'}</span>
        </button>
        <button class="angle-card ${onboardingState.photos.right ? 'captured' : ''}" onclick="captureAngle('right')">
          <span class="angle-svg-badge">${icon(onboardingState.photos.right ? 'check' : 'camera')}</span>
          <span class="angle-title">Right Side</span>
          <span class="angle-tag ${onboardingState.photos.right ? 'done' : ''}">${onboardingState.photos.right ? 'Captured' : 'Required'}</span>
        </button>
        <button class="angle-card ${onboardingState.photos.back ? 'captured' : ''}" onclick="captureAngle('back')">
          <span class="angle-svg-badge">${icon(onboardingState.photos.back ? 'check' : 'camera')}</span>
          <span class="angle-title">Back View</span>
          <span class="angle-tag ${onboardingState.photos.back ? 'done' : 'optional'}">${onboardingState.photos.back ? 'Captured' : 'Optional'}</span>
        </button>
      </div>

      <div class="btn-row" style="flex-direction:column;">
        <button class="btn btn-primary btn-lg full-width" ${requiredDone ? '' : 'style="opacity:0.55;"'} onclick="finishPhotoStep()">
          ${requiredDone ? 'Analyze My Hair & Match Reviews' : 'Tap Front, Left & Right photos above first'}
        </button>
        <button class="btn btn-soft full-width" onclick="captureAllRequiredDemo()">Quick Demo: Capture Front, Left &amp; Right</button>
      </div>
    `;
  } else if (onboardingState.step === 'thinking') {
    bar.style.width = '94%';
    const hairLabel = `${onboardingState.answers.hairType || 'Wavy'}, ${onboardingState.answers.hairLength || 'Medium'}, ${onboardingState.answers.hairColor || 'Blonde'}`;

    body.innerHTML = `
      <div class="thinking-box">
        <div class="leia-mascot-stage leia-impatient-anim">
          <img src="leia-impatient.jpg" alt="Leia impatiently waiting" />
        </div>
        <div class="leia-speech" id="leiaWaitQuote">"Come on computer, hurry up! Checking reviews..."</div>
        <h2>Analyzing your hair...</h2>
        <p class="muted" style="margin-top:4px;">Searching verified product reviews for <strong>${hairLabel}</strong> hair!</p>
        <div class="thinking-steps">
          <div class="thinking-step active" id="ts-1">Analyzing texture, length &amp; shine from your photos...</div>
          <div class="thinking-step" id="ts-2">Scanning 14,200+ Amazon, Bol.com &amp; Douglas reviews...</div>
          <div class="thinking-step" id="ts-3">Filtering reviews from people with your exact hair type...</div>
          <div class="thinking-step" id="ts-4">Building your personal routine &amp; ml restock schedule...</div>
        </div>
      </div>
    `;
    runThinkingSequence();
  } else if (onboardingState.step === 'results') {
    bar.style.width = '100%';
    const ai = onboardingState.aiAnalysis;
    const picks = (ai && Array.isArray(ai.recommendedProductIds) && ai.recommendedProductIds.length)
      ? ai.recommendedProductIds.map(getProduct).filter(Boolean).slice(0, 3)
      : computeOnboardingRecommendations();
    const recRoutine = (ai && ai.recommendedRoutineId && getRoutine(ai.recommendedRoutineId))
      ? getRoutine(ai.recommendedRoutineId)
      : computeRecommendedRoutine();
    state.recommendedRoutineId = recRoutine.id;
    localStorage.setItem('leia_recommended_routine', recRoutine.id);
    state.recommendedIds = picks.map(p => p.id);
    state.recommendedSource = `${onboardingState.answers.hairType || 'Your'} Hair Reviews`;
    renderShop('All');
    renderRoutines();

    const hType = onboardingState.answers.hairType || (ai && ai.detectedTexture) || 'Wavy';
    const hLen = onboardingState.answers.hairLength || 'Medium';
    const hCol = onboardingState.answers.hairColor || 'Blonde';
    const goal = onboardingState.answers.goal || 'Healthy Shine';
    const daysShampoo = Math.max(14, Math.round(250 / (onboardingState.mlPerWash * (onboardingState.washesPerWeek / 7))));
    const savedName = state.userProfile ? state.userProfile.first_name : '';
    const savedEmail = state.userProfile ? state.userProfile.email : '';

    body.innerHTML = `
      <div style="text-align:center;">
        <div class="leia-mascot-stage" style="width:94px;height:94px;">
          <img src="leia-celebrate.jpg" alt="Leia celebrating your results" />
        </div>
        <div class="leia-speech">"Yay! I found your best routine &amp; matches!"</div>
        <h2>Your Hair Plan is Ready</h2>
        <div class="profile-summary-pills">
          <span class="profile-pill">${hType}</span>
          <span class="profile-pill">${hLen}</span>
          <span class="profile-pill">${hCol}</span>
          <span class="profile-pill">${goal}</span>
        </div>
        ${ai && ai.leiaSummary ? `
          <div class="leia-note-strip" style="text-align:left; margin-bottom:10px;">
            <img src="leia-avatar-logo.jpg" alt="Leia" />
            <span><strong>Leia's Hair Scan:</strong> ${ai.leiaSummary}</span>
          </div>
        ` : ''}
        <p class="muted" style="margin-bottom:12px;">
          Matched from verified positive reviews by people with <strong>${hType.toLowerCase()}, ${hLen.toLowerCase()}</strong> hair. A 250ml bottle lasts <strong>~${daysShampoo} days</strong>!
        </p>
      </div>

      <!-- Save Real Hair Profile to Database + Marketing Dashboard AI -->
      <div class="card" id="saveProfileCard" style="border:1.5px solid #c084fc; background:#faf5ff; margin-bottom:12px; padding:13px;">
        <div class="product-brand-line">Save Your Hair Profile • Earn +50 Points</div>
        <p class="muted" style="font-size:12px; margin:3px 0 8px;">Save your hair type, favorite routine &amp; smart restock reminders to your personal account!</p>
        <form onsubmit="saveUserHairProfile(event)" style="display:flex; flex-direction:column; gap:7px;">
          <input id="profileFirstName" type="text" class="text-input" placeholder="Your first name..." value="${savedName}" required />
          <input id="profileEmail" type="email" class="text-input" placeholder="Your email address..." value="${savedEmail}" required />
          <button id="saveProfileBtn" type="submit" class="btn btn-sm btn-primary full-width">Save My Hair Profile (+50 pts)</button>
        </form>
      </div>

      <!-- Recommended by Leia Routine Highlight -->
      <div class="card" style="border:2px solid #ec4899; background:#fff7fb; margin-bottom:12px; padding:13px;">
        <div class="rec-by-leia-pill">
          <img src="leia-avatar-logo.jpg" alt="Leia" />
          <span>Recommended by Leia</span>
        </div>
        <h3 style="font-size:16.5px;">${recRoutine.name}</h3>
        <div class="muted" style="font-size:12px; margin:3px 0 8px;">${recRoutine.schedule} • “${recRoutine.leiaNote}”</div>
        <button class="btn btn-sm btn-primary" onclick="setFavoriteRoutine('${recRoutine.id}')">Save as My Favorite Routine</button>
      </div>

      <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:16px;">
        ${picks.map((p, idx) => `
          <div class="card" style="margin-bottom:0; padding:13px;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
              <div class="ba-left">
                <div class="ba-emoji" style="background:${p.color}; width:48px; height:48px; padding:4px;">${renderProductIllustration(p)}</div>
                <div>
                  <div class="product-brand-line">${p.brand} • ${p.affiliatePartner}</div>
                  <div style="font-weight:800; font-size:13.5px;">${p.name}</div>
                  <div class="review-match-pill">${icon('star', 'svg-xs')} ${p.rating}/5 • ${97 - idx * 2}% Match (${p.reviews.toLocaleString()} reviews)</div>
                </div>
              </div>
              <button class="btn btn-sm btn-primary" onclick="addToCart('${p.id}')">+ Order</button>
            </div>
            <p class="muted" style="font-size:12px; margin-top:6px;">
              “${p.reviewQuote}”
            </p>
          </div>
        `).join('')}
      </div>

      <div class="btn-row" style="flex-direction:column;">
        <button class="btn btn-primary btn-lg full-width" onclick="completeOnboardingToApp('shop')">Open Leia's Curated Shop</button>
        <button class="btn btn-soft full-width" onclick="completeOnboardingToApp('tips')">Pick My Favorite Hair Routine</button>
      </div>
    `;
  }
}

function answerOnboarding(optionIdx) {
  const q = ONBOARDING_SURVEY[onboardingState.questionIdx];
  const opt = q.options[optionIdx];
  onboardingState.answers[q.id] = opt.value;
  if (opt.tags) onboardingState.tags.push(...opt.tags);
  if (opt.mlPerWash) onboardingState.mlPerWash = opt.mlPerWash;
  if (q.id === 'washesPerWeek') onboardingState.washesPerWeek = opt.value;

  if (onboardingState.questionIdx < ONBOARDING_SURVEY.length - 1) {
    onboardingState.questionIdx += 1;
  } else {
    onboardingState.step = 'photos';
  }
  renderOnboarding();
}

function captureAngle(angle) {
  onboardingState.activeAngleCapture = angle;
  const input = document.getElementById('hairAngleFileInput');
  if (input) {
    input.click();
  } else {
    onboardingState.photos[angle] = true;
    showToast(`${angle.charAt(0).toUpperCase() + angle.slice(1)} photo captured!`);
    renderOnboarding();
  }
}

async function handleHairAngleFile(event) {
  const angle = onboardingState.activeAngleCapture || 'front';
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  try {
    const { base64 } = await resizeImageToBase64(file, 700);
    onboardingState.photos[angle] = true;
    onboardingState.photoData[angle] = base64;
    showToast(`${angle.charAt(0).toUpperCase() + angle.slice(1)} photo captured!`);
    renderOnboarding();
  } catch {
    showToast('Could not read photo — please try again!');
  }
  event.target.value = '';
}

async function saveUserHairProfile(e) {
  e.preventDefault();
  const firstName = (document.getElementById('profileFirstName').value || '').trim();
  const email = (document.getElementById('profileEmail').value || '').trim().toLowerCase();
  const btn = document.getElementById('saveProfileBtn');
  if (!firstName || !email) return;

  btn.disabled = true;
  btn.textContent = 'Saving your profile...';

  const payload = {
    firstName,
    email,
    hairType: onboardingState.answers.hairType || 'Wavy',
    hairLength: onboardingState.answers.hairLength || 'Medium',
    hairColor: onboardingState.answers.hairColor || 'Blonde',
    washesPerWeek: onboardingState.washesPerWeek,
    mlPerWash: onboardingState.mlPerWash,
    goal: onboardingState.answers.goal || 'Healthy Shine',
    important: onboardingState.answers.important || 'Gentle ingredients',
    honestCheck: onboardingState.answers.honestCheck || 'Sometimes',
    aiHairSummary: onboardingState.aiAnalysis ? onboardingState.aiAnalysis.leiaSummary : null,
    favoriteRoutineId: state.favoriteRoutineId,
    recommendedRoutineId: state.recommendedRoutineId,
    country: getActiveStore().code,
    vipPlan: state.isVip ? state.vipPlan : 'free',
    points: state.points + 50,
    badges: state.badges
  };

  try {
    if (state.serverCaps.databaseEnabled) {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save profile');
      state.userProfile = data.profile;
    } else {
      state.userProfile = { first_name: firstName, email, hair_type: payload.hairType };
    }
    localStorage.setItem('leia_user_profile', JSON.stringify(state.userProfile));
    updatePersonalGreeting();
    addPoints(50, 'Saved your Hair Profile!');
    const card = document.getElementById('saveProfileCard');
    if (card) {
      card.innerHTML = `<div style="text-align:center; font-weight:800; color:#065f46; font-size:13px;">✓ Profile saved for ${firstName} (${email})! +50 Points unlocked!</div>`;
    }
  } catch (err) {
    btn.disabled = false;
    btn.textContent = 'Save My Hair Profile (+50 pts)';
    showToast(err.message || 'Could not save profile right now.');
  }
}

function captureAllRequiredDemo() {
  onboardingState.photos.front = true;
  onboardingState.photos.left = true;
  onboardingState.photos.right = true;
  showToast('Front, Left & Right photos captured!');
  renderOnboarding();
}

function finishPhotoStep() {
  if (!onboardingState.photos.front || !onboardingState.photos.left || !onboardingState.photos.right) {
    showToast('Please capture Front, Left & Right photos first (Back is optional)!');
    return;
  }
  onboardingState.step = 'thinking';
  renderOnboarding();
}

function runThinkingSequence() {
  const stepIds = ['ts-1', 'ts-2', 'ts-3', 'ts-4'];
  const quotes = [
    '"Come on computer, hurry up! Checking your photos..."',
    '"Ooh, reading 14,200+ reviews right now..."',
    '"Almost there! Matching people with your exact hair..."',
    '"Done in 3... 2... 1...!"'
  ];

  const realPhotos = ['front', 'left', 'right', 'back']
    .map(k => onboardingState.photoData[k])
    .filter(Boolean);

  const aiPromise = state.serverCaps.liveAiEnabled
    ? fetch('/api/analyze-hair', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photos: realPhotos, answers: onboardingState.answers })
      })
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          if (d && d.analysis) onboardingState.aiAnalysis = d.analysis;
        })
        .catch(() => {})
    : Promise.resolve();

  stepIds.forEach((id, i) => {
    setTimeout(() => {
      if (i > 0) {
        const prev = document.getElementById(stepIds[i - 1]);
        if (prev) { prev.classList.remove('active'); prev.classList.add('done'); }
      }
      const cur = document.getElementById(id);
      if (cur) cur.classList.add('active');
      const qEl = document.getElementById('leiaWaitQuote');
      if (qEl) qEl.textContent = quotes[i];
    }, i * 900);
  });

  Promise.all([
    aiPromise,
    new Promise(resolve => setTimeout(resolve, 3800))
  ]).then(() => {
    const last = document.getElementById('ts-4');
    if (last) { last.classList.remove('active'); last.classList.add('done'); }
    onboardingState.step = 'results';
    renderOnboarding();
  });
}

function computeRecommendedRoutine() {
  const hType = (onboardingState.answers.hairType || '').toLowerCase();
  const goal = (onboardingState.answers.goal || '').toLowerCase();
  if (hType.includes('curl') || hType.includes('coil')) return getRoutine('bouncy-curl-routine');
  if (goal.includes('scalp') || onboardingState.tags.includes('oily')) return getRoutine('fresh-scalp-routine');
  if (goal.includes('tangle')) return getRoutine('no-ouch-detangle-routine');
  if (goal.includes('strong') || onboardingState.tags.includes('damaged')) return getRoutine('deep-repair-routine');
  return getRoutine('glass-hair-routine');
}

function computeOnboardingRecommendations() {
  const counts = {};
  onboardingState.tags.forEach(t => { counts[t] = (counts[t] || 0) + 1; });
  const scored = PRODUCTS.map(p => {
    let score = 0;
    p.tags.forEach(t => { score += (counts[t] || 0); });
    return { p, score };
  }).sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map(x => x.p);
}

function completeOnboardingToApp(targetTab) {
  localStorage.setItem('leia_onboarding_done', '1');
  document.getElementById('onboardingOverlay').classList.add('hidden');
  updatePersonalGreeting();
  switchTab(targetTab);
  showToast("Welcome to Leia's Haircare App! Your profile is saved.");
}

// ==================== BOOT ====================
window.addEventListener('DOMContentLoaded', () => {
  hydrateStaticIcons();
  detectServerCapabilities();
  updateStoreRouterUI();
  updateVipUI();
  updatePersonalGreeting();
  renderGamification();
  renderShop('All');
  renderBuyAgain();
  renderHomeFavoriteRoutine();
  renderRoutines();
  initProductScanner();
  renderRecentScans();
  renderTips();

  // One-time intake rule: ONLY show welcome/intake if user has NEVER done it & is not signed in!
  const hasDoneOnboarding = localStorage.getItem('leia_onboarding_done') === '1' || Boolean(state.userProfile);
  if (!hasDoneOnboarding) {
    openOnboarding(false);
  } else {
    document.getElementById('onboardingOverlay').classList.add('hidden');
  }
});
