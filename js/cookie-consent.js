// ---------------------------------------------------------------------------
// CryptoBolt: cookie consent banner + Google Consent Mode v2 wiring.
//
// GA4 (gtag.js) and AdSense both set cookies for analytics/ad personalization.
// Each HTML page that loads them sets Consent Mode's default to "denied"
// *before* those scripts run (see the inline snippet in <head>) — this file
// is what turns that into an actual accept/reject choice for the visitor,
// persists it, and re-applies it on every later page load via gtag('consent',
// 'update', ...), which every Google tag on the page reads.
//
// No dependencies, no build step — include with a plain <script defer> tag.
// ---------------------------------------------------------------------------

(function () {
  'use strict';

  var STORAGE_KEY = 'cw_cookie_consent'; // 'granted' | 'denied'

  function applyConsent(status) {
    if (typeof window.gtag !== 'function') return;
    var granted = status === 'granted';
    window.gtag('consent', 'update', {
      ad_storage: granted ? 'granted' : 'denied',
      ad_user_data: granted ? 'granted' : 'denied',
      ad_personalization: granted ? 'granted' : 'denied',
      analytics_storage: granted ? 'granted' : 'denied',
    });
  }

  function getStoredConsent() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      return v === 'granted' || v === 'denied' ? v : null;
    } catch (e) {
      return null;
    }
  }

  function storeConsent(status) {
    try {
      localStorage.setItem(STORAGE_KEY, status);
    } catch (e) {
      /* localStorage unavailable — consent still applies for this page load */
    }
  }

  function injectStyles() {
    if (document.getElementById('cw-cookie-consent-styles')) return;
    var style = document.createElement('style');
    style.id = 'cw-cookie-consent-styles';
    // Floating card (bottom-left on wide screens, inset sheet on phones) instead of a
    // full-width bar, so it covers less of the page while still being easy to answer.
    style.textContent = [
      '.cw-cc-banner{position:fixed;left:20px;bottom:20px;z-index:9999;width:min(440px,calc(100vw - 40px));',
      'box-sizing:border-box;padding:18px 18px 16px;border-radius:18px;border:1px solid transparent;',
      'background:linear-gradient(180deg,#10161e,#0a0e14) padding-box,',
      'linear-gradient(150deg,rgba(20,211,138,.5),rgba(150,172,194,.14) 45%,rgba(143,125,255,.35)) border-box;',
      'box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 30px 70px -20px rgba(0,0,0,.85);',
      'font-family:Inter,system-ui,sans-serif;opacity:0;transform:translateY(16px);',
      'transition:transform .4s cubic-bezier(0.16,1,0.3,1),opacity .3s ease;}',
      '.cw-cc-banner.cw-cc-visible{opacity:1;transform:translateY(0);}',
      '.cw-cc-inner{display:flex;flex-direction:column;gap:14px;}',
      '.cw-cc-text{margin:0;color:#c3ccd6;font-size:13px;line-height:1.55;}',
      '.cw-cc-text:before{content:"Your privacy";display:block;margin-bottom:4px;color:#f3f6f9;',
      'font:700 14.5px/1.3 "Space Grotesk",Inter,system-ui,sans-serif;letter-spacing:-.01em;}',
      '.cw-cc-text a{color:#6fe3f2;text-decoration:underline;text-underline-offset:2px;}',
      '.cw-cc-actions{display:flex;gap:8px;}',
      '.cw-cc-btn{flex:1;min-height:42px;font:600 13.5px/1 Inter,system-ui,sans-serif;padding:0 16px;border-radius:11px;',
      'cursor:pointer;border:1px solid rgba(150,172,194,.24);background:rgba(255,255,255,.04);color:#e9eef3;',
      'transition:border-color .15s,background .15s,filter .15s;white-space:nowrap;}',
      '.cw-cc-btn:hover{border-color:rgba(150,172,194,.4);background:rgba(255,255,255,.07);}',
      '.cw-cc-btn:focus-visible{outline:2px solid #45d3ea;outline-offset:2px;}',
      '.cw-cc-btn-accept{background:linear-gradient(135deg,#2ef0a8,#14d38a);border-color:transparent;color:#03130c;',
      'box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 8px 20px -10px rgba(20,211,138,.8);}',
      '.cw-cc-btn-accept:hover{background:linear-gradient(135deg,#2ef0a8,#14d38a);border-color:transparent;filter:brightness(1.06);}',
      '@media (max-width:640px){.cw-cc-banner{left:10px;right:10px;width:auto;',
      'bottom:calc(10px + env(safe-area-inset-bottom,0px));padding:14px 14px 12px;border-radius:16px;}',
      '.cw-cc-text{font-size:12.5px;}.cw-cc-text:before{font-size:14px;}}',
      '@media (prefers-reduced-motion:reduce){.cw-cc-banner{transition:none;}}',
    ].join('');
    document.head.appendChild(style);
  }

  function showBanner() {
    injectStyles();

    var banner = document.createElement('div');
    banner.className = 'cw-cc-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie consent');

    banner.innerHTML =
      '<div class="cw-cc-inner">' +
        '<p class="cw-cc-text">' +
          'CryptoBolt uses Google Analytics and Google AdSense, which set cookies to measure ' +
          'traffic and show ads. You can accept or reject these — the site itself works the ' +
          'same either way. See the <a href="privacy">Privacy Policy</a> for details.' +
        '</p>' +
        '<div class="cw-cc-actions">' +
          '<button type="button" class="cw-cc-btn cw-cc-btn-reject">Reject</button>' +
          '<button type="button" class="cw-cc-btn cw-cc-btn-accept">Accept</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(banner);

    // Keep the card above fixed bottom bars (app tab bar, ebook buy bar) on phones.
    try {
      var lift = 0;
      Array.prototype.forEach.call(document.querySelectorAll('body > nav, body > div, body > aside, main > div'), function (bar) {
        if (bar === banner) return;
        var r = bar.getBoundingClientRect();
        // a full-width bar pinned to the bottom edge, not a floating chip or overlay
        if (getComputedStyle(bar).position === 'fixed' && r.height > 0 && r.height < 120 &&
            r.width >= window.innerWidth * 0.9 && Math.abs(r.bottom - window.innerHeight) < 2) {
          lift = Math.max(lift, window.innerHeight - r.top);
        }
      });
      if (lift > 0) banner.style.bottom = 'calc(' + Math.round(lift + 10) + 'px + env(safe-area-inset-bottom, 0px))';
    } catch (e) { /* layout read failed: keep the default position */ }

    // Wait two frames (instead of forcing a synchronous reflow with offsetHeight) so the
    // off-screen start state is rendered once and the slide-up transition still runs.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        banner.classList.add('cw-cc-visible');
      });
    });

    function dismiss(status) {
      storeConsent(status);
      applyConsent(status);
      banner.classList.remove('cw-cc-visible');
      setTimeout(function () {
        if (banner.parentNode) banner.parentNode.removeChild(banner);
      }, 400);
    }

    banner.querySelector('.cw-cc-btn-accept').addEventListener('click', function () {
      dismiss('granted');
    });
    banner.querySelector('.cw-cc-btn-reject').addEventListener('click', function () {
      dismiss('denied');
    });
  }

  function init() {
    var stored = getStoredConsent();

    if (stored) {
      // Returning visitor with a saved choice — re-apply it (Consent Mode's default is
      // "denied" fresh on every page load until this runs).
      applyConsent(stored);
      return;
    }

    showBanner();
  }

  // Exposed so a "Cookie preferences" link (e.g. in the footer) can let a visitor change
  // their mind later without clearing localStorage manually.
  window.cwOpenCookiePreferences = function () {
    var existing = document.querySelector('.cw-cc-banner');
    if (existing) return;
    showBanner();
  };

  // Any element with a data-cookie-preferences attribute reopens the banner. (Inline onclick
  // handlers are blocked by the site's Content-Security-Policy, so the hook is wired here.)
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('[data-cookie-preferences]');
    if (t) { e.preventDefault(); window.cwOpenCookiePreferences(); }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();