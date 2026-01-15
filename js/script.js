// =====================
// DOM READY
// =====================
document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initProductGallery();
  initSubscriptionLogic();
  initAnimatedCounters();
  initLazyLoading();
  initAccordions();
});

/* =====================
   1. MOBILE NAV
===================== */
function initMobileNav() {
  const navActions = document.querySelector('.nav-actions');
  const navMenu = document.querySelector('.nav-menu');

  if (window.innerWidth <= 1024 && !document.querySelector('.hamburger')) {
    const hamburger = document.createElement('button');
    hamburger.className = 'hamburger';
    hamburger.innerHTML = `<span></span><span></span><span></span>`;
    navActions.prepend(hamburger);

    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
    });
  }
}

/* =====================
   2. PRODUCT GALLERY
===================== */
function initProductGallery() {
  const gallery = document.querySelector('.product-gallery');
  if (!gallery) return;

  const mainImage = gallery.querySelector('.main-image');
  const thumbnails = gallery.querySelectorAll('.thumbnails img');
  if (!mainImage || !thumbnails.length) return;

  const images = Array.from(thumbnails).map(img => img.src);
  let currentIndex = 0;

  /* Dots */
  const dotsWrapper = document.createElement('div');
  dotsWrapper.className = 'gallery-dots';

  images.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'gallery-dot';
    dot.innerHTML = '•';
    if (i === 0) dot.classList.add('active-dot');
    dot.addEventListener('click', () => changeImage(i));
    dotsWrapper.appendChild(dot);
  });

  gallery.appendChild(dotsWrapper);

  /* Arrows */
  const leftArrow = document.createElement('button');
  const rightArrow = document.createElement('button');

  leftArrow.className = 'gallery-arrow gallery-arrow-left';
  rightArrow.className = 'gallery-arrow gallery-arrow-right';
  leftArrow.innerHTML = '‹';
  rightArrow.innerHTML = '›';

  gallery.appendChild(leftArrow);
  gallery.appendChild(rightArrow);

  leftArrow.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    changeImage(currentIndex);
  });

  rightArrow.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % images.length;
    changeImage(currentIndex);
  });

  thumbnails.forEach((thumb, index) => {
    thumb.addEventListener('click', () => changeImage(index));
  });

  function changeImage(index) {
    currentIndex = index;
    mainImage.style.opacity = '0';

    setTimeout(() => {
      mainImage.src = images[index];
      mainImage.style.opacity = '1';

      thumbnails.forEach((t, i) =>
        t.classList.toggle('active-thumb', i === index)
      );

      document.querySelectorAll('.gallery-dot').forEach((dot, i) =>
        dot.classList.toggle('active-dot', i === index)
      );
    }, 150);
  }
}

/* =====================
   3. SUBSCRIPTION + CART LOGIC
   (FULLY PDF COMPLIANT)
===================== */
function initSubscriptionLogic() {
  const addToCartBtn = document.querySelector('.btn-primary.full');
  if (!addToCartBtn) return;

  const subscriptionRadios = document.querySelectorAll(
    '.subscription-option input[type="radio"]'
  );

  const singleSection = document.querySelector('.single-subscription');
  const doubleSection = document.querySelector('.double-subscription');

  const singleFragrances = singleSection.querySelectorAll('.fragrance');
  const doubleGroups = doubleSection.querySelectorAll('.fragrance-options');

  const state = {
    purchase: 'single',
    fragranceSingle: 'original',
    fragranceDouble1: 'original',
    fragranceDouble2: 'lily'
  };

  /* CART LINKS (DUMMY LINKS AS PER PDF) */
  const CART_LINKS = {
    single: {
      original: '#single-original',
      lily: '#single-lily',
      rose: '#single-rose'
    },
    double: {
      original_original: '#double-original-original',
      original_lily: '#double-original-lily',
      original_rose: '#double-original-rose',
      lily_original: '#double-lily-original',
      lily_lily: '#double-lily-lily',
      lily_rose: '#double-lily-rose',
      rose_original: '#double-rose-original',
      rose_lily: '#double-rose-lily',
      rose_rose: '#double-rose-rose'
    }
  };

  function updateCartLink() {
    let link = '#';

    if (state.purchase === 'single') {
      link = CART_LINKS.single[state.fragranceSingle];
    } else {
      const key = `${state.fragranceDouble1}_${state.fragranceDouble2}`;
      link = CART_LINKS.double[key];
    }

    addToCartBtn.href = link;
  }

  /* PURCHASE TYPE */
  subscriptionRadios.forEach(radio => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;

      state.purchase = radio.closest('.subscription-option').dataset.type;

      document.querySelectorAll('.subscription-option')
        .forEach(opt => opt.classList.remove('active'));

      radio.closest('.subscription-option').classList.add('active');

      singleSection.classList.toggle('active', state.purchase === 'single');
      doubleSection.classList.toggle('active', state.purchase === 'double');

      updateCartLink();
    });
  });

  /* SINGLE FRAGRANCE */
  singleFragrances.forEach(card => {
    card.addEventListener('click', () => {
      singleFragrances.forEach(f => f.classList.remove('active'));
      card.classList.add('active');

      state.fragranceSingle = card.dataset.fragrance;
      updateCartLink();
    });
  });

  /* DOUBLE FRAGRANCES (2 GROUPS) */
  doubleGroups.forEach((group, index) => {
    const cards = group.querySelectorAll('.fragrance');

    cards.forEach(card => {
      card.addEventListener('click', () => {
        cards.forEach(f => f.classList.remove('active'));
        card.classList.add('active');

        if (index === 0) {
          state.fragranceDouble1 = card.dataset.fragrance;
        } else {
          state.fragranceDouble2 = card.dataset.fragrance;
        }

        updateCartLink();
      });
    });
  });

  updateCartLink();
}

/* =====================
   4. STATS COUNTER
===================== */
function initAnimatedCounters() {
  const stats = document.querySelectorAll('.stat h3');
  if (!stats.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const el = entry.target;
      const target = +el.dataset.target;
      let current = 0;
      const step = target / 60;

      const interval = setInterval(() => {
        current += step;
        if (current >= target) {
          el.textContent = `${target}%`;
          clearInterval(interval);
        } else {
          el.textContent = `${Math.floor(current)}%`;
        }
      }, 16);

      observer.unobserve(el);
    });
  }, { threshold: 0.6 });

  stats.forEach(stat => observer.observe(stat));
}

/* =====================
   5. LAZY LOADING
===================== */
function initLazyLoading() {
  const imgs = document.querySelectorAll('img[data-src]');
  if (!('IntersectionObserver' in window) || !imgs.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const img = entry.target;
      img.src = img.dataset.src;
      img.onload = () => img.classList.add('loaded');
      observer.unobserve(img);
    });
  });

  imgs.forEach(img => observer.observe(img));
}

/* =====================
   6. ACCORDION
===================== */
function initAccordions() {
  document.querySelectorAll('.accordion').forEach(acc => {
    acc.addEventListener('click', () => {
      document.querySelectorAll('.accordion')
        .forEach(a => a.classList.remove('active'));

      acc.classList.add('active');
    });
  });
}
