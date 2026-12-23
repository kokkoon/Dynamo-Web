(function () {
  // -----------------------------------------------------------------------
  // 0. LOAD GOOGLE FONTS & TAILWIND CDN SAFELY
  // -----------------------------------------------------------------------
  const fontHref =
    'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap';

  if (!document.querySelector(`link[href="${fontHref}"]`)) {
    [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: fontHref },
    ].forEach(({ rel, href, crossOrigin }) => {
      const link = document.createElement('link');
      link.rel = rel;
      link.href = href;
      if (crossOrigin) link.crossOrigin = crossOrigin;
      document.head.appendChild(link);
    });
  }

  const applyTailwindConfig = () => {
    if (!window.tailwind) return;
    window.tailwind.config = {
      corePlugins: { preflight: false },
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'sans-serif'],
            display: ['Plus Jakarta Sans', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace'],
          },
          colors: {
            brand: {
              orange: '#FF6B00',
              orangeHover: '#E55A00',
              orangeLight: '#FFF3E8',
              navy: '#0F172A',
              blue: '#1E40AF',
              blueLight: '#EFF6FF',
              surface: '#FAFAFA',
            },
          },
          boxShadow: {
            soft: '0 10px 40px -10px rgba(15, 23, 42, 0.08)',
            'glow-orange': '0 10px 30px -5px rgba(255, 107, 0, 0.35)',
          },
        },
      },
    };
  };

  if (window.tailwind) {
    applyTailwindConfig();
  } else if (!document.querySelector('script[src*="cdn.tailwindcss.com"]')) {
    const twScript = document.createElement('script');
    twScript.src = 'https://cdn.tailwindcss.com';
    twScript.onload = applyTailwindConfig;
    document.head.appendChild(twScript);
  }

  // -----------------------------------------------------------------------
  // 1. URL-BASED MULTI-LANGUAGE DETECTION & ROUTER (EN / ZH / ID / DE / JA / TH)
  // -----------------------------------------------------------------------
  const supportedLangs = ['en', 'zh', 'id', 'de', 'ja', 'th'];

  function getCurrentLang() {
    const pathSegments = window.location.pathname.split('/').filter(Boolean);
    const lastSegment = pathSegments[pathSegments.length - 1]?.toLowerCase();
    return supportedLangs.includes(lastSegment) ? lastSegment : 'en';
  }

  const currentLang = getCurrentLang();
  const currencySymbol =
    currentLang === 'de' ? '€' : currentLang === 'ja' ? '¥' : currentLang === 'th' ? '฿' : '$';
  const numberLocale =
    currentLang === 'de'
      ? 'de-DE'
      : currentLang === 'ja'
        ? 'ja-JP'
        : currentLang === 'th'
          ? 'th-TH'
          : 'en-US';

  function formatMoney(amount) {
    if (currentLang === 'ja') {
      const yenAmount = amount < 100 ? Math.round(amount * 100) : Math.round(amount);
      return `¥${yenAmount.toLocaleString('ja-JP')}`;
    }
    return `${currencySymbol}${amount.toLocaleString(numberLocale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  // -----------------------------------------------------------------------
  // UNIFIED LANGUAGE DROPDOWN & MOBILE MENU CONTROLS
  // -----------------------------------------------------------------------
  const langDisplayLabels = {
    en: 'EN',
    zh: '中文',
    id: 'ID',
    de: 'DE',
    ja: '日本語',
    th: 'ไทย',
  };

  function syncActiveLangDropdown() {
    // Update the button text (e.g., 🌐 EN / 🌐 中文 / 🌐 日本語)
    const labelEl =
      document.getElementById('current-lang-label') ||
      document.getElementById('mobile-lang-label');
    if (labelEl) {
      labelEl.textContent = langDisplayLabels[currentLang] || 'EN';
    }

    // Highlight the active language row inside the dropdown menu
    supportedLangs.forEach((code) => {
      const opt = document.getElementById(`lang-opt-${code}`);
      if (!opt) return;
      if (code === currentLang) {
        opt.className =
          'w-full flex items-center justify-between px-3.5 py-2 bg-orange-50 text-brand-orange font-bold transition-colors';
      } else {
        opt.className =
          'w-full flex items-center justify-between px-3.5 py-2 hover:bg-slate-50 text-slate-700 transition-colors';
      }
    });
  }
  
  // ---------------------------------------------------------------
  // ROUTE ALL "PRODUCTS" NAV & SUBMENU LINKS TO /page/products/en FOR NOW
  // -----------------------------------------------------------------
  (function routeProductsLinksToEnglish() {
    const header = document.getElementById('dalemao-header') || document.querySelector('header');
    if (!header) return;

    // Rewrite any /page/products/<lang> link in desktop nav & mobile drawer to /page/products/en
    // while preserving section anchors (#kiosk, #pos, #kds, #peripherals)
    header.querySelectorAll('a[href*="/page/products/"]').forEach((link) => {
      const currentHref = link.getAttribute('href');
      if (!currentHref) return;
      const updatedHref = currentHref.replace(/\/page\/products\/(zh|id|de|ja)(?=[#?]|$)/i, '/page/products/en');
      if (updatedHref !== currentHref) {
        link.setAttribute('href', updatedHref);
      }
    });
  })();

  syncActiveLangDropdown();

  window.toggleLangDropdown = function () {
    const menu =
      document.getElementById('lang-dropdown-menu') ||
      document.getElementById('mobile-lang-menu');
    const navDrawer = document.getElementById('mobile-nav-drawer');
    if (navDrawer) navDrawer.classList.add('hidden');
    if (menu) menu.classList.toggle('hidden');
  };

  window.toggleMobileMenu = function () {
    const navDrawer = document.getElementById('mobile-nav-drawer');
    const langMenu =
      document.getElementById('lang-dropdown-menu') ||
      document.getElementById('mobile-lang-menu');
    if (langMenu) langMenu.classList.add('hidden');
    if (navDrawer) navDrawer.classList.toggle('hidden');
  };

  window.toggleMobileProductsSubmenu = function () {
    const submenu = document.getElementById('mobile-products-submenu');
    const chevron = document.getElementById('mobile-products-chevron');
    if (submenu) submenu.classList.toggle('hidden');
    if (chevron) chevron.classList.toggle('rotate-180');
  };

  // Close dropdowns when clicking anywhere outside or pressing Escape
  document.addEventListener('click', function (e) {
    const langBtn =
      document.getElementById('lang-dropdown-btn') ||
      document.getElementById('mobile-lang-btn');
    const langMenu =
      document.getElementById('lang-dropdown-menu') ||
      document.getElementById('mobile-lang-menu');
    if (langBtn && langMenu && !langBtn.contains(e.target) && !langMenu.contains(e.target)) {
      langMenu.classList.add('hidden');
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.getElementById('lang-dropdown-menu')?.classList.add('hidden');
      document.getElementById('mobile-lang-menu')?.classList.add('hidden');
      document.getElementById('mobile-nav-drawer')?.classList.add('hidden');
    }
  });
  
  // -----------------------------------------------------------------------
  // AUTO-NORMALIZE HEADER BREAKPOINTS & PRODUCTS LINK ACROSS ALL 6 PAGES
  // -----------------------------------------------------------------------
  (function normalizeHeaderMenu() {
    const header = document.getElementById('dalemao-header') || document.querySelector('header');
    if (!header) return;

    // 1. Switch xl:flex / xl:hidden to lg:flex / lg:hidden so nav shows at >= 1024px
    header.querySelectorAll('.xl\\:flex, .xl\\:hidden').forEach((el) => {
      if (el.classList.contains('xl:flex')) {
        el.classList.remove('xl:flex');
        el.classList.add('lg:flex');
      }
      if (el.classList.contains('xl:hidden')) {
        el.classList.remove('xl:hidden');
        el.classList.add('lg:hidden');
      }
    });

    // 2. Ensure localized "Products" link exists in desktop <nav> on all 6 pages
    const nav = header.querySelector('nav');
    const productLabels = {
      en: 'Products',
      zh: '产品中心',
      id: 'Produk',
      de: 'Produkte',
      ja: '製品一覧',
      th: 'ผลิตภัณฑ์',
    };
    if (nav && !nav.querySelector(`a[href*="/page/products/"]`)) {
      const prodLink = document.createElement('a');
      prodLink.href = `/page/products/${currentLang}`;
      prodLink.className = 'hover:text-brand-orange transition-colors font-semibold text-brand-navy';
      prodLink.textContent = productLabels[currentLang] || 'Products';
      nav.prepend(prodLink);
    }
  })();

  window.setLang = function (targetLang) {
    const path = window.location.pathname;
    const search = window.location.search;
    const hash = window.location.hash;
    const langSuffixRegex = new RegExp(`\\/(${supportedLangs.join('|')})\\/?$`, 'i');

    // Until localized /page/products/<lang> pages are created, switch back to /page/home/<targetLang>
    // whenever the user changes language from /page/products/en
    if (/\/page\/products\//i.test(path) && targetLang !== 'en') {
      window.location.href = `/page/home/${targetLang}`;
      return;
    }

    const newPath = langSuffixRegex.test(path)
      ? path.replace(langSuffixRegex, `/${targetLang}`)
      : `/page/home/${targetLang}`;

    if (newPath !== path) {
      window.location.href = `${newPath}${search}${hash}`;
    }
  };

  syncActiveLangButton();

  // -----------------------------------------------------------------------
  // 2. SMART AUTO-HIDE HEADER & MOBILE MENU CONTROLS
  // -----------------------------------------------------------------------
  let lastScrollY = window.scrollY;
  let ticking = false;

  function updateHeaderVisibility() {
    const headerEl = document.getElementById('dalemao-header');
    if (!headerEl) {
      ticking = false;
      return;
    }
    const currentScrollY = window.scrollY;
    const navDrawer = document.getElementById('mobile-nav-drawer');
    const langMenu = document.getElementById('mobile-lang-menu');

    const isMenuOpen =
      (navDrawer && !navDrawer.classList.contains('hidden')) ||
      (langMenu && !langMenu.classList.contains('hidden'));

    if (currentScrollY <= 80 || isMenuOpen) {
      headerEl.style.transform = 'translateY(0)';
    } else if (currentScrollY > lastScrollY + 8) {
      headerEl.style.transform = 'translateY(-100%)';
    } else if (currentScrollY < lastScrollY - 5) {
      headerEl.style.transform = 'translateY(0)';
    }

    lastScrollY = currentScrollY;
    ticking = false;
  }

  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        window.requestAnimationFrame(updateHeaderVisibility);
        ticking = true;
      }
    },
    { passive: true }
  );

  const mobileLangCodes = { en: 'EN', zh: '中文', id: 'ID', de: 'DE', ja: '日本語', th: 'ไทย' };
  const mobileLangLabel = document.getElementById('mobile-lang-label');
  if (mobileLangLabel) {
    mobileLangLabel.textContent = mobileLangCodes[currentLang] || 'EN';
  }

  window.toggleLangDropdown = function () {
    const menu = document.getElementById('mobile-lang-menu');
    const navDrawer = document.getElementById('mobile-nav-drawer');
    if (navDrawer) navDrawer.classList.add('hidden');
    if (menu) menu.classList.toggle('hidden');
  };

  window.toggleMobileMenu = function () {
    const navDrawer = document.getElementById('mobile-nav-drawer');
    const langMenu = document.getElementById('mobile-lang-menu');
    if (langMenu) langMenu.classList.add('hidden');
    if (navDrawer) navDrawer.classList.toggle('hidden');
  };

  window.toggleMobileProductsSubmenu = function () {
    const submenu = document.getElementById('mobile-products-submenu');
    const chevron = document.getElementById('mobile-products-chevron');
    if (submenu) submenu.classList.toggle('hidden');
    if (chevron) chevron.classList.toggle('rotate-180');
  };

  document.addEventListener('click', function (e) {
    const langBtn = document.getElementById('mobile-lang-btn');
    const langMenu = document.getElementById('mobile-lang-menu');
    if (langBtn && langMenu && !langBtn.contains(e.target) && !langMenu.contains(e.target)) {
      langMenu.classList.add('hidden');
    }
  });

  // -----------------------------------------------------------------------
  // 3. LOCALIZED STRINGS FOR DYNAMIC WIDGETS
  // -----------------------------------------------------------------------
  const uiStrings = {
    en: {
      kioskSource: 'Kiosk k01 • Kitchen',
      paidPrefix: 'Paid',
      newBadge: 'New',
      inPrepBtn: '▶ IN PREP',
      readyBtn: '✓ READY',
      zeroLockIn: 'Zero subscription lock-in • Runs on any Android screen',
      launchScreen: 'Launch on your screen →',
      screenSingular: 'Screen',
      screenPlural: 'Screens',
      pushedBtn: '✓ Pushed to 4 Outlets!',
      pushDefaultBtn: '🚀 1-Click Menu Push',
      downloadingBtn: '✓ Downloading...',
      copiedBtn: 'Copied!',
      copyDefaultBtn: 'Copy Command',
      aiHalalQ: '"Is the soup broth Halal-friendly and nut-free?"',
      aiHalalA:
        'Yes! Our <strong>Seaweed & Chicken Clear Broths</strong> are 100% Halal-certified and nut-free. I have filtered out items with peanut sauce for your session.',
      aiOwnerQ: 'Owner Mode: "Which menu items have slow turnover this week?"',
      aiOwnerA:
        '<strong>AI Insight:</strong> Matcha Cheesecake dropped 24% after 3 PM. Suggested action: Auto-bundle it with Iced Kopi Latte ($5.90 combo) on Kiosk & Signage screens?',
    },
    zh: {
      kioskSource: '自助机 k01 • 后厨',
      paidPrefix: '已付',
      newBadge: '新订单',
      inPrepBtn: '▶ 制作中',
      readyBtn: '✓ 出餐完成',
      zeroLockIn: '零软件订阅绑定 • 适配任意安卓屏幕',
      launchScreen: '立即部署到您的屏幕 →',
      screenSingular: '块屏幕',
      screenPlural: '块屏幕',
      pushedBtn: '✓ 已同步至 4 家门店！',
      pushDefaultBtn: '🚀 一键推送菜单',
      downloadingBtn: '✓ 正在下载...',
      copiedBtn: '已复制！',
      copyDefaultBtn: '复制命令',
      aiHalalQ: '“请问汤底是清真（Halal）且不含坚果的吗？”',
      aiHalalA:
        '是的！我们的<strong>海带汤与清鸡汤底</strong>均为 100% 清真认证且不含坚果。已为您自动过滤含花生酱的菜品。',
      aiOwnerQ: '店长模式：“本周哪些菜品下午时段销量较低？”',
      aiOwnerA:
        '<strong>AI 经营洞察：</strong>抹茶芝士蛋糕下午 3 点后销量下降 24%。建议：在自助点餐机与数字招牌上自动组合为“冰拿铁下午茶套餐 ($5.90)”？',
    },
    id: {
      kioskSource: 'Kiosk k01 • Dapur',
      paidPrefix: 'Lunas',
      newBadge: 'Baru',
      inPrepBtn: '▶ DIMASAK',
      readyBtn: '✓ SIAP',
      zeroLockIn: 'Tanpa ikatan langganan bulanan • Jalan di layar Android apa saja',
      launchScreen: 'Pasang di layar Anda →',
      screenSingular: 'Layar',
      screenPlural: 'Layar',
      pushedBtn: '✓ Terkirim ke 4 Cabang!',
      pushDefaultBtn: '🚀 Kirim Menu 1-Klik',
      downloadingBtn: '✓ Mengunduh...',
      copiedBtn: 'Tersalin!',
      copyDefaultBtn: 'Salin Perintah',
      aiHalalQ: '"Apakah kuah supnya Halal dan bebas kacang?"',
      aiHalalA:
        'Ya! <strong>Kuah Rumput Laut & Kaldu Ayam Bening</strong> kami 100% bersertifikat Halal dan bebas kacang. Menu dengan saus kacang sudah kami saring untuk Anda.',
      aiOwnerQ: 'Mode Pemilik: "Menu apa yang penjualannya lambat minggu ini?"',
      aiOwnerA:
        '<strong>Wawasan AI:</strong> Matcha Cheesecake turun 24% setelah jam 3 sore. Saran: Buat paket bundling otomatis dengan Iced Kopi Latte ($5.90) di Kiosk & Signage?',
    },
    de: {
      kioskSource: 'Kiosk k01 • Küche',
      paidPrefix: 'Bezahlt',
      newBadge: 'Neu',
      inPrepBtn: '▶ IN ARBEIT',
      readyBtn: '✓ FERTIG',
      zeroLockIn: 'Keine Abo-Bindung • Läuft auf jedem Android-Screen',
      launchScreen: 'Auf Ihrem Bildschirm starten →',
      screenSingular: 'Bildschirm',
      screenPlural: 'Bildschirme',
      pushedBtn: '✓ An 4 Filialen gesendet!',
      pushDefaultBtn: '🚀 1-Klick Menü-Sync',
      downloadingBtn: '✓ Wird geladen...',
      copiedBtn: 'Kopiert!',
      copyDefaultBtn: 'Befehl kopieren',
      aiHalalQ: '„Ist die Suppenbrühe Halal und frei von Nüssen?“',
      aiHalalA:
        'Ja! Unsere <strong>Algen- &amp; klare Hühnerbrühe</strong> sind 100 % Halal-zertifiziert und nussfrei. Gerichte mit Erdnusssauce wurden für Ihre Sitzung ausgeblendet.',
      aiOwnerQ: 'Inhaber-Modus: „Welche Gerichte liefen diese Woche langsamer?“',
      aiOwnerA:
        '<strong>KI-Analyse:</strong> Matcha Cheesecake ging nach 15:00 Uhr um 24 % zurück. Empfehlung: Automatisch als Nachmittags-Kombi mit Iced Kopi Latte (5,90 €) auf Kiosk &amp; Signage anbieten?',
    },
    ja: {
      kioskSource: 'キオスク k01 • キッチン',
      paidPrefix: '決済済',
      newBadge: '新規',
      inPrepBtn: '▶ 調理中',
      readyBtn: '✓ 調理完了',
      zeroLockIn: '月額サブスク縛りなし • あらゆるAndroid端末で稼働',
      launchScreen: 'お手持ちの画面で今すぐ起動 →',
      screenSingular: '画面',
      screenPlural: '画面',
      pushedBtn: '✓ 4店舗へ一斉配信完了！',
      pushDefaultBtn: '🚀 全店舗へメニュー配信',
      downloadingBtn: '✓ ダウンロード中...',
      copiedBtn: 'コピー完了！',
      copyDefaultBtn: 'コマンドをコピー',
      aiHalalQ: '「スープはハラール対応・ナッツ不使用ですか？」',
      aiHalalA:
        'はい！当店の<strong>昆布だし＆鶏清湯スープ</strong>は100%ハラール認証済み・ナッツ不使用です。ピーナッツソース使用メニューは自動的に非表示にしました。',
      aiOwnerQ: 'オーナーモード：「今週動きが鈍い商品は？」',
      aiOwnerA:
        '<strong>AI分析インサイト：</strong>抹茶チーズケーキが15時以降24%減少しています。キオスクとサイネージで「アイスラテ午後セット（¥590）」として自動提案しますか？',
    },
    th: {
      kioskSource: 'คีออสก์ k01 • ครัว',
      paidPrefix: 'ชำระแล้ว',
      newBadge: 'ใหม่',
      inPrepBtn: '▶ กำลังเตรียม',
      readyBtn: '✓ พร้อมเสิร์ฟ',
      zeroLockIn: 'ไม่มีข้อผูกมัดค่าสมัครสมาชิก • ใช้งานได้บนหน้าจอ Android ทุกเครื่อง',
      launchScreen: 'เริ่มใช้งานบนหน้าจอของคุณ →',
      screenSingular: 'หน้าจอ',
      screenPlural: 'หน้าจอ',
      pushedBtn: '✓ ส่งไปยัง 4 สาขาแล้ว!',
      pushDefaultBtn: '🚀 ส่งเมนูด้วยคลิกเดียว',
      downloadingBtn: '✓ กำลังดาวน์โหลด...',
      copiedBtn: 'คัดลอกแล้ว!',
      copyDefaultBtn: 'คัดลอกคำสั่ง',
      aiHalalQ: '"น้ำซุปฮาลาลและปราศจากถั่วไหม?"',
      aiHalalA:
        'ใช่! <strong>น้ำซุปสาหร่ายและน้ำซุปไก่ใส</strong>ของเราได้รับการรับรองฮาลาล 100% และปราศจากถั่ว เรากรองเมนูที่มีซอสถั่วลิสงออกให้แล้ว',
      aiOwnerQ: 'โหมดเจ้าของร้าน: "เมนูไหนขายช้าในสัปดาห์นี้?"',
      aiOwnerA:
        '<strong>ข้อมูลเชิงลึกจาก AI:</strong> ยอดขาย Matcha Cheesecake ลดลง 24% หลัง 15:00 น. แนะนำให้จัดเป็นชุดคู่กับ Iced Kopi Latte (฿207) บนหน้าจอคีออสก์และป้ายดิจิทัลโดยอัตโนมัติหรือไม่?',
    },
  };

  const t = uiStrings[currentLang] || uiStrings.en;

  // -----------------------------------------------------------------------
  // 4. LIVE 4-SCREEN ORDER SYNC SANDBOX
  // -----------------------------------------------------------------------
  let cart = [];
  let orderCounter = 227;
  let activeOrdersCount = 2;
  let shiftRevenue = 1428.5;

  function updateCartUI() {
    const countEl = document.getElementById('cart-count');
    const totalEl = document.getElementById('cart-total');
    const sendBtn = document.getElementById('send-order-btn');
    if (!countEl || !totalEl || !sendBtn) return;

    const total = cart.reduce((sum, item) => sum + item.price, 0);
    countEl.textContent = cart.length;
    totalEl.textContent = formatMoney(total);
    sendBtn.disabled = cart.length === 0;
  }

  window.addOrderItem = function (name, price) {
    cart.push({ name, price });
    updateCartUI();
  };

  window.submitKioskOrder = function () {
    if (cart.length === 0) return;

    const orderNum = orderCounter++;
    const fullOrderId = `OR2600-${orderNum}`;
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    const itemsSummary = [...cart];

    const normalizedRevenueAdd = currentLang === 'ja' && total > 100 ? total / 100 : total;
    shiftRevenue += normalizedRevenueAdd;
    activeOrdersCount += 1;

    const revEl = document.getElementById('pos-revenue');
    if (revEl) revEl.textContent = formatMoney(shiftRevenue);

    const badgeEl = document.getElementById('pos-order-badge');
    if (badgeEl) badgeEl.textContent = activeOrdersCount;

    const posFeed = document.getElementById('pos-feed');
    if (posFeed) {
      const posRow = document.createElement('div');
      posRow.className =
        'flex items-center justify-between text-[11px] p-2 rounded-lg bg-orange-50 border border-brand-orange/30';
      posRow.innerHTML = `
        <div>
          <span class="font-mono font-bold text-brand-navy">${fullOrderId}</span>
          <span class="text-slate-500 block text-[10px]">${t.kioskSource}</span>
        </div>
        <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-mono text-[10px] font-bold">${t.paidPrefix} ${formatMoney(total)}</span>
      `;
      posFeed.prepend(posRow);
    }

    const kdsContainer = document.getElementById('kds-tickets');
    if (kdsContainer) {
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const ticketDiv = document.createElement('div');
      ticketDiv.id = `ticket-${orderNum}`;
      ticketDiv.className =
        'rounded-xl bg-[#FEF9C3] text-slate-900 p-2.5 shadow-md border-2 border-brand-orange';
      ticketDiv.innerHTML = `
        <div class="flex items-center justify-between pb-1.5 border-b border-amber-300/70">
          <span class="font-mono font-extrabold text-[11px] text-slate-900">${fullOrderId}</span>
          <span class="px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-bold text-[10px]">${t.newBadge}</span>
        </div>
        <ul class="mt-1.5 text-xs font-bold text-slate-900 space-y-0.5">
          ${itemsSummary.map((i) => `<li>• ${i.name}</li>`).join('')}
        </ul>
        <div class="mt-2 pt-1.5 border-t border-amber-300/60 flex items-center justify-between gap-1.5">
          <span class="font-mono text-[10px] text-slate-600">${nowStr}</span>
          <div class="flex items-center gap-1">
            <span class="px-1.5 py-1 rounded bg-amber-500 text-white font-bold text-[9px]">${t.inPrepBtn}</span>
            <button onclick="bumpTicket('${orderNum}')" class="px-2 py-1 rounded bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[9px] transition-colors">
              ${t.readyBtn}
            </button>
          </div>
        </div>
      `;
      kdsContainer.prepend(ticketDiv);
    }

    const prepCol = document.getElementById('queue-preparing');
    if (prepCol) {
      const prepBadge = document.createElement('div');
      prepBadge.id = `prep-${orderNum}`;
      prepBadge.textContent = `#${orderNum}`;
      prepCol.prepend(prepBadge);
    }

    cart = [];
    updateCartUI();
  };

  window.bumpTicket = function (orderNum) {
    document.getElementById(`ticket-${orderNum}`)?.remove();
    document.getElementById(`prep-${orderNum}`)?.remove();

    const readyCol = document.getElementById('queue-ready');
    if (readyCol && !document.getElementById(`ready-${orderNum}`)) {
      const readyBadge = document.createElement('div');
      readyBadge.id = `ready-${orderNum}`;
      readyBadge.textContent = `#${orderNum}`;
      readyCol.prepend(readyBadge);
    }
  };

  window.quickDemoOrder = function () {
    if (currentLang === 'ja') {
      window.addOrderItem('Pancetta Grilled', 1890);
      window.addOrderItem('Ayataka Green Tea', 350);
    } else if (currentLang === 'th') {
      window.addOrderItem('Pancetta Grilled', 189);
      window.addOrderItem('Ayataka Green Tea', 35);
    } else {
      window.addOrderItem('Pancetta Grilled', 18.9);
      window.addOrderItem('Ayataka Green Tea', 3.5);
    }
    window.submitKioskOrder();
  };

  window.resetSandbox = function () {
    cart = [];
    updateCartUI();
    const prep = document.getElementById('queue-preparing');
    const ready = document.getElementById('queue-ready');
    const kds = document.getElementById('kds-tickets');
    if (prep) prep.innerHTML = `<div id="prep-226">#226</div>`;
    if (ready) ready.innerHTML = `<div>#225</div>`;
    if (kds) {
      kds.innerHTML = `
        <div id="ticket-226" class="rounded-xl bg-[#FEF9C3] text-slate-900 p-2.5 shadow-md border border-amber-300">
          <div class="flex items-center justify-between pb-1.5 border-b border-amber-300/70">
            <span class="font-mono font-extrabold text-[11px] text-slate-900">OR2600-226</span>
            <span class="px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-bold text-[10px]">${t.newBadge}</span>
          </div>
          <ul class="mt-1.5 text-xs font-bold text-slate-900 space-y-0.5">
            <li>• Baja Shrimp Tacos</li>
            <li>• Ayataka Green Tea</li>
          </ul>
          <div class="mt-2 pt-1.5 border-t border-amber-300/60 flex items-center justify-between gap-1.5">
            <span class="font-mono text-[10px] text-slate-600">10:09 AM</span>
            <div class="flex items-center gap-1">
              <span class="px-1.5 py-1 rounded bg-amber-500 text-white font-bold text-[9px]">${t.inPrepBtn}</span>
              <button onclick="bumpTicket('226')" class="px-2 py-1 rounded bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[9px] transition-colors">
                ${t.readyBtn}
              </button>
            </div>
          </div>
        </div>
      `;
    }
  };

  // -----------------------------------------------------------------------
  // 5. 5-IN-1 UNIFIED SUITE TAB SWITCHER
  // -----------------------------------------------------------------------
  const suiteDataByLang = {
    en: {
      kiosk: {
        badge: 'SELF-SERVICE KIOSK',
        title: 'Cut Counter Queues & Boost Basket Size by 22%',
        desc: 'Deploy on vertical 1080×1920 kiosk stands, wall-mounted screens, or countertop Android tablets. Features category sidebars, modifier builders, and a floating checkout bar.',
        bullets: [
          'Portrait (1080×1920) & Landscape responsive kiosk layouts',
          'Visual combo builders & automatic modifier upsells',
          'Direct integration with PayNow, QRIS, LINE Pay, PromptPay & EDC terminals',
          'Built-in thermal receipt & queue slip printing',
        ],
        hardwareTag: 'Fits 15"–27" Android Touchscreens & Sunmi/Westar Kiosks',
        uiMockup: `
          <div class="rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden text-slate-900 min-h-[410px] flex flex-col justify-between">
            <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-white">
              <span class="font-bold text-xs text-[#0F294A]">🍴 Tokachi Yakiniku • <span class="text-slate-400 font-normal">Pasir Ris Mall</span></span>
              <span class="px-2.5 py-1 rounded-full bg-slate-100 text-[10px] font-mono text-slate-500">🔍 Search menu...</span>
            </div>
            <div class="grid grid-cols-12 flex-1">
              <div class="col-span-3 bg-slate-50 p-2.5 space-y-1.5 border-r border-slate-100 text-[11px] font-semibold">
                <div class="px-2.5 py-2 rounded-lg bg-[#0F294A] text-white shadow-sm">Main Dish</div>
                <div class="px-2.5 py-2 rounded-lg bg-white border border-slate-200/70 text-slate-600">Beverage</div>
                <div class="px-2.5 py-2 rounded-lg bg-white border border-slate-200/70 text-slate-600">Side Dish</div>
                <div class="px-2.5 py-2 rounded-lg bg-white border border-slate-200/70 text-slate-600">Promotion</div>
                <div class="px-2.5 py-2 rounded-lg bg-white border border-slate-200/70 text-slate-600">Set Meal</div>
                <div class="px-2.5 py-2 rounded-lg bg-white border border-slate-200/70 text-slate-600">A La Carte</div>
              </div>
              <div class="col-span-9 p-3.5 space-y-3.5">
                <div>
                  <div class="text-xs font-bold text-slate-800 mb-2">Main Dish</div>
                  <div class="grid grid-cols-2 gap-2.5">
                    <div class="p-2.5 rounded-xl border border-slate-200 flex flex-col justify-between bg-white shadow-sm">
                      <div>
                        <div class="h-12 rounded-lg bg-amber-50 flex items-center justify-center text-2xl mb-1.5">🌮</div>
                        <div class="font-bold text-xs text-slate-800">Baja Shrimp Tacos</div>
                        <div class="text-[10px] text-slate-400">Crispy shrimp &amp; slaw</div>
                        <div class="font-mono text-xs font-bold text-slate-800 mt-1">$14.75</div>
                      </div>
                      <div class="mt-2 py-1.5 rounded-lg bg-[#0F294A] text-white text-center text-[10px] font-semibold">Select &gt;</div>
                    </div>
                    <div class="p-2.5 rounded-xl border border-slate-200 flex flex-col justify-between bg-white shadow-sm">
                      <div>
                        <div class="h-12 rounded-lg bg-orange-50 flex items-center justify-center text-2xl mb-1.5">🥩</div>
                        <div class="font-bold text-xs text-slate-800">Pancetta Grilled</div>
                        <div class="text-[10px] text-slate-400">Fries &amp; garden salad</div>
                        <div class="font-mono text-xs font-bold text-slate-800 mt-1">$18.90</div>
                      </div>
                      <div class="mt-2 py-1.5 rounded-lg bg-[#0F294A] text-white text-center text-[10px] font-semibold">Select &gt;</div>
                    </div>
                  </div>
                </div>
                <div>
                  <div class="text-xs font-bold text-slate-800 mb-2">Beverage</div>
                  <div class="grid grid-cols-2 gap-2.5">
                    <div class="p-2 rounded-xl border border-slate-200 flex items-center justify-between bg-white">
                      <div>
                        <div class="font-bold text-[11px]">☕ Espresso</div>
                        <div class="font-mono text-[11px] font-bold text-slate-700">$3.40</div>
                      </div>
                      <span class="px-2.5 py-1 rounded bg-[#0F294A] text-white text-[10px] font-semibold">Select &gt;</span>
                    </div>
                    <div class="p-2 rounded-xl border border-slate-200 flex items-center justify-between bg-white">
                      <div>
                        <div class="font-bold text-[11px]">🍊 Orange Juice</div>
                        <div class="font-mono text-[11px] font-bold text-slate-700">$4.20</div>
                      </div>
                      <span class="px-2.5 py-1 rounded bg-[#0F294A] text-white text-[10px] font-semibold">Select &gt;</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="px-4 py-3 bg-slate-50 border-t border-slate-100">
              <div class="rounded-full bg-[#0F294A] text-white px-4 py-2 flex items-center justify-between text-xs shadow-md">
                <div class="flex items-center gap-2">
                  <span class="w-5 h-5 rounded-full bg-white text-[#0F294A] font-mono font-extrabold text-[11px] flex items-center justify-center">1</span>
                  <span class="font-mono font-bold">Total Amount $14.75</span>
                </div>
                <span class="px-3.5 py-1 rounded-full bg-white text-[#0F294A] font-bold text-[11px]">Checkout 🛒</span>
              </div>
            </div>
          </div>
        `,
      },
      pos: {
        badge: 'COUNTER & MOBILE POS',
        title: 'Lightning-Fast Checkout for Cashiers & Table-Side Staff',
        desc: 'Built for Android tablets (1280×854) and mobile phones. Filter categories, view kitchen station tags, apply Service Charge & Tax automatically, and reconcile shifts.',
        bullets: [
          'One-tap category tabs, Quick Add, and live table status (T-01)',
          'Automatic Service Charge (10%) & GST/VAT tax calculation',
          'Offline-first local database—never stops during internet outages',
          'Instant cash drawer kick & multi-printer station routing',
        ],
        hardwareTag: 'Runs on Xiaomi Pad, Android 9+, iMin, Sunmi, or Windows Browser',
        uiMockup: `
          <div class="rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden text-slate-900 min-h-[410px] flex flex-col justify-between">
            <div class="px-4 py-3 bg-[#0F294A] text-white flex items-center justify-between text-xs">
              <div class="flex items-center gap-2">
                <span class="px-2.5 py-1 rounded bg-blue-600 font-semibold">🍴 Menu</span>
                <span class="px-2.5 py-1 rounded bg-white/10">Orders <b class="text-amber-300">2</b></span>
                <span class="px-2.5 py-1 rounded bg-emerald-500 text-slate-950 font-bold">+ Quick Add</span>
              </div>
              <span class="font-mono text-[11px]">Pasir Ris Mall • T-01</span>
            </div>
            <div class="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center gap-2 text-[10px] font-semibold">
              <span class="px-2.5 py-1 rounded-full bg-[#0F294A] text-white">All</span>
              <span class="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600">Promotion</span>
              <span class="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600">Set Meal</span>
              <span class="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-600">Beverage</span>
            </div>
            <div class="grid grid-cols-12 flex-1">
              <div class="col-span-7 p-3.5 grid grid-cols-2 gap-2.5 border-r border-slate-100">
                <div class="p-2.5 rounded-xl border border-slate-200 relative flex flex-col justify-between">
                  <span class="self-end px-1.5 py-0.5 rounded bg-slate-800 text-white text-[9px]">Kitchen</span>
                  <div>
                    <div class="text-xl my-1">🌮</div>
                    <div class="font-bold text-xs">Baja Shrimp Tacos</div>
                    <div class="font-mono text-xs text-rose-600 font-bold mt-0.5">$14.75</div>
                  </div>
                </div>
                <div class="p-2.5 rounded-xl border border-slate-200 relative flex flex-col justify-between">
                  <span class="self-end px-1.5 py-0.5 rounded bg-slate-800 text-white text-[9px]">Kitchen</span>
                  <div>
                    <div class="text-xl my-1">🥩</div>
                    <div class="font-bold text-xs">Pancetta Grilled</div>
                    <div class="font-mono text-xs text-rose-600 font-bold mt-0.5">$18.90</div>
                  </div>
                </div>
                <div class="p-2.5 rounded-xl border border-slate-200 flex flex-col justify-between">
                  <div class="text-xl my-1">☕</div>
                  <div>
                    <div class="font-bold text-xs">Espresso</div>
                    <div class="font-mono text-xs text-rose-600 font-bold mt-0.5">$3.40</div>
                  </div>
                </div>
                <div class="p-2.5 rounded-xl border border-slate-200 flex flex-col justify-between">
                  <div class="text-xl my-1">🍵</div>
                  <div>
                    <div class="font-bold text-xs">Ayataka Green Tea</div>
                    <div class="font-mono text-xs text-rose-600 font-bold mt-0.5">$3.50</div>
                  </div>
                </div>
              </div>
              <div class="col-span-5 p-3.5 bg-slate-50 flex flex-col justify-between text-xs">
                <div class="space-y-2">
                  <div class="font-bold text-slate-800 pb-1.5 border-b border-slate-200">🛒 Current Order (2)</div>
                  <div class="text-[11px] space-y-1 text-slate-700">
                    <div class="flex justify-between"><span>1x Baja Shrimp Tacos</span><span class="font-mono">$14.75</span></div>
                    <div class="flex justify-between"><span>1x Pancetta Grilled</span><span class="font-mono">$18.90</span></div>
                  </div>
                </div>
                <div class="space-y-1.5 pt-3 border-t border-slate-200 text-[11px]">
                  <div class="flex justify-between text-slate-500"><span>Subtotal</span><span class="font-mono">$33.65</span></div>
                  <div class="flex justify-between text-slate-500"><span>Service Charge (10%)</span><span class="font-mono">$3.37</span></div>
                  <div class="flex justify-between text-slate-500"><span>Tax (8%)</span><span class="font-mono">$2.96</span></div>
                  <div class="flex justify-between font-extrabold text-sm text-slate-900 pt-1.5 border-t border-slate-200">
                    <span>Grand Total</span><span class="font-mono">$39.98</span>
                  </div>
                  <div class="grid grid-cols-2 gap-1.5 pt-2">
                    <div class="py-2 rounded-lg bg-rose-100 text-rose-700 text-center font-bold">🗑 Clear</div>
                    <div class="py-2 rounded-lg bg-emerald-600 text-white text-center font-bold">✓ Checkout</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `,
      },
      qr: {
        badge: 'SCAN-TO-ORDER QR',
        title: "Zero-App Mobile Ordering Directly from the Diner's Phone",
        desc: 'Guests scan a dynamic table QR code to browse photos, customize spice/ice levels, and pay online—firing orders straight to the kitchen.',
        bullets: [
          'No app download required—opens instantly in mobile browser',
          'Anti-fraud dynamic session QR codes per table',
          'Group ordering: multiple diners at one table add items together',
          'Built-in digital membership & stamp rewards on checkout',
        ],
        hardwareTag: "Zero extra hardware needed—uses customers' smartphones",
        uiMockup: `
          <div class="rounded-2xl bg-slate-900 p-6 text-white shadow-xl min-h-[410px] flex flex-col justify-between border border-slate-800">
            <div class="flex items-center justify-between pb-4 border-b border-white/10">
              <span class="px-3 py-1 rounded-full bg-orange-500/20 text-brand-orange font-mono text-xs font-bold">MOBILE WEB MENU • TABLE #08</span>
              <span class="font-mono text-xs text-emerald-400">● Instant Browser Launch</span>
            </div>
            <div class="my-auto py-4 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div class="space-y-3">
                <h4 class="font-display font-extrabold text-2xl">Scan, Order &amp; Pay in 15 Seconds</h4>
                <p class="text-sm text-slate-300 leading-relaxed">
                  Diners scan the dynamic table QR code to view photos, select modifiers, and pay via PayNow, QRIS, LINE Pay, or Apple Pay.
                </p>
                <div class="flex flex-wrap gap-2 pt-1 text-[11px] font-mono">
                  <span class="px-2.5 py-1 rounded bg-white/10 text-sky-300">0% Commission</span>
                  <span class="px-2.5 py-1 rounded bg-white/10 text-amber-300">Auto-Loyalty Points</span>
                </div>
              </div>
              <div class="w-36 h-36 rounded-2xl bg-white p-3 text-slate-900 flex flex-col items-center justify-center shrink-0 shadow-lg">
                <div class="w-24 h-24 border-4 border-[#0F294A] rounded-xl flex flex-col items-center justify-center font-mono font-extrabold text-sm text-[#0F294A]">
                  <span>TABLE</span>
                  <span class="text-lg">#08</span>
                </div>
                <span class="text-[9px] font-mono font-bold mt-1.5 text-slate-500">SCAN TO ORDER</span>
              </div>
            </div>
            <div class="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span>Synced directly with KDS &amp; POS</span>
              <span class="font-mono text-emerald-400">No App Store Download</span>
            </div>
          </div>
        `,
      },
      kds: {
        badge: 'KITCHEN DISPLAY SYSTEM (KDS)',
        title: 'Replace Lost Paper Chits with High-Contrast Kitchen Cards',
        desc: 'High-visibility yellow order cards on a dark kitchen console make tickets effortless to read from across the pass, with 1-tap IN PREP, READY, and AUTO PRINT controls.',
        bullets: [
          'Multi-station routing (KDS Station: Kitchen, Bar, Fryer, Expediter)',
          'High-contrast yellow ticket cards with New / In Prep / Ready states',
          'Built-in AUTO PRINT toggle & instant ticket reprint button',
          'Past/Completed orders drawer with 1-tap REOPEN safety net',
        ],
        hardwareTag: 'Works on any budget Android tablet or wall-mounted monitor',
        uiMockup: `
          <div class="rounded-2xl bg-[#141517] border border-slate-700 p-4 text-white shadow-xl min-h-[410px] flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
                <span class="font-mono font-bold text-emerald-400">● STATION: KDS STATION: KITCHEN</span>
                <span class="px-2.5 py-1 rounded bg-slate-800 font-mono text-[10px]">🖨️ AUTO PRINT</span>
              </div>
              <div class="mt-3 text-[10px] font-mono uppercase tracking-wider text-slate-400">Active Preparation Queue (2)</div>
              <div class="mt-2.5 grid grid-cols-2 gap-3">
                <div class="rounded-xl bg-[#FEF9C3] text-slate-900 p-3.5 shadow-md">
                  <div class="flex justify-between font-mono font-extrabold text-xs pb-1.5 border-b border-amber-300">
                    <span>OR2600-226</span>
                    <span class="px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 text-[10px]">New</span>
                  </div>
                  <div class="mt-2.5 text-xs font-bold space-y-1">
                    <div>• Baja Shrimp Tacos</div>
                    <div>• Ayataka Green Tea</div>
                  </div>
                  <div class="mt-4 pt-2 border-t border-amber-300/70 flex gap-1.5">
                    <span class="flex-1 py-1.5 rounded bg-amber-500 text-white text-center font-bold text-[10px]">▶ IN PREP</span>
                    <span class="flex-1 py-1.5 rounded bg-emerald-500 text-white text-center font-bold text-[10px]">✓ READY</span>
                  </div>
                </div>
                <div class="rounded-xl bg-[#FEF9C3]/90 text-slate-900 p-3.5 shadow-md">
                  <div class="flex justify-between font-mono font-extrabold text-xs pb-1.5 border-b border-amber-300">
                    <span>OR2600-225</span>
                    <span class="px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-800 text-[10px]">Ready</span>
                  </div>
                  <div class="mt-2.5 text-xs font-bold space-y-1">
                    <div>• Cold Cuts (Personal)</div>
                    <div>• Espresso (Single)</div>
                  </div>
                  <div class="mt-4 pt-2 border-t border-amber-300/70 flex gap-1.5">
                    <span class="flex-1 py-1.5 rounded bg-stone-600 text-white text-center font-bold text-[10px]">✓ CLOSE</span>
                    <span class="flex-1 py-1.5 rounded bg-slate-500 text-white text-center font-bold text-[10px]">↩ REOPEN</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span>Tokachi Yakiniku • Pasir Ris Mall</span>
              <span class="font-mono text-emerald-400">Real-time WebSocket Sync</span>
            </div>
          </div>
        `,
      },
      signage: {
        badge: 'DIGITAL & INTERACTIVE SIGNAGE',
        title: 'Turn Any HDMI or Android TV into a Dynamic Menu Board',
        desc: 'Schedule breakfast, lunch, and happy-hour menus automatically. Combine 4K promotional videos with live order pickup numbers on one split screen.',
        bullets: [
          'Horizontal & vertical orientation support (32" to 65" displays)',
          'Daypart scheduling: auto-switch menus by time of day',
          'Live split-screen mode with real-time Order Queue status',
          'Remote cloud push or offline USB media playback',
        ],
        hardwareTag: 'Compatible with Android Smart TVs, TV Boxes & Digital Standees',
        uiMockup: `
          <div class="rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-6 text-white shadow-xl border border-slate-700 min-h-[410px] flex flex-col justify-between">
            <div class="flex items-center justify-between pb-3 border-b border-white/10 text-xs">
              <span class="font-mono font-semibold text-sky-400">Signage Player • 4K Landscape Mode</span>
              <span class="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px]">AUTO-SYNCED</span>
            </div>
            <div class="grid grid-cols-2 gap-4 my-auto py-4">
              <div class="p-4 rounded-2xl bg-white/10">
                <div class="text-xs font-mono text-amber-300 uppercase">Preparing</div>
                <div class="font-mono font-extrabold text-2xl mt-2 space-y-1">
                  <div>#226</div>
                  <div>#227</div>
                </div>
              </div>
              <div class="p-4 rounded-2xl bg-emerald-500/20 border border-emerald-400/30">
                <div class="text-xs font-mono text-emerald-300 uppercase">Ready for Pickup</div>
                <div class="font-mono font-extrabold text-3xl text-emerald-400 mt-2">
                  <div>#225</div>
                </div>
              </div>
            </div>
            <div class="rounded-xl bg-gradient-to-r from-brand-orange to-amber-500 p-3.5 text-white flex items-center justify-between">
              <div>
                <div class="text-[10px] font-mono uppercase opacity-90">Scheduled Daypart Promo</div>
                <div class="text-sm font-bold">Free Crispy Gyoza with Any 2 Set Meals</div>
              </div>
              <span class="text-2xl">🥟</span>
            </div>
          </div>
        `,
      },
    },
  };

  // Reuse English suite structure for non-EN fallback if any key is accessed
  const activeSuite = suiteDataByLang[currentLang] || suiteDataByLang.en;

  window.selectSuiteTab = function (key) {
    document.querySelectorAll('.suite-tab').forEach((btn) => {
      btn.className =
        'suite-tab px-4 py-2.5 rounded-xl text-sm font-semibold bg-white text-slate-600 border border-slate-200 hover:border-slate-300 transition-all';
    });
    const activeBtn = document.getElementById(`tab-${key}`);
    if (activeBtn) {
      activeBtn.className =
        'suite-tab px-4 py-2.5 rounded-xl text-sm font-semibold bg-brand-navy text-white shadow-sm transition-all';
    }

    const data = activeSuite[key] || suiteDataByLang.en[key];
    const container = document.getElementById('suite-content');
    if (!data || !container) return;

    container.innerHTML = `
      <div class="lg:col-span-6 space-y-5">
        <span class="inline-block px-3 py-1 rounded-lg bg-orange-100 text-brand-orange font-mono text-xs font-bold">${data.badge}</span>
        <h3 class="font-display font-extrabold text-2xl sm:text-3xl text-brand-navy leading-snug">${data.title}</h3>
        <p class="text-slate-600 text-sm sm:text-base leading-relaxed">${data.desc}</p>
        <ul class="space-y-2.5 pt-1">
          ${data.bullets
            .map(
              (b) => `
            <li class="flex items-start gap-2.5 text-sm text-slate-700">
              <svg class="w-5 h-5 text-brand-orange shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2.4" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
              <span>${b}</span>
            </li>`
            )
            .join('')}
        </ul>
        <div class="pt-3">
          <div class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 text-xs font-mono text-slate-700">
            <span>🔌</span> <span>${data.hardwareTag}</span>
          </div>
        </div>
      </div>

      <div class="lg:col-span-6">
        ${data.uiMockup}
        <div class="mt-3 flex items-center justify-between text-xs text-slate-500 px-1">
          <span>${t.zeroLockIn}</span>
          <button onclick="openDownloadModal('apk')" class="text-brand-orange hover:underline font-semibold">${t.launchScreen}</button>
        </div>
      </div>
    `;
  };

  // -----------------------------------------------------------------------
  // 6. AI ASSISTANT, MULTI-BRANCH & CALCULATOR CONTROLS
  // -----------------------------------------------------------------------
  window.triggerAiDemo = function (type) {
    const userEl = document.getElementById('ai-user-prompt');
    const botEl = document.getElementById('ai-bot-reply');
    if (!userEl || !botEl) return;

    if (type === 'halal') {
      userEl.textContent = t.aiHalalQ;
      botEl.innerHTML = t.aiHalalA;
    } else if (type === 'owner') {
      userEl.textContent = t.aiOwnerQ;
      botEl.innerHTML = t.aiOwnerA;
    }
  };

  window.pushMenuUpdate = function () {
    const btn = document.getElementById('push-menu-btn');
    if (!btn) return;
    btn.textContent = t.pushedBtn;
    btn.classList.remove('bg-brand-blue');
    btn.classList.add('bg-emerald-600');
    setTimeout(() => {
      btn.textContent = t.pushDefaultBtn;
      btn.classList.remove('bg-emerald-600');
      btn.classList.add('bg-brand-blue');
    }, 2200);
  };

  window.updateSavingsCalculator = function () {
    const slider = document.getElementById('terminal-slider');
    if (!slider) return;
    const screens = parseInt(slider.value, 10);
    const monthlyRate = currentLang === 'ja' ? 12000 : currentLang === 'th' ? 4200 : 120;
    const threeYearCost = screens * monthlyRate * 36;

    const labelEl = document.getElementById('terminal-count-label');
    const compEl = document.getElementById('competitor-cost');
    const saveEl = document.getElementById('total-savings');
    if (labelEl) {
      labelEl.textContent = `${screens} ${screens === 1 ? t.screenSingular : t.screenPlural}`;
    }
    if (compEl) compEl.textContent = `${currencySymbol}${threeYearCost.toLocaleString(numberLocale)}`;
    if (saveEl) saveEl.textContent = `${currencySymbol}${threeYearCost.toLocaleString(numberLocale)}`;
  };

  window.openDownloadModal = function () {
    const modal = document.getElementById('download-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  };

  window.closeDownloadModal = function () {
    const modal = document.getElementById('download-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  window.triggerSimulatedDownload = function (btn) {
    const original = btn.textContent;
    btn.textContent = t.downloadingBtn;
    btn.classList.add('bg-emerald-600');
    setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove('bg-emerald-600');
    }, 2000);
  };

  window.copyDockerCmd = function (btn) {
    navigator.clipboard?.writeText('docker run -d -p 8080:8080 dalemao/retail-core:latest');
    btn.textContent = t.copiedBtn;
    setTimeout(() => {
      btn.textContent = t.copyDefaultBtn;
    }, 1800);
  };

  window.selectSuiteTab('kiosk');
})();