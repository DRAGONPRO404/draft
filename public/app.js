class ClipApp {
  constructor() {
    this.currentSource = 'all'; // 'all' | 'rukhee' | 'heedeng'
    this.currentPage = 1;
    this.totalPages = 1;
    this.perPage = 12;
    this.currentCategoryName = '';
    this.searchQuery = '';
    this.activeTab = 'home'; // 'home' | 'favorites'
    this.favorites = this.loadFavorites();

    this.initDOMElements();
    this.bindEvents();
    this.init();
  }

  initDOMElements() {
    this.grid = document.getElementById('video-grid');
    this.categoryList = document.getElementById('category-list');
    this.searchInput = document.getElementById('search-input');
    this.clearSearchBtn = document.getElementById('clear-search-btn');
    this.heroSection = document.getElementById('hero-section');
    this.heroCard = document.getElementById('hero-card');
    this.filterStatus = document.getElementById('filter-status');
    this.filterText = document.getElementById('filter-text');
    this.resetFilterBtn = document.getElementById('reset-filter-btn');
    this.emptyState = document.getElementById('empty-state');
    this.videoCount = document.getElementById('video-count');
    this.sectionTitle = document.getElementById('section-title');
    this.sourceNameDisplay = document.getElementById('source-name-display');

    // Source Selector
    this.sourceChips = document.querySelectorAll('.source-chip');

    // Pagination
    this.pagination = document.getElementById('pagination');
    this.prevPageBtn = document.getElementById('prev-page-btn');
    this.nextPageBtn = document.getElementById('next-page-btn');
    this.pageInfo = document.getElementById('page-info');

    // Modal elements
    this.modal = document.getElementById('player-modal');
    this.modalOverlay = document.getElementById('modal-overlay');
    this.closeModalBtn = document.getElementById('close-modal-btn');
    this.iframeContainer = document.getElementById('iframe-container');
    this.playerLoader = document.getElementById('player-loader');
    this.modalTitle = document.getElementById('modal-video-title');
    this.modalSourceBadge = document.getElementById('modal-source-badge');
    this.modalDate = document.getElementById('modal-date');
    this.modalExcerpt = document.getElementById('modal-excerpt');
    this.modalViews = document.getElementById('modal-views');
    this.modalLikes = document.getElementById('modal-likes');
    this.modalDuration = document.getElementById('modal-duration');
    this.modalTags = document.getElementById('modal-tags');
    this.modalFavBtn = document.getElementById('modal-fav-btn');
    this.modalExternalLink = document.getElementById('modal-external-link');
    this.relatedGrid = document.getElementById('related-grid');

    // Badges & Toast
    this.favCountBadge = document.getElementById('fav-count-badge');
    this.toast = document.getElementById('toast');
    this.toastMessage = document.getElementById('toast-message');

    // Nav
    this.brandLogo = document.getElementById('brand-logo');
    this.navBtns = document.querySelectorAll('.nav-btn');
  }

  bindEvents() {
    // Brand click
    this.brandLogo.addEventListener('click', () => this.switchTab('home'));

    // Source Switcher
    this.sourceChips.forEach(chip => {
      chip.addEventListener('click', () => {
        const source = chip.dataset.source;
        if (source === this.currentSource) return;

        this.sourceChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        this.currentSource = source;
        this.currentCategoryName = '';
        this.currentPage = 1;
        this.searchQuery = '';
        this.searchInput.value = '';
        this.clearSearchBtn.classList.add('hidden');
        this.sourceNameDisplay.textContent = this.sourceDisplayName(source);

        this.loadCategories();
        this.loadVideos();
      });
    });

    // Search with debouncing
    let searchDebounce = null;
    this.searchInput.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      this.clearSearchBtn.classList.toggle('hidden', val.length === 0);
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(() => {
        this.searchQuery = val;
        this.currentPage = 1;
        this.loadVideos();
      }, 400);
    });

    this.clearSearchBtn.addEventListener('click', () => {
      this.searchInput.value = '';
      this.clearSearchBtn.classList.add('hidden');
      this.searchQuery = '';
      this.currentPage = 1;
      this.loadVideos();
    });

    this.resetFilterBtn.addEventListener('click', () => this.resetSearch());

    // Navigation Tabs
    this.navBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        this.switchTab(tab);
      });
    });

    // Pagination
    this.prevPageBtn.addEventListener('click', () => {
      if (this.currentPage > 1) {
        this.currentPage--;
        this.loadVideos();
        this.scrollToGrid();
      }
    });

    this.nextPageBtn.addEventListener('click', () => {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
        this.loadVideos();
        this.scrollToGrid();
      }
    });

    // Modal close
    this.closeModalBtn.addEventListener('click', () => this.closeModal());
    this.modalOverlay.addEventListener('click', () => this.closeModal());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeModal();
    });
  }

  async init() {
    this.updateFavBadge();
    await this.loadCategories();
    await this.loadVideos();
  }

  sourceDisplayName(source) {
    if (source === 'all') return 'รวม 2 เว็บ';
    if (source === 'rukhee') return 'รักหี.com';
    if (source === 'heedeng') return 'หีเด้ง.com';
    return '';
  }

  sourceLabel(source) {
    if (source === 'rukhee') return '🔥 รักหี.com';
    if (source === 'heedeng') return '⚡ หีเด้ง.com';
    return '';
  }

  switchTab(tab) {
    this.activeTab = tab;
    this.navBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    if (tab === 'favorites') {
      this.heroSection.classList.add('hidden');
      this.sectionTitle.innerHTML = `<i class="fa-solid fa-heart text-primary"></i> คลิปวิดีโอที่บันทึกไว้`;
      this.renderFavorites();
    } else {
      this.heroSection.classList.remove('hidden');
      this.sectionTitle.innerHTML = `<i class="fa-solid fa-fire text-primary"></i> คลิปวิดีโอล่าสุด (<span id="source-name-display">${this.sourceDisplayName(this.currentSource)}</span>)`;
      this.sourceNameDisplay = document.getElementById('source-name-display');
      this.loadVideos();
    }
  }

  async loadCategories() {
    // Clear dynamic categories except "ทั้งหมด"
    const chips = this.categoryList.querySelectorAll('.category-chip');
    chips.forEach((c, idx) => {
      if (idx > 0) c.remove();
    });

    // Reset "ทั้งหมด" to active
    const allChip = this.categoryList.querySelector('.category-chip[data-cat=""]');
    if (allChip) allChip.classList.add('active');

    try {
      const res = await fetch(`/api/categories?source=${this.currentSource}`);
      if (!res.ok) return;
      const categories = await res.json();

      categories.forEach(cat => {
        const chip = document.createElement('button');
        chip.className = 'category-chip';
        chip.dataset.catname = cat.name;
        chip.textContent = `${cat.name} (${cat.count})`;
        chip.addEventListener('click', () => {
          document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
          chip.classList.add('active');
          this.currentCategoryName = cat.name;
          this.currentPage = 1;
          this.activeTab = 'home';
          this.loadVideos();
        });
        this.categoryList.appendChild(chip);
      });
    } catch (e) {
      console.warn('Categories load error:', e);
    }
  }

  async loadVideos() {
    this.showSkeletons();
    this.emptyState.classList.add('hidden');

    // Update filter status bar
    let statusMsg = [];
    if (this.searchQuery) statusMsg.push(`ค้นหา: "${this.searchQuery}"`);
    if (this.currentCategoryName) statusMsg.push(`หมวดหมู่: ${this.currentCategoryName}`);

    if (statusMsg.length > 0) {
      this.filterStatus.classList.remove('hidden');
      this.filterText.textContent = `กำลังแสดงผลตาม ${statusMsg.join(' | ')}`;
    } else {
      this.filterStatus.classList.add('hidden');
    }

    try {
      const queryParams = new URLSearchParams({
        source: this.currentSource,
        page: this.currentPage,
        per_page: this.perPage,
        search: this.searchQuery,
        catname: this.currentCategoryName
      });

      const res = await fetch(`/api/posts?${queryParams}`);
      if (!res.ok) throw new Error('API Error');
      const data = await res.json();

      this.totalPages = data.totalPages;
      this.videoCount.textContent = `${data.totalPosts} คลิป`;
      this.updatePagination();

      if (data.posts.length === 0) {
        this.grid.innerHTML = '';
        this.emptyState.classList.remove('hidden');
        this.heroSection.classList.add('hidden');
        return;
      }

      // Render Hero (if page 1 and no filters)
      if (this.currentPage === 1 && !this.searchQuery && !this.currentCategoryName && data.posts.length > 0) {
        this.renderHero(data.posts[0]);
      } else {
        this.heroSection.classList.add('hidden');
      }

      this.renderVideoGrid(data.posts);
    } catch (e) {
      console.error('Error loading videos:', e);
      this.grid.innerHTML = `<div class="empty-state"><h3>เกิดข้อผิดพลาดในการโหลดวิดีโอ</h3><button class="btn-primary" onclick="app.loadVideos()">ลองใหม่อีกครั้ง</button></div>`;
    }
  }

  renderHero(post) {
    this.heroSection.classList.remove('hidden');
    const cleanTitle = this.unescapeHTML(post.title);
    const srcLabel = this.sourceLabel(post.source);
    const formattedDate = new Date(post.date).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
    this.heroCard.innerHTML = `
      <img src="${post.thumbnail}" class="hero-bg-img" alt="${cleanTitle}" onerror="this.src='https://via.placeholder.com/1280x720?text=Clip+Stream'">
      <div class="hero-overlay">
        <div class="hero-tags">
          <span class="hero-tag">${srcLabel ? srcLabel : '🔥'} ไฮไลท์แนะนำ</span>
          <span class="hero-tag ghost">${formattedDate}</span>
        </div>
        <h1 class="hero-title">${cleanTitle}</h1>
        <button class="hero-btn"><i class="fa-solid fa-circle-play"></i> รับชมเลย</button>
      </div>
    `;
    this.heroCard.onclick = () => this.openVideoModal(post);
  }

  renderVideoGrid(posts) {
    this.grid.innerHTML = '';
    posts.forEach((post, index) => {
      const isFav = this.isFavorite(post);
      const cleanTitle = this.unescapeHTML(post.title);
      const formattedDate = new Date(post.date).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
      const srcLabel = this.sourceLabel(post.source);

      const card = document.createElement('div');
      card.className = 'video-card card-enter';
      card.style.animationDelay = `${Math.min(index * 60, 600)}ms`;
      card.innerHTML = `
        <div class="thumbnail-box">
          <img src="${post.thumbnail}" class="thumbnail-img" loading="lazy" alt="${cleanTitle}" onerror="this.src='https://via.placeholder.com/640x360?text=Clip+Stream'">
          <span class="hd-badge">HD</span>
          ${srcLabel ? `<span class="source-badge">${srcLabel}</span>` : ''}
          <div class="play-overlay">
            <div class="play-icon"><i class="fa-solid fa-play"></i></div>
          </div>
          <button class="fav-btn ${isFav ? 'active' : ''}" title="บันทึกในรายการโปรด">
            <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
          </button>
        </div>
        <div class="video-info">
          <h3 class="video-card-title">${cleanTitle}</h3>
          <div class="video-meta">
            <span><i class="fa-regular fa-calendar"></i> ${formattedDate}</span>
            <span><i class="fa-solid fa-play text-primary"></i> เล่นคลิป</span>
          </div>
        </div>
      `;

      // Fav button click
      const favBtn = card.querySelector('.fav-btn');
      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleFavorite(post);
        favBtn.classList.toggle('active', this.isFavorite(post));
        favBtn.querySelector('i').className = this.isFavorite(post) ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
      });

      // Card click opens modal
      card.addEventListener('click', () => this.openVideoModal(post));

      this.grid.appendChild(card);
    });
  }

  renderFavorites() {
    this.filterStatus.classList.add('hidden');
    this.pagination.classList.add('hidden');
    this.videoCount.textContent = `${this.favorites.length} คลิป`;

    if (this.favorites.length === 0) {
      this.grid.innerHTML = '';
      this.emptyState.classList.remove('hidden');
      return;
    }

    this.emptyState.classList.add('hidden');
    this.renderVideoGrid(this.favorites);
  }

  async openVideoModal(post) {
    // Open with animation
    this.modal.classList.remove('hidden');
    requestAnimationFrame(() => this.modal.classList.add('open'));
    document.body.style.overflow = 'hidden';

    const cleanTitle = this.unescapeHTML(post.title);
    this.modalTitle.textContent = cleanTitle;
    this.modalViews.textContent = '...';
    this.modalLikes.textContent = '...';
    this.modalDuration.textContent = '...';
    this.modalDate.textContent = '...';
    this.modalTags.innerHTML = '';
    this.relatedGrid.innerHTML = '';
    this.modalExcerpt.classList.add('hidden');
    this.playerLoader.classList.remove('hidden');

    const postSource = post.source || this.currentSource;
    this.modalSourceBadge.textContent = this.sourceLabel(postSource) || '🔥 รักหี.com';

    // Clear old iframe
    const oldIframe = this.iframeContainer.querySelector('iframe');
    if (oldIframe) oldIframe.remove();

    // Update modal fav button
    const isFav = this.isFavorite(post);
    this.modalFavBtn.className = `btn-action ${isFav ? 'active' : ''}`;
    this.modalFavBtn.innerHTML = `<i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${isFav ? 'อยู่ในรายการโปรด' : 'ถูกใจ'}`;
    this.modalFavBtn.onclick = () => {
      this.toggleFavorite(post);
      const nowFav = this.isFavorite(post);
      this.modalFavBtn.className = `btn-action ${nowFav ? 'active' : ''}`;
      this.modalFavBtn.innerHTML = `<i class="${nowFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${nowFav ? 'อยู่ในรายการโปรด' : 'ถูกใจ'}`;
    };

    this.modalExternalLink.href = post.link || 'https://xn--12c1ezaww.com/?p=' + post.id;

    // Fetch detailed info & embed iframe
    try {
      const res = await fetch(`/api/post-detail?source=${postSource}&link=${encodeURIComponent(post.link || '')}&id=${post.id}`);
      if (!res.ok) throw new Error('Failed to load detail');
      const detail = await res.json();

      this.modalViews.textContent = this.formatNumber(detail.views) || '0';
      this.modalLikes.textContent = this.formatNumber(detail.likes) || '0';
      this.modalDuration.textContent = this.formatDuration(detail.duration);

      if (detail.uploadDate) {
        this.modalDate.textContent = new Date(detail.uploadDate).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
      } else if (post.date) {
        this.modalDate.textContent = new Date(post.date).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
      }

      if (detail.excerpt) {
        this.modalExcerpt.textContent = this.unescapeHTML(detail.excerpt);
        this.modalExcerpt.classList.remove('hidden');
      } else if (post.excerpt) {
        this.modalExcerpt.textContent = this.unescapeHTML(post.excerpt);
        this.modalExcerpt.classList.remove('hidden');
      }

      // Render Tags
      if (detail.tags && detail.tags.length > 0) {
        detail.tags.forEach(t => {
          const span = document.createElement('span');
          span.className = 'tag-item';
          span.textContent = `#${t.name}`;
          this.modalTags.appendChild(span);
        });
      }

      // Inject Video iframe
      if (detail.embedURL) {
        const iframe = document.createElement('iframe');
        iframe.src = detail.embedURL;
        iframe.allowFullscreen = true;
        iframe.setAttribute('loading', 'lazy');
        iframe.onload = () => this.playerLoader.classList.add('hidden');
        this.iframeContainer.appendChild(iframe);
      } else {
        this.playerLoader.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i><p>ไม่พบเครื่องเล่นวิดีโอตัวอย่าง</p>`;
      }

      // Render Related Clips (recommendations)
      if (detail.relatedPosts && detail.relatedPosts.length > 0) {
        detail.relatedPosts.forEach(rel => {
          const item = document.createElement('div');
          item.className = 'related-item';
          item.innerHTML = `
            <div class="related-thumb">
              <img src="${rel.thumbnail}" alt="${this.unescapeHTML(rel.title)}" onerror="this.src='https://via.placeholder.com/150x100?text=Clip'">
              <div class="related-play"><i class="fa-solid fa-play"></i></div>
            </div>
            <div class="related-item-title">${this.unescapeHTML(rel.title)}</div>
          `;
          item.onclick = () => {
            this.openVideoModal({ id: Date.now(), source: postSource, title: rel.title, link: rel.link, thumbnail: rel.thumbnail });
          };
          this.relatedGrid.appendChild(item);
        });
      } else {
        this.relatedGrid.innerHTML = '<p class="related-empty">ยังไม่มีคลิปแนะนำ</p>';
      }
    } catch (e) {
      console.error('Detail fetch error:', e);
      this.playerLoader.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i><p>เกิดข้อผิดพลาดในการโหลดเครื่องเล่น</p>`;
    }
  }

  closeModal() {
    if (this.modal.classList.contains('hidden')) return;
    this.modal.classList.remove('open');
    this.modal.classList.add('closing');
    document.body.style.overflow = '';
    setTimeout(() => {
      this.modal.classList.add('hidden');
      this.modal.classList.remove('closing');
      const iframe = this.iframeContainer.querySelector('iframe');
      if (iframe) iframe.remove();
    }, 280);
  }

  scrollToGrid() {
    window.scrollTo({ top: 260, behavior: 'smooth' });
  }

  showSkeletons() {
    this.grid.innerHTML = '';
    for (let i = 0; i < 8; i++) {
      const sk = document.createElement('div');
      sk.className = 'skeleton-card';
      this.grid.appendChild(sk);
    }
  }

  updatePagination() {
    if (this.activeTab === 'favorites') {
      this.pagination.classList.add('hidden');
      return;
    }
    this.pagination.classList.remove('hidden');
    this.pageInfo.textContent = `หน้า ${this.currentPage} / ${this.totalPages || 1}`;
    this.prevPageBtn.disabled = this.currentPage <= 1;
    this.nextPageBtn.disabled = this.currentPage >= this.totalPages;
  }

  resetSearch() {
    this.searchInput.value = '';
    this.searchQuery = '';
    this.currentCategoryName = '';
    this.currentPage = 1;
    this.clearSearchBtn.classList.add('hidden');
    document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
    const allChip = document.querySelector('.category-chip[data-cat=""]');
    if (allChip) allChip.classList.add('active');
    this.switchTab('home');
  }

  // LocalStorage Favorites (keyed by source + id)
  favKey(post) {
    return `${post.source || this.currentSource}-${post.id}`;
  }

  loadFavorites() {
    try {
      return JSON.parse(localStorage.getItem('rukhee_favs')) || [];
    } catch (e) {
      return [];
    }
  }

  saveFavorites() {
    localStorage.setItem('rukhee_favs', JSON.stringify(this.favorites));
    this.updateFavBadge();
  }

  isFavorite(post) {
    const k = this.favKey(post);
    return this.favorites.some(f => this.favKey(f) === k);
  }

  toggleFavorite(post) {
    post.source = post.source || this.currentSource;
    if (this.isFavorite(post)) {
      const k = this.favKey(post);
      this.favorites = this.favorites.filter(f => this.favKey(f) !== k);
      this.showToast('ลบออกจากรายการโปรดเรียบร้อย');
    } else {
      this.favorites.push({ ...post });
      this.showToast('เพิ่มเข้าในรายการโปรดเรียบร้อย ❤️');
    }
    this.saveFavorites();

    if (this.activeTab === 'favorites') {
      this.renderFavorites();
    }
  }

  updateFavBadge() {
    this.favCountBadge.textContent = this.favorites.length;
  }

  formatNumber(str) {
    const n = parseInt(String(str).replace(/[^0-9]/g, ''));
    if (isNaN(n)) return str;
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return String(n);
  }

  formatDuration(iso) {
    if (!iso) return 'เต็มเรื่อง';
    const m = String(iso).match(/PT(?:([0-9]+)H)?(?:([0-9]+)M)?(?:([0-9]+)S)?/);
    if (!m) return iso;
    const h = m[1] ? parseInt(m[1]) : 0;
    const min = m[2] ? parseInt(m[2]) : 0;
    const s = m[3] ? parseInt(m[3]) : 0;
    const parts = [];
    if (h) parts.push(`${h}ชม.`);
    if (min) parts.push(`${min}นาที`);
    if (s || parts.length === 0) parts.push(`${s}วิ`);
    return parts.join(' ');
  }

  showToast(msg) {
    this.toastMessage.textContent = msg;
    this.toast.classList.remove('hidden');
    this.toast.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toast.classList.remove('show');
      setTimeout(() => this.toast.classList.add('hidden'), 300);
    }, 2500);
  }

  unescapeHTML(str) {
    if (!str) return '';
    const p = document.createElement('p');
    p.innerHTML = str;
    return p.textContent || p.innerText || '';
  }
}

// Initialize Application
const app = new ClipApp();
