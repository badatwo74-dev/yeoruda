/**
 * 여루다 (YEORUDA) 웹 애플리케이션 인터랙션 모듈
 */
(function () {
  'use strict';

  const DATA = window.YEORUDA_DATA;
  if (!DATA) return;

  const menuById = Object.fromEntries(DATA.menus.map((item) => [item.id, item]));

  // Application State
  const state = {
    activeFilter: 'all',
    currentMenuId: null,
    selectedOptions: [], // array of option indices per optionGroup
    qty: 1,
    activeModalId: null,
    activeDeliveryAppKey: 'baemin'
  };

  let toastTimer = null;

  /* =========================================================
     1. Utilities (Toast, Clipboard, Formatting)
     ========================================================= */

  function formatWon(amount) {
    return `${Number(amount).toLocaleString('ko-KR')}원`;
  }

  function showToast(message, icon = 'check_circle') {
    const toast = document.getElementById('app-toast');
    const toastMsg = document.getElementById('app-toast-message');
    const toastIcon = document.getElementById('app-toast-icon');
    if (!toast || !toastMsg) return;

    toastMsg.textContent = message;
    if (toastIcon) toastIcon.textContent = icon;

    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  async function copyToClipboard(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      showToast(successMessage, 'content_copy');
    } catch {
      showToast('복사에 실패했습니다. 직접 선택해 복사해 주세요.', 'error');
    }
  }

  function getBadgeClasses(tone) {
    switch (tone) {
      case 'signature':
        return 'bg-primary-container text-white';
      case 'accent':
        return 'bg-error text-on-error';
      case 'warm':
        return 'bg-secondary-fixed text-on-secondary-fixed-variant';
      case 'blue':
        return 'bg-primary-fixed text-on-primary-fixed-variant';
      default:
        return 'bg-surface-container text-on-surface-variant';
    }
  }

  /* =========================================================
     2. Real-Time Business Hours Status (KST / Asia/Seoul)
     ========================================================= */

  function computeBusinessStatus() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Seoul',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(now);

    const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const weekday = dayMap[map.weekday];
    const hour = Number(map.hour === '24' ? 0 : map.hour);
    const minute = Number(map.minute);
    const totalMinutes = hour * 60 + minute;

    const h = DATA.store.hours;
    const openMin = h.openHour * 60 + h.openMinute; // 630 (10:30)
    const breakStartMin = h.breakStartHour * 60 + h.breakStartMinute; // 900 (15:00)
    const breakEndMin = h.breakEndHour * 60 + h.breakEndMinute; // 1020 (17:00)
    const closeMin = h.closeHour * 60 + h.closeMinute; // 1200 (20:00)

    if (weekday === h.closedDayOfWeek) {
      return {
        tone: 'closed',
        shortLabel: '오늘 정기휴무',
        detailLabel: '매주 토요일 휴무 · 일요일 10:30 정상 영업'
      };
    }

    if (totalMinutes >= openMin && totalMinutes < breakStartMin) {
      return {
        tone: 'open',
        shortLabel: '지금 영업 중',
        detailLabel: '10:30 ~ 20:00 · 브레이크타임 15:00 시작'
      };
    }

    if (totalMinutes >= breakStartMin && totalMinutes < breakEndMin) {
      return {
        tone: 'break',
        shortLabel: '브레이크타임',
        detailLabel: '15:00 ~ 17:00 · 오후 5시에 다시 문을 엽니다'
      };
    }

    if (totalMinutes >= breakEndMin && totalMinutes < closeMin) {
      return {
        tone: 'open',
        shortLabel: '저녁 영업 중',
        detailLabel: '20:00까지 영업합니다 (포장·배달 가능)'
      };
    }

    if (totalMinutes < openMin) {
      return {
        tone: 'preparing',
        shortLabel: '오픈 준비 중',
        detailLabel: '오늘 10:30에 영업을 시작합니다'
      };
    }

    // After 20:00
    const isFridayNight = weekday === 5;
    return {
      tone: 'closed',
      shortLabel: '금일 영업 종료',
      detailLabel: isFridayNight
        ? '내일(토)은 정기휴무 · 일요일 10:30 정상 영업'
        : '내일 10:30에 따뜻하게 모시겠습니다'
    };
  }

  function renderBusinessStatus() {
    const status = computeBusinessStatus();

    const styleByTone = {
      open: {
        dot: 'bg-emerald-400 status-dot-live',
        heroPill: 'bg-emerald-950/65 text-emerald-100 border border-emerald-400/40',
        cardPill: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
        cardDot: 'bg-emerald-500 status-dot-live'
      },
      break: {
        dot: 'bg-amber-400',
        heroPill: 'bg-amber-950/70 text-amber-100 border border-amber-400/40',
        cardPill: 'bg-amber-50 text-amber-800 border border-amber-200',
        cardDot: 'bg-amber-500'
      },
      preparing: {
        dot: 'bg-sky-300',
        heroPill: 'bg-primary/75 text-sky-100 border border-sky-300/35',
        cardPill: 'bg-sky-50 text-sky-800 border border-sky-200',
        cardDot: 'bg-sky-500'
      },
      closed: {
        dot: 'bg-rose-400',
        heroPill: 'bg-rose-950/70 text-rose-100 border border-rose-400/40',
        cardPill: 'bg-rose-50 text-rose-800 border border-rose-200',
        cardDot: 'bg-rose-500'
      }
    };

    const style = styleByTone[status.tone];

    const heroBadge = document.getElementById('hero-live-status');
    if (heroBadge) {
      heroBadge.className = `inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full backdrop-blur-md text-[13px] font-semibold ${style.heroPill}`;
      heroBadge.innerHTML = `<span class="w-2 h-2 rounded-full ${style.dot}"></span><span>${status.shortLabel}</span><span class="hidden sm:inline opacity-90 font-medium">· ${status.detailLabel}</span>`;
    }

    const infoBadge = document.getElementById('location-live-status');
    if (infoBadge) {
      infoBadge.className = `inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-bold ${style.cardPill}`;
      infoBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full ${style.cardDot}"></span><span>${status.shortLabel}</span>`;
    }

    const infoSub = document.getElementById('location-live-sub');
    if (infoSub) {
      infoSub.textContent = status.detailLabel;
    }
  }

  /* =========================================================
     3. Menu Rendering & Category / Family Pick Filtering
     ========================================================= */

  function renderFamilyCombos() {
    const container = document.getElementById('family-combos-panel');
    if (!container) return;

    container.innerHTML = `
      <div class="diner-card rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-[#FFFBF5] to-[#FFFFFF]">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center flex-shrink-0">
              <span class="material-symbols-outlined text-[18px]">diversity_3</span>
            </span>
            <div>
              <h3 class="font-display text-[17px] font-bold text-primary">여루다 가족 외식 추천 조합</h3>
              <p class="text-[13px] sm:text-sm text-on-surface-variant leading-relaxed">아이 입맛과 어른 입맛을 한 상에 담은 인기 조합입니다. 메뉴를 누르면 상세 옵션을 확인할 수 있어요.</p>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${DATA.familyCombos
            .map(
              (combo) => `
            <div class="rounded-xl p-4 bg-surface-container-low/75 border border-[#B5895A]/25 flex flex-col justify-between gap-3">
              <div class="flex flex-col gap-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-bold text-[15px] text-primary">${combo.title}</span>
                  <span class="text-[15px] font-extrabold text-secondary tabular-nums whitespace-nowrap">합계 ${formatWon(combo.totalPrice)}</span>
                </div>
                <p class="text-[13px] sm:text-sm text-on-surface-variant leading-relaxed">${combo.description}</p>
              </div>
              <div class="flex flex-wrap gap-1.5">
                ${combo.items
                  .map((id) => {
                    const m = menuById[id];
                    if (!m) return '';
                    return `
                      <button type="button"
                        data-open-menu="${m.id}"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#B5895A]/35 text-[13px] font-semibold text-on-surface hover:border-primary hover:text-primary transition-colors">
                        <span>${m.title}</span>
                        <span class="text-xs font-bold text-secondary tabular-nums">${m.price.toLocaleString('ko-KR')}</span>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function createMenuCardHtml(item, isCompact) {
    const badgesHtml = item.badges
      .map(
        (b) =>
          `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold leading-tight ${getBadgeClasses(b.tone)}">${b.label}</span>`
      )
      .join('');

    const familyAttr = item.familyPick ? 'true' : 'false';
    const summerAttr = item.summerSpecial ? 'true' : 'false';

    if (isCompact) {
      const hasCompactPhoto = item.hasOwnPhoto !== false;
      const compactThumbHtml = hasCompactPhoto
        ? `<div class="w-full h-36 sm:h-40 rounded-lg overflow-hidden bg-surface-container">
             <img src="${item.image}" alt="${item.title}" decoding="async"
               class="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105" />
           </div>`
        : `<div class="w-full h-36 sm:h-40 rounded-lg bg-gradient-to-br from-secondary-fixed/75 to-surface-container flex flex-col items-center justify-center text-secondary gap-1.5 border border-[#B5895A]/25">
             <span class="material-symbols-outlined text-[30px]">${item.icon || 'tapas'}</span>
             <span class="text-xs font-bold">${item.modalBadge || '추가 메뉴'}</span>
           </div>`;

      return `
        <button type="button"
          data-open-menu="${item.id}"
          data-family-pick="${familyAttr}"
          data-summer-special="${summerAttr}"
          class="menu-item-card group diner-card diner-card-interactive rounded-xl p-3.5 text-left flex flex-col justify-between gap-3 w-full h-full">
          <div class="flex flex-col gap-2">
            ${compactThumbHtml}
            <div class="flex items-center justify-between gap-2 pt-0.5">
              <span class="font-display text-[17px] font-bold text-on-surface group-hover:text-primary transition-colors">${item.title}</span>
              <div class="flex flex-wrap gap-1">${badgesHtml}</div>
            </div>
            <p class="text-[13px] text-on-surface-variant line-clamp-2 leading-[1.55]">${item.desc}</p>
          </div>
          <div class="flex items-center justify-between pt-2 border-t border-surface-container">
            <span class="font-display text-[17px] font-extrabold text-secondary tabular-nums">${item.priceText}</span>
            <span class="text-xs font-bold text-primary inline-flex items-center gap-0.5">
              상세 <span class="material-symbols-outlined text-[15px]">chevron_right</span>
            </span>
          </div>
        </button>
      `;
    }

    const hasPhoto = item.hasOwnPhoto !== false;
    const thumbnailHtml = hasPhoto
      ? `<div class="w-[88px] h-[88px] sm:w-24 sm:h-24 rounded-xl overflow-hidden flex-shrink-0 bg-surface-container">
           <img src="${item.image}" alt="${item.title}" decoding="async"
             class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
         </div>`
      : `<div class="w-[88px] h-[88px] sm:w-24 sm:h-24 rounded-xl flex-shrink-0 bg-gradient-to-br from-secondary-fixed/75 to-surface-container flex flex-col items-center justify-center text-secondary gap-1 border border-[#B5895A]/25">
           <span class="material-symbols-outlined text-[26px]">local_fire_department</span>
           <span class="text-xs font-bold">인기 별미</span>
         </div>`;

    return `
      <button type="button"
        data-open-menu="${item.id}"
        data-family-pick="${familyAttr}"
        data-summer-special="${summerAttr}"
        class="menu-item-card group diner-card diner-card-interactive rounded-xl p-4 sm:p-5 text-left flex items-center gap-4 w-full">
        ${thumbnailHtml}
        <div class="flex-1 min-w-0 flex flex-col gap-1.5">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-1.5 flex-wrap">
              <span class="font-display text-[18px] font-bold text-on-surface group-hover:text-primary transition-colors">${item.title}</span>
              ${badgesHtml}
            </div>
          </div>
          <p class="text-sm sm:text-[15px] text-on-surface-variant leading-[1.6] line-clamp-2">${item.desc}</p>
          <div class="flex items-center justify-between pt-1">
            <span class="font-display text-[17px] font-extrabold text-secondary tabular-nums">${item.priceText}</span>
            <span class="text-[13px] font-bold text-primary/90 group-hover:text-primary inline-flex items-center gap-0.5">
              옵션 보기 <span class="material-symbols-outlined text-[16px]">chevron_right</span>
            </span>
          </div>
        </div>
      </button>
    `;
  }

  let isMenuMounted = false;

  function mountMenuListOnce() {
    const container = document.getElementById('menu-groups-container');
    if (!container || isMenuMounted) return;

    const htmlParts = DATA.categories.map((cat) => {
      const items = DATA.menus.filter((m) => m.category === cat.id);
      if (items.length === 0) return '';

      const isCompact = cat.layout === 'compact';
      const gridClass = isCompact
        ? 'grid grid-cols-1 sm:grid-cols-3 gap-3'
        : 'grid grid-cols-1 md:grid-cols-2 gap-3.5';

      return `
        <div class="menu-group flex flex-col gap-3" data-category="${cat.id}">
          <div class="flex flex-col gap-2">
            <div class="flex items-center justify-between pb-1.5 border-b border-[#B5895A]/30">
              <h3 class="font-display text-[19px] font-extrabold text-primary flex items-center gap-2">
                <span class="material-symbols-outlined text-secondary-accent text-[22px]">${cat.icon}</span>
                <span>${cat.name}</span>
                <span data-group-count class="text-[13px] font-bold text-on-surface-variant">${items.length}</span>
              </h3>
              <span class="text-[13px] font-semibold text-on-surface-variant">${cat.subtitle}</span>
            </div>
            ${
              cat.notice
                ? `<div class="px-3.5 py-2.5 rounded-lg bg-surface-container/90 text-on-surface text-[13px] sm:text-sm font-medium leading-relaxed flex items-center gap-2">
                     <span class="material-symbols-outlined text-[17px] text-secondary flex-shrink-0">info</span>
                     <span>${cat.notice.replace(/^※\s*/, '')}</span>
                   </div>`
                : ''
            }
          </div>
          <div class="${gridClass}">
            ${items.map((item) => createMenuCardHtml(item, isCompact)).join('')}
          </div>
        </div>
      `;
    });

    container.innerHTML = htmlParts.join('');
    isMenuMounted = true;
  }

  function applyMenuFilterDOM(category) {
    state.activeFilter = category;
    mountMenuListOnce();

    // Update category filter chip active states
    const buttons = document.querySelectorAll('#menu-chip-group [data-filter]');
    buttons.forEach((btn) => {
      const btnFilter = btn.getAttribute('data-filter');
      const isActive = btnFilter === category;
      btn.setAttribute('aria-pressed', String(isActive));
      if (isActive) {
        btn.className =
          btnFilter === 'summer'
            ? 'menu-tab px-4 py-2 rounded-full text-sm font-bold bg-error text-on-error shadow-sm whitespace-nowrap transition-colors cursor-pointer'
            : 'menu-tab px-4 py-2 rounded-full text-sm font-bold bg-primary text-on-primary shadow-sm whitespace-nowrap transition-colors cursor-pointer';
      } else {
        btn.className =
          btnFilter === 'summer'
            ? 'menu-tab px-4 py-2 rounded-full text-sm font-semibold bg-white text-error border border-error/40 hover:border-error hover:bg-error/5 whitespace-nowrap transition-colors cursor-pointer'
            : 'menu-tab px-4 py-2 rounded-full text-sm font-semibold bg-white text-on-surface-variant border border-[#B5895A]/35 hover:border-primary/50 hover:text-primary whitespace-nowrap transition-colors cursor-pointer';
      }
    });

    // Toggle visibility of existing DOM nodes (zero innerHTML rebuild, zero image re-decode)
    const groups = document.querySelectorAll('#menu-groups-container .menu-group');
    groups.forEach((group) => {
      const catId = group.getAttribute('data-category');
      const groupAllowed =
        category === 'all' || category === 'family' || category === 'summer' || catId === category;

      let visibleCount = 0;
      const cards = group.querySelectorAll('.menu-item-card');
      cards.forEach((card) => {
        const isFamilyPick = card.getAttribute('data-family-pick') === 'true';
        const isSummerSpecial = card.getAttribute('data-summer-special') === 'true';
        const showCard =
          groupAllowed &&
          (category !== 'family' || isFamilyPick) &&
          (category !== 'summer' || isSummerSpecial);
        card.classList.toggle('hidden', !showCard);
        if (showCard) visibleCount++;
      });

      group.classList.toggle('hidden', visibleCount === 0);
      const countEl = group.querySelector('[data-group-count]');
      if (countEl) countEl.textContent = String(visibleCount);
    });
  }

  function setMenuFilter(category, options = { scrollToMenu: false }) {
    if (!options.scrollToMenu) {
      applyMenuFilterDOM(category);
      return;
    }

    const menuSection = document.getElementById('menu');
    const headerEl = document.querySelector('header');
    const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 64;
    const menuTop = menuSection
      ? Math.max(0, Math.round(menuSection.getBoundingClientRect().top + window.scrollY - headerHeight))
      : 0;

    // If user is scrolled BELOW #menu, scroll smoothly first and apply filter on arrival
    // so changing #menu's height never causes an upward page snap mid-scroll
    if (window.scrollY > menuTop + 40) {
      smoothScrollToSection('menu', () => {
        applyMenuFilterDOM(category);
      });
    } else {
      applyMenuFilterDOM(category);
      smoothScrollToSection('menu');
    }
  }

  /* =========================================================
     4. Modals (Menu Detail, Delivery Apps, Map Links)
     ========================================================= */

  function openModal(modalId) {
    // Close any currently open modal first
    if (state.activeModalId && state.activeModalId !== modalId) {
      closeModal(state.activeModalId);
    }

    const modal = document.getElementById(modalId);
    if (!modal) return;

    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    // Force reflow so CSS transition plays smoothly
    void modal.offsetWidth;
    modal.classList.add('is-open');

    state.activeModalId = modalId;
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalId) {
    const targetId = modalId || state.activeModalId;
    if (!targetId) return;

    const modal = document.getElementById(targetId);
    if (!modal) return;

    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');

    if (state.activeModalId === targetId) {
      state.activeModalId = null;
      document.body.style.overflow = '';
    }

    setTimeout(() => {
      if (!modal.classList.contains('is-open')) {
        modal.classList.add('hidden');
      }
    }, 220);
  }

  function openMenuDetail(menuId) {
    const item = menuById[menuId];
    if (!item) return;

    state.currentMenuId = menuId;
    state.selectedOptions = item.optionGroups.map(() => 0);
    state.qty = 1;

    const imgEl = document.getElementById('menu-detail-image');
    const photoBadge = document.getElementById('menu-detail-photo-note');
    const titleEl = document.getElementById('menu-detail-title');
    const badgeEl = document.getElementById('menu-detail-badge');
    const priceEl = document.getElementById('menu-detail-price');
    const descEl = document.getElementById('menu-detail-desc');
    const qtyEl = document.getElementById('menu-detail-qty');

    if (imgEl) {
      imgEl.style.backgroundImage = `url('${item.image}')`;
    }
    if (photoBadge) {
      photoBadge.classList.toggle('hidden', item.hasOwnPhoto !== false);
    }
    if (titleEl) titleEl.textContent = item.title;
    if (badgeEl) {
      const hasBadge = Boolean(item.modalBadge);
      badgeEl.textContent = item.modalBadge || '';
      badgeEl.classList.toggle('hidden', !hasBadge);
    }
    if (priceEl) priceEl.textContent = formatWon(item.price);
    if (descEl) descEl.textContent = item.detailDesc || item.desc;
    if (qtyEl) qtyEl.textContent = '1';

    renderMenuDetailOptions(item);
    updateMenuDetailTotal();
    openModal('menu-detail-modal');
  }

  function renderMenuDetailOptions(item) {
    const container = document.getElementById('menu-detail-options');
    if (!container) return;

    container.innerHTML = item.optionGroups
      .map(
        (group, groupIdx) => `
        <div class="flex flex-col gap-2">
          <span class="text-[13px] font-bold text-on-surface-variant">${group.label}</span>
          <div class="flex flex-wrap gap-2">
            ${group.options
              .map((opt, optIdx) => {
                const isSelected = state.selectedOptions[groupIdx] === optIdx;
                const btnClass = isSelected
                  ? 'px-3.5 py-2 rounded-lg text-[13px] font-bold bg-primary text-on-primary shadow-sm transition-colors cursor-pointer'
                  : 'px-3.5 py-2 rounded-lg text-[13px] font-semibold bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer';
                return `
                  <button type="button"
                    data-opt-group="${groupIdx}"
                    data-opt-index="${optIdx}"
                    aria-pressed="${isSelected}"
                    class="${btnClass}">
                    ${opt.label}
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `
      )
      .join('');
  }

  function getSelectedOrderSummary() {
    const item = menuById[state.currentMenuId];
    if (!item) return null;

    let extraTotal = 0;
    const chosenLabels = [];

    item.optionGroups.forEach((group, groupIdx) => {
      const idx = state.selectedOptions[groupIdx] || 0;
      const opt = group.options[idx];
      if (opt) {
        extraTotal += opt.extra;
        chosenLabels.push(opt.label);
      }
    });

    const unitPrice = item.price + extraTotal;
    const totalPrice = unitPrice * state.qty;

    return {
      item,
      chosenLabels,
      unitPrice,
      totalPrice,
      qty: state.qty
    };
  }

  function updateMenuDetailTotal() {
    const summary = getSelectedOrderSummary();
    if (!summary) return;

    const totalEl = document.getElementById('menu-detail-total');
    const summaryEl = document.getElementById('menu-detail-summary-text');

    if (totalEl) totalEl.textContent = formatWon(summary.totalPrice);
    if (summaryEl) {
      summaryEl.textContent = `${summary.chosenLabels.join(' · ')} × ${summary.qty}개`;
    }
  }

  function updateMenuQty(delta) {
    state.qty = Math.max(1, Math.min(20, state.qty + delta));
    const qtyEl = document.getElementById('menu-detail-qty');
    if (qtyEl) qtyEl.textContent = String(state.qty);
    updateMenuDetailTotal();
  }

  function openDeliveryModal(appKey) {
    const key = DATA.deliveryApps[appKey] ? appKey : 'baemin';
    state.activeDeliveryAppKey = key;
    const app = DATA.deliveryApps[key];

    const badge = document.getElementById('delivery-app-badge');
    const msg = document.getElementById('delivery-app-message');
    const linkBtn = document.getElementById('delivery-app-link');

    if (badge) {
      badge.textContent = app.name;
      badge.style.backgroundColor = app.color;
      badge.style.color = app.textColor;
    }
    if (msg) {
      msg.textContent = app.message;
    }
    if (linkBtn) {
      linkBtn.href = app.searchUrl;
      linkBtn.style.backgroundColor = app.color;
      linkBtn.style.color = app.textColor;
    }

    // Highlight active selector pill inside delivery modal with each platform's brand color
    document.querySelectorAll('[data-delivery-switch]').forEach((btn) => {
      const btnKey = btn.getAttribute('data-delivery-switch');
      const isCurrent = btnKey === key;
      if (isCurrent) {
        btn.className = 'flex-1 py-2.5 px-2 rounded-lg text-[13px] font-bold text-white shadow-sm transition-colors cursor-pointer';
        btn.style.backgroundColor = app.color;
      } else {
        btn.className = 'flex-1 py-2.5 px-2 rounded-lg text-[13px] font-semibold bg-surface-container text-on-surface-variant hover:text-primary transition-colors cursor-pointer';
        btn.style.backgroundColor = '';
      }
    });

    openModal('delivery-app-modal');
  }

  /* =========================================================
     5. Smooth Navigation Scroll, Scroll Spy & Scroll Reveal
     ========================================================= */

  let activeScrollRafId = null;
  let isProgrammaticScroll = false;

  function setActiveNav(sectionId) {
    document.querySelectorAll('[data-nav-target]').forEach((link) => {
      const target = link.getAttribute('data-nav-target');
      const isActive = target === sectionId;
      if (link.classList.contains('nav-link-desktop')) {
        link.classList.toggle('is-active', isActive);
      } else {
        // Mobile bottom nav
        link.classList.toggle('text-primary', isActive);
        link.classList.toggle('font-bold', isActive);
        link.classList.toggle('text-on-surface-variant', !isActive);
        const icon = link.querySelector('.material-symbols-outlined');
        if (icon) icon.classList.toggle('icon-filled', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    });
  }

  function cancelSmoothScroll() {
    if (activeScrollRafId !== null) {
      cancelAnimationFrame(activeScrollRafId);
      activeScrollRafId = null;
    }
    isProgrammaticScroll = false;
  }

  function smoothScrollToSection(sectionId, onComplete) {
    const targetEl = sectionId === 'top' ? document.getElementById('top') : document.getElementById(sectionId);
    if (!targetEl) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    // Immediately reveal target section so arrival has zero opacity/transform stutter
    targetEl.querySelectorAll('.reveal-on-scroll').forEach((el) => el.classList.add('is-revealed'));
    if (targetEl.classList.contains('reveal-on-scroll')) {
      targetEl.classList.add('is-revealed');
    }

    const headerEl = document.querySelector('header');
    const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 64;
    const rawTargetY =
      sectionId === 'top'
        ? 0
        : Math.max(0, Math.round(targetEl.getBoundingClientRect().top + window.scrollY - headerHeight));

    const maxScrollY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const targetY = Math.min(rawTargetY, maxScrollY);
    const startY = window.scrollY;
    const distance = targetY - startY;

    setActiveNav(sectionId);

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || Math.abs(distance) < 4) {
      cancelSmoothScroll();
      window.scrollTo(0, targetY);
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    cancelSmoothScroll();
    isProgrammaticScroll = true;

    // Pause hero video immediately during scroll animation to prevent GPU contention
    const heroVideo = document.getElementById('hero-bg-video');
    if (heroVideo && !heroVideo.paused) {
      heroVideo.pause();
    }

    // Smooth adaptive duration (340ms ~ 520ms) with cubic ease-in-out
    const duration = Math.min(520, Math.max(340, Math.abs(distance) * 0.25));
    let startTime = null;

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function finish() {
      activeScrollRafId = null;
      isProgrammaticScroll = false;
      if (typeof onComplete === 'function') onComplete();
      if (sectionId === 'top' && heroVideo && !prefersReducedMotion) {
        const p = heroVideo.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    }

    function step(now) {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const nextY = startY + distance * easeInOutCubic(progress);

      window.scrollTo(0, nextY);

      if (progress < 1) {
        activeScrollRafId = requestAnimationFrame(step);
      } else {
        finish();
      }
    }

    activeScrollRafId = requestAnimationFrame(step);
  }

  function initScrollSpy() {
    const sections = [
      { id: 'top', el: document.getElementById('top') },
      { id: 'story', el: document.getElementById('story') },
      { id: 'menu', el: document.getElementById('menu') },
      { id: 'reviews', el: document.getElementById('reviews') },
      { id: 'location', el: document.getElementById('location') }
    ].filter((s) => s.el);

    const observer = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScroll) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveNav(visible[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6]
      }
    );

    sections.forEach((s) => observer.observe(s.el));

    // Stop programmatic animation immediately if the user manually scrolls
    window.addEventListener('wheel', cancelSmoothScroll, { passive: true });
    window.addEventListener('touchstart', cancelSmoothScroll, { passive: true });
  }

  function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal-on-scroll');
    if (!targets.length || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* =========================================================
     6. Global Event Delegation
     ========================================================= */

  function bindEvents() {
    document.addEventListener('click', (event) => {
      const target = event.target;

      // 0. Smooth in-page anchor navigation (#top, #story, #menu, #reviews, #location)
      const anchorLink = target.closest('a[href^="#"]');
      if (anchorLink) {
        const hash = anchorLink.getAttribute('href');
        if (hash && hash.length > 1) {
          const targetId = hash.slice(1);
          if (document.getElementById(targetId)) {
            event.preventDefault();
            if (targetId === 'menu' && state.activeFilter !== 'all') {
              setMenuFilter('all', { scrollToMenu: true });
            } else {
              smoothScrollToSection(targetId);
            }
            return;
          }
        }
      }

      // 1. Open menu detail
      const menuTrigger = target.closest('[data-open-menu]');
      if (menuTrigger) {
        openMenuDetail(menuTrigger.getAttribute('data-open-menu'));
        return;
      }

      // 2. Menu category filter chip
      const filterBtn = target.closest('[data-filter]');
      if (filterBtn) {
        const category = filterBtn.getAttribute('data-filter');
        const shouldScroll = filterBtn.hasAttribute('data-scroll-menu');
        setMenuFilter(category, { scrollToMenu: shouldScroll });
        return;
      }

      // 3. Option selection inside menu detail modal
      const optBtn = target.closest('[data-opt-group]');
      if (optBtn && state.currentMenuId) {
        const groupIdx = Number(optBtn.getAttribute('data-opt-group'));
        const optIdx = Number(optBtn.getAttribute('data-opt-index'));
        state.selectedOptions[groupIdx] = optIdx;
        const item = menuById[state.currentMenuId];
        if (item) {
          renderMenuDetailOptions(item);
          updateMenuDetailTotal();
        }
        return;
      }

      // 4. Quantity stepper
      const qtyBtn = target.closest('[data-qty-delta]');
      if (qtyBtn) {
        updateMenuQty(Number(qtyBtn.getAttribute('data-qty-delta')));
        return;
      }

      // 5. Copy order summary from menu detail modal
      if (target.closest('#menu-copy-summary-btn')) {
        const summary = getSelectedOrderSummary();
        if (summary) {
          const text = `[여루다 주문 메모] ${summary.item.title} (${summary.chosenLabels.join(', ')}) ${summary.qty}개 · 예상 ${formatWon(summary.totalPrice)}`;
          copyToClipboard(text, '메뉴 선택 내용이 복사되었습니다.');
        }
        return;
      }

      // 6. Open delivery app modal
      const deliveryTrigger = target.closest('[data-open-delivery]');
      if (deliveryTrigger) {
        openDeliveryModal(deliveryTrigger.getAttribute('data-open-delivery'));
        return;
      }

      // 7. Switch delivery app inside delivery modal
      const deliverySwitch = target.closest('[data-delivery-switch]');
      if (deliverySwitch) {
        openDeliveryModal(deliverySwitch.getAttribute('data-delivery-switch'));
        return;
      }

      // 8. Open map modal
      if (target.closest('[data-open-map]')) {
        openModal('map-link-modal');
        return;
      }

      // 9. Copy address
      if (target.closest('[data-copy-address]')) {
        copyToClipboard(DATA.store.address, '매장 주소가 복사되었습니다.');
        return;
      }

      // 10. Copy store name for delivery app search
      if (target.closest('[data-copy-store-name]')) {
        copyToClipboard(DATA.store.name, "매장명 '여루다'가 복사되었습니다. 배달앱에 붙여넣어 검색하세요.");
        return;
      }

      // 11. Delete user-authored review
      const deleteReviewBtn = target.closest('[data-delete-review]');
      if (deleteReviewBtn) {
        deleteUserReview(deleteReviewBtn.getAttribute('data-delete-review'));
        return;
      }

      // 12. Close modal via close button or backdrop
      const closeBtn = target.closest('[data-close-modal]');
      if (closeBtn) {
        closeModal(closeBtn.getAttribute('data-close-modal'));
        return;
      }

      if (target.classList.contains('modal-backdrop') && target.id) {
        closeModal(target.id);
      }
    });

    // Keyboard ESC closes active modal
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && state.activeModalId) {
        closeModal(state.activeModalId);
      }
    });
  }

  /* =========================================================
     6-B. Neighbor Reviews (Firebase Firestore Realtime + Fallback)
     ========================================================= */

  const REVIEWS_STORAGE_KEY = 'yeoruda_customer_reviews_v1';
  const OWNED_REVIEWS_KEY = 'yeoruda_owned_review_ids_v1';
  const LAST_REVIEW_AT_KEY = 'yeoruda_last_review_at_v1';
  const REVIEW_COOLDOWN_MS = 60 * 60 * 1000; // 1시간 (3,600,000ms)
  const MAX_REVIEW_LENGTH = 150;

  // 관리자 모드 여부 (?admin=true 로 접속 시에만 후기 삭제 버튼 노출)
  function checkAdminMode() {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('admin') === 'true';
    } catch {
      return false;
    }
  }
  const IS_ADMIN_MODE = checkAdminMode();

  // 광고성 URL 및 비속어 차단 목록
  const AD_URL_PATTERN = /(https?:\/\/|https?\b|www\.|www\b|\.[a-z]{0,2}(?:com|kr|net|org|io|me)\b|bit\.ly|open\.kakao|t\.me)/i;
  const PROFANITY_LIST = [
    '시발', '씨발', '씨팔', '시팔', '씨바', '시바', 'ㅅㅂ', 'ㅆㅂ',
    '병신', 'ㅂㅅ', 'ㅄ', '지랄', 'ㅈㄹ', '개새끼', '개새', '새끼',
    '미친놈', '미친년', '꺼져', '좆', '존나', '썅', '느금', '애미',
    '호로', '창녀', '걸레', '닥쳐', '뒤져',
    'fuck', 'shit', 'bitch', 'asshole'
  ];

  const RATING_LABELS = {
    1: '1점 · 아쉬웠어요',
    2: '2점 · 조금 아쉬웠어요',
    3: '3점 · 괜찮았어요',
    4: '4점 · 맛있게 잘 먹었어요',
    5: '5점 · 정말 맛있었어요'
  };

  let selectedReviewRating = 5;
  let firestoreDb = null;
  let isFirestoreActive = false;
  let liveReviews = [];

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatReviewDate(timestamp, fallbackMs) {
    let dateObj = null;
    if (timestamp && typeof timestamp.toDate === 'function') {
      dateObj = timestamp.toDate();
    } else if (typeof fallbackMs === 'number') {
      dateObj = new Date(fallbackMs);
    } else if (typeof timestamp === 'string' && timestamp) {
      return timestamp;
    } else {
      dateObj = new Date();
    }
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    const hh = String(dateObj.getHours()).padStart(2, '0');
    const mm = String(dateObj.getMinutes()).padStart(2, '0');
    return `${y}.${m}.${d} ${hh}:${mm}`;
  }

  function isFirebaseConfigured() {
    const cfg = window.FIREBASE_CONFIG;
    if (!cfg || typeof cfg !== 'object') return false;
    if (!cfg.apiKey || !cfg.projectId) return false;
    if (String(cfg.apiKey).includes('YOUR_') || String(cfg.projectId).includes('YOUR_')) return false;
    return typeof window.firebase !== 'undefined' && typeof window.firebase.firestore === 'function';
  }

  function initFirestoreClient() {
    if (!isFirebaseConfigured()) return null;
    try {
      const app = window.firebase.apps.length
        ? window.firebase.app()
        : window.firebase.initializeApp(window.FIREBASE_CONFIG);

      // Initialize Firebase Analytics safely when served over HTTP/HTTPS
      if (
        window.location.protocol.startsWith('http') &&
        window.FIREBASE_CONFIG.measurementId &&
        typeof window.firebase.analytics === 'function'
      ) {
        try {
          window.firebase.analytics(app);
        } catch {
          // Ignore analytics errors (e.g., ad blockers or unsupported environments)
        }
      }

      return window.firebase.firestore();
    } catch (err) {
      console.error('[YEORUDA] Firebase initialization error:', err);
      return null;
    }
  }

  function loadOwnedReviewIds() {
    try {
      const raw = window.localStorage.getItem(OWNED_REVIEWS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function rememberOwnedReviewId(docId) {
    try {
      const set = loadOwnedReviewIds();
      set.add(docId);
      window.localStorage.setItem(OWNED_REVIEWS_KEY, JSON.stringify(Array.from(set)));
    } catch {
      // Ignore storage errors
    }
  }

  function loadLocalReviews() {
    try {
      const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLocalReviews(reviews) {
    try {
      window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
      return true;
    } catch {
      return false;
    }
  }

  function getActiveReviews() {
    if (isFirestoreActive) return liveReviews;
    return loadLocalReviews();
  }

  function setReviewsLoading(isLoading) {
    const loadingEl = document.getElementById('reviews-loading-state');
    const emptyBox = document.getElementById('reviews-empty-state');
    const grid = document.getElementById('reviews-grid');
    if (loadingEl) loadingEl.classList.toggle('hidden', !isLoading);
    if (isLoading) {
      if (emptyBox) emptyBox.classList.add('hidden');
      if (grid) grid.classList.add('hidden');
    }
  }

  function getSourceBadgeStyle(source) {
    if (source === 'naver') {
      return 'bg-[#E9F8EF] text-[#027A37] border border-[#03C75A]/30';
    }
    if (source === 'kakao') {
      return 'bg-[#FFF7DC] text-[#7A5500] border border-[#E6B800]/40';
    }
    return 'bg-[#EAF2FA] text-primary-container border border-primary-container/25';
  }

  function renderStarsHtml(rating) {
    const count = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
    let html = '';
    for (let i = 1; i <= 5; i++) {
      const isFilled = i <= count;
      html += `<span class="material-symbols-outlined ${isFilled ? 'icon-filled text-secondary-accent' : 'text-wood/35'} text-[17px]">star</span>`;
    }
    return html;
  }

  function getPinnedReviewsStats() {
    const pinnedEls = document.querySelectorAll('#pinned-best-reviews [data-pinned-rating]');
    let sum = 0;
    pinnedEls.forEach((el) => {
      const rating = Number(el.getAttribute('data-pinned-rating'));
      sum += Number.isFinite(rating) ? rating : 5;
    });
    return { count: pinnedEls.length, sum };
  }

  function renderReviews() {
    const grid = document.getElementById('reviews-grid');
    const emptyBox = document.getElementById('reviews-empty-state');
    const headerWriteBtn = document.getElementById('toggle-review-form-btn');
    const statsBar = document.getElementById('reviews-stats-bar');
    const avgEl = document.getElementById('reviews-avg-score');
    const countEl = document.getElementById('reviews-total-count');
    if (!grid) return;

    const allReviews = getActiveReviews();
    const liveTotal = allReviews.length;
    const pinnedStats = getPinnedReviewsStats();
    const combinedTotal = pinnedStats.count + liveTotal;
    const hasAnyReview = combinedTotal > 0;

    if (statsBar) {
      statsBar.classList.toggle('hidden', !hasAnyReview);
    }
    if (hasAnyReview) {
      const liveSum = allReviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
      const avg = ((pinnedStats.sum + liveSum) / combinedTotal).toFixed(1);
      if (avgEl) avgEl.textContent = avg;
      if (countEl) countEl.textContent = `총 ${combinedTotal}개의 이야기`;
    }

    if (emptyBox) {
      emptyBox.classList.toggle('hidden', hasAnyReview);
    }
    grid.classList.toggle('hidden', liveTotal === 0);
    if (headerWriteBtn) {
      headerWriteBtn.classList.toggle('hidden', !hasAnyReview);
    }

    if (liveTotal === 0) {
      grid.innerHTML = '';
      return;
    }

    grid.innerHTML = allReviews
      .map((rev) => {
        const safeAuthor = escapeHtml(rev.author);
        const safeText = escapeHtml(rev.text);
        const safeMenu = rev.menu ? escapeHtml(rev.menu) : '';
        const safeDate = escapeHtml(rev.date || '');
        const safeSourceLabel = escapeHtml(rev.sourceLabel || '방문 후기');
        const badgeStyle = getSourceBadgeStyle(rev.source);

        return `
          <article class="bg-white border border-wood/30 border-t-2 border-t-primary-container/80 rounded-[2px] p-5 flex flex-col justify-between gap-3.5 shadow-[0_4px_14px_-4px_rgba(43,45,47,0.06)]">
            <div class="flex flex-col gap-3">
              <div class="flex items-center justify-between gap-2">
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-[2px] text-xs font-bold ${badgeStyle}">
                  ${safeSourceLabel}
                </span>
                <div class="inline-flex items-center gap-0.5" aria-label="별점 ${Number(rev.rating).toFixed(1)}점">
                  ${renderStarsHtml(rev.rating)}
                  <span class="ml-1 text-xs font-extrabold text-on-surface tabular-nums">${Number(rev.rating).toFixed(1)}</span>
                </div>
              </div>

              <p class="text-[15px] text-on-surface leading-[1.7]">
                “${safeText}”
              </p>
            </div>

            <div class="pt-3 border-t border-surface-container flex items-center justify-between gap-2 text-[13px]">
              <div class="flex flex-col gap-0.5 min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="font-bold text-primary truncate">${safeAuthor}</span>
                  ${safeMenu ? `<span class="text-wood/60" aria-hidden="true">·</span><span class="text-xs font-semibold text-secondary truncate">${safeMenu}</span>` : ''}
                </div>
                <span class="text-xs text-on-surface-variant tabular-nums">${safeDate}</span>
              </div>
              <button type="button" data-delete-review="${escapeHtml(rev.id)}"
                class="${IS_ADMIN_MODE ? '' : 'hidden '}px-2.5 py-1 rounded-[2px] text-xs font-semibold text-error/80 hover:text-error hover:bg-rose-50 border border-rose-200 transition-colors flex-shrink-0 cursor-pointer">
                삭제
              </button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function subscribeFirestoreReviews() {
    if (!firestoreDb) return;

    setReviewsLoading(true);
    firestoreDb
      .collection('reviews')
      .orderBy('createdAt', 'desc')
      .onSnapshot(
        (snapshot) => {
          const ownedIds = loadOwnedReviewIds();
          liveReviews = snapshot.docs.map((doc) => {
            const d = doc.data() || {};
            return {
              id: doc.id,
              source: 'direct',
              sourceLabel: '방문 후기',
              author: d.author || '용해로 이웃',
              rating: Math.max(1, Math.min(5, Number(d.rating) || 5)),
              menu: d.menu || '',
              date: formatReviewDate(d.createdAt, d.clientCreatedAt),
              text: d.text || '',
              isUser: ownedIds.has(doc.id)
            };
          });
          setReviewsLoading(false);
          renderReviews();
        },
        (error) => {
          console.error('[YEORUDA] Firestore onSnapshot error:', error);
          setReviewsLoading(false);
          isFirestoreActive = false;
          renderReviews();
          showToast('실시간 후기 서버 연결에 실패해 로컬 모드로 표시됩니다.', 'error');
        }
      );
  }

  function updateStarPickerUI(value) {
    selectedReviewRating = value;
    const picker = document.getElementById('review-star-picker');
    const ratingText = document.getElementById('review-rating-text');
    if (picker) {
      picker.querySelectorAll('[data-star-value]').forEach((btn) => {
        const starVal = Number(btn.getAttribute('data-star-value'));
        const icon = btn.querySelector('.material-symbols-outlined');
        const active = starVal <= value;
        btn.setAttribute('aria-checked', String(starVal === value));
        btn.className = `p-0.5 ${active ? 'text-secondary-accent' : 'text-wood/35'} transition-transform hover:scale-110 cursor-pointer`;
        if (icon) icon.classList.toggle('icon-filled', active);
      });
    }
    if (ratingText) {
      ratingText.textContent = RATING_LABELS[value] || `${value}점`;
    }
  }

  function getReviewCooldownRemainingMs() {
    try {
      const raw = window.localStorage.getItem(LAST_REVIEW_AT_KEY);
      if (!raw) return 0;
      const lastMs = Number(raw);
      if (!Number.isFinite(lastMs) || lastMs <= 0) return 0;
      const elapsed = Date.now() - lastMs;
      return elapsed < REVIEW_COOLDOWN_MS ? REVIEW_COOLDOWN_MS - elapsed : 0;
    } catch {
      return 0;
    }
  }

  function recordReviewCooldown(timestampMs) {
    try {
      window.localStorage.setItem(LAST_REVIEW_AT_KEY, String(timestampMs));
    } catch {
      // Ignore storage errors
    }
  }

  function checkReviewSpam(author, text) {
    const combined = `${author} ${text}`;
    const compact = combined.replace(/\s+/g, '').toLowerCase();

    if (AD_URL_PATTERN.test(combined) || /(https?|www|\.com|\.kr)/i.test(compact)) {
      return {
        blocked: true,
        reason: '광고성 URL(http, www, .com, .kr 등)이 포함된 후기는 등록할 수 없습니다.'
      };
    }

    const lowered = combined.toLowerCase();
    for (const word of PROFANITY_LIST) {
      if (lowered.includes(word) || compact.includes(word)) {
        return {
          blocked: true,
          reason: '부적절한 비속어나 욕설이 포함되어 있어 등록이 차단되었습니다.'
        };
      }
    }

    return { blocked: false, reason: '' };
  }

  function showReviewFormAlert(message, tone = 'error') {
    const box = document.getElementById('review-form-alert');
    const textEl = document.getElementById('review-form-alert-text');
    const iconEl = document.getElementById('review-form-alert-icon');
    if (!box || !textEl) return;

    if (!message) {
      box.classList.add('hidden');
      textEl.textContent = '';
      return;
    }

    const toneClass =
      tone === 'cooldown'
        ? 'bg-amber-50 border-amber-300 text-amber-900'
        : 'bg-rose-50 border-rose-300 text-rose-900';

    box.className = `mb-4 px-4 py-3 rounded-[2px] border text-sm font-semibold leading-relaxed flex items-start gap-2 ${toneClass}`;
    if (iconEl) iconEl.textContent = tone === 'cooldown' ? 'schedule' : 'block';
    textEl.textContent = message;
  }

  function syncReviewCooldownUI() {
    const remainingMs = getReviewCooldownRemainingMs();
    const btn = document.getElementById('review-submit-btn');
    const label = document.getElementById('review-submit-label');

    if (remainingMs > 0) {
      const remainingMin = Math.max(1, Math.ceil(remainingMs / 60000));
      showReviewFormAlert(
        `도배 방지를 위해 후기는 1시간에 한 번만 작성할 수 있습니다. 약 ${remainingMin}분 뒤에 다시 작성해 주세요.`,
        'cooldown'
      );
      if (btn) btn.disabled = true;
      if (label) label.textContent = `${remainingMin}분 후 작성 가능`;
      return true;
    }

    showReviewFormAlert('');
    if (btn) btn.disabled = false;
    if (label) label.textContent = '후기 등록하기';
    return false;
  }

  function setReviewFormOpen(isOpen) {
    const panel = document.getElementById('review-form-panel');
    const toggleBtn = document.getElementById('toggle-review-form-btn');
    if (!panel) return;

    panel.classList.toggle('hidden', !isOpen);
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) {
      const onCooldown = syncReviewCooldownUI();
      panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      if (!onCooldown) {
        const authorInput = document.getElementById('review-author');
        if (authorInput) authorInput.focus();
      }
    }
  }

  function setSubmitButtonState(isSubmitting) {
    const btn = document.getElementById('review-submit-btn');
    const label = document.getElementById('review-submit-label');
    if (btn) btn.disabled = isSubmitting;
    if (label) label.textContent = isSubmitting ? '등록 중...' : '후기 등록하기';
  }

  async function deleteUserReview(reviewId) {
    if (!IS_ADMIN_MODE) return;
    if (!window.confirm('이 방문 후기를 삭제하시겠습니까?')) return;

    if (isFirestoreActive && firestoreDb) {
      try {
        await firestoreDb.collection('reviews').doc(reviewId).delete();
        showToast('선택하신 후기가 삭제되었습니다.', 'delete');
      } catch (err) {
        console.error('[YEORUDA] Firestore delete error:', err);
        showToast('후기 삭제 권한이 없거나 오류가 발생했습니다.', 'error');
      }
      return;
    }

    const updated = loadLocalReviews().filter((r) => r.id !== reviewId);
    saveLocalReviews(updated);
    renderReviews();
    showToast('선택하신 후기가 삭제되었습니다.', 'delete');
  }

  function initReviewsSection() {
    // Show subtle admin badge when ?admin=true is active
    const adminBadge = document.getElementById('reviews-admin-badge');
    if (adminBadge) {
      adminBadge.classList.toggle('hidden', !IS_ADMIN_MODE);
    }

    // Populate menu select options
    const menuSelect = document.getElementById('review-menu');
    if (menuSelect && Array.isArray(DATA.menus)) {
      DATA.menus.forEach((m) => {
        const opt = document.createElement('option');
        opt.value = m.title;
        opt.textContent = m.title;
        menuSelect.appendChild(opt);
      });
      const otherOpt = document.createElement('option');
      otherOpt.value = '여러 메뉴 조합';
      otherOpt.textContent = '여러 메뉴 조합';
      menuSelect.appendChild(otherOpt);
    }

    // Toggle / Close / Cancel form buttons
    const toggleBtn = document.getElementById('toggle-review-form-btn');
    const emptyWriteBtn = document.getElementById('empty-write-review-btn');
    const closeBtn = document.getElementById('close-review-form-btn');
    const cancelBtn = document.getElementById('cancel-review-form-btn');
    const panel = document.getElementById('review-form-panel');

    if (toggleBtn && panel) {
      toggleBtn.addEventListener('click', () => {
        setReviewFormOpen(panel.classList.contains('hidden'));
      });
    }
    if (emptyWriteBtn) {
      emptyWriteBtn.addEventListener('click', () => {
        setReviewFormOpen(true);
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', () => setReviewFormOpen(false));
    if (cancelBtn) cancelBtn.addEventListener('click', () => setReviewFormOpen(false));

    // Star rating picker events
    const picker = document.getElementById('review-star-picker');
    if (picker) {
      picker.addEventListener('click', (e) => {
        const starBtn = e.target.closest('[data-star-value]');
        if (starBtn) {
          updateStarPickerUI(Number(starBtn.getAttribute('data-star-value')));
        }
      });
    }

    // Character counter (max 150) & clear validation alert on edit
    const authorInputEl = document.getElementById('review-author');
    const textInput = document.getElementById('review-text');
    const charCount = document.getElementById('review-char-count');
    if (authorInputEl) {
      authorInputEl.addEventListener('input', () => {
        if (getReviewCooldownRemainingMs() === 0) showReviewFormAlert('');
      });
    }
    if (textInput && charCount) {
      textInput.addEventListener('input', () => {
        charCount.textContent = `${textInput.value.length} / ${MAX_REVIEW_LENGTH}`;
        if (getReviewCooldownRemainingMs() === 0) showReviewFormAlert('');
      });
    }

    // Review form submission (Firestore realtime or local fallback)
    const form = document.getElementById('review-submit-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // 1. 1시간 연속 도배 방지 체크
        const remainingMs = getReviewCooldownRemainingMs();
        if (remainingMs > 0) {
          const remainingMin = Math.max(1, Math.ceil(remainingMs / 60000));
          const msg = `도배 방지를 위해 후기는 1시간에 한 번만 작성할 수 있습니다. 약 ${remainingMin}분 뒤에 다시 이용해 주세요.`;
          showReviewFormAlert(msg, 'cooldown');
          showToast(msg, 'schedule');
          syncReviewCooldownUI();
          return;
        }

        const authorEl = document.getElementById('review-author');
        const menuEl = document.getElementById('review-menu');
        const textEl = document.getElementById('review-text');

        const author = (authorEl?.value || '').trim();
        const menu = (menuEl?.value || '').trim();
        const text = (textEl?.value || '').trim();

        if (!author) {
          showReviewFormAlert('작성자 닉네임을 입력해 주세요.');
          showToast('작성자 닉네임을 입력해 주세요.', 'error');
          authorEl?.focus();
          return;
        }
        if (!menu) {
          showReviewFormAlert('드신 메뉴를 선택해 주세요.');
          showToast('드신 메뉴를 선택해 주세요.', 'error');
          menuEl?.focus();
          return;
        }
        if (text.length < 5) {
          showReviewFormAlert('한 줄 후기를 5자 이상 남겨 주세요.');
          showToast('한 줄 후기를 5자 이상 남겨 주세요.', 'error');
          textEl?.focus();
          return;
        }
        if (text.length > MAX_REVIEW_LENGTH) {
          showReviewFormAlert(`후기는 최대 ${MAX_REVIEW_LENGTH}자까지 작성할 수 있습니다.`);
          showToast(`후기는 최대 ${MAX_REVIEW_LENGTH}자까지 작성할 수 있습니다.`, 'error');
          textEl?.focus();
          return;
        }

        // 2. 비속어 및 광고성 URL 필터링
        const spamCheck = checkReviewSpam(author, text);
        if (spamCheck.blocked) {
          showReviewFormAlert(spamCheck.reason, 'error');
          showToast(spamCheck.reason, 'block');
          textEl?.focus();
          return;
        }

        showReviewFormAlert('');
        const nowMs = Date.now();
        setSubmitButtonState(true);

        if (isFirestoreActive && firestoreDb) {
          try {
            const docRef = await firestoreDb.collection('reviews').add({
              author,
              rating: selectedReviewRating,
              menu,
              text,
              createdAt: window.firebase.firestore.FieldValue.serverTimestamp(),
              clientCreatedAt: nowMs
            });
            rememberOwnedReviewId(docRef.id);
            recordReviewCooldown(nowMs);
            showToast('소중한 후기가 실시간으로 등록되었습니다.', 'check_circle');
          } catch (err) {
            console.error('[YEORUDA] Firestore write error:', err);
            showReviewFormAlert('후기 저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.', 'error');
            showToast('후기 저장 중 오류가 발생했습니다. Firestore 설정을 확인해 주세요.', 'error');
            setSubmitButtonState(false);
            return;
          }
        } else {
          // Local preview fallback before firebaseConfig keys are pasted
          const newReview = {
            id: `local-${nowMs}`,
            source: 'direct',
            sourceLabel: '방문 후기',
            author,
            rating: selectedReviewRating,
            menu,
            date: formatReviewDate(null, nowMs),
            text,
            isUser: true
          };
          const existing = loadLocalReviews();
          saveLocalReviews([newReview, ...existing]);
          recordReviewCooldown(nowMs);
          renderReviews();
          showToast('후기가 등록되었습니다.', 'check_circle');
        }

        form.reset();
        updateStarPickerUI(5);
        if (charCount) charCount.textContent = `0 / ${MAX_REVIEW_LENGTH}`;
        setSubmitButtonState(false);
        setReviewFormOpen(false);
      });
    }

    updateStarPickerUI(5);

    // Connect to Firebase Firestore if firebaseConfig has been filled in
    firestoreDb = initFirestoreClient();
    if (firestoreDb) {
      isFirestoreActive = true;
      subscribeFirestoreReviews();
    } else {
      isFirestoreActive = false;
      renderReviews();
    }
  }

  /* =========================================================
     7. Bootstrap
     ========================================================= */

  function initHeroVideo() {
    const video = document.getElementById('hero-bg-video');
    const heroSection = document.getElementById('top');
    if (!video) return;

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      video.pause();
      return;
    }

    // Ensure muted autoplay kicks in reliably across mobile browsers
    video.muted = true;
    const tryPlay = () => {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    };
    tryPlay();

    // Pause hero video automatically when scrolled out of view to keep scrolling buttery smooth
    if (heroSection && 'IntersectionObserver' in window) {
      const videoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              tryPlay();
            } else {
              video.pause();
            }
          });
        },
        { threshold: 0.05 }
      );
      videoObserver.observe(heroSection);
    }
  }

  function init() {
    renderBusinessStatus();
    setMenuFilter('all', { scrollToMenu: false });
    initReviewsSection();
    bindEvents();
    initScrollSpy();
    initScrollReveal();
    initHeroVideo();

    // Refresh live business status every 60 seconds
    setInterval(renderBusinessStatus, 60000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
