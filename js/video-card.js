// CryptoBolt click-to-play video cards.
// Pages that only mention a video (articles, calculators) show a poster card instead of a <video>
// element. Google indexes a video only on its own watch page, so the real <video> exists only on
// the /...-video pages. A click here swaps the card for a player; without JavaScript, or on a
// ctrl/cmd/middle click, the link simply opens the watch page.
(function () {
    'use strict';
    if (window.__cbVideoCard) return;
    window.__cbVideoCard = true;

    function play(card, link) {
        var src = card.getAttribute('data-video-src');
        if (!src) return false;
        var video = document.createElement('video');
        video.controls = true;
        video.autoplay = true;
        video.preload = 'auto';
        video.setAttribute('playsinline', '');
        video.width = 1280;
        video.height = 720;
        var poster = card.getAttribute('data-video-poster');
        if (poster) video.poster = poster;
        video.setAttribute('aria-label', card.getAttribute('data-video-label') || 'Video');
        var source = document.createElement('source');
        source.src = src;
        source.type = 'video/mp4';
        video.appendChild(source);
        link.parentNode.replaceChild(video, link);
        video.focus();
        var started = video.play();
        if (started && typeof started.catch === 'function') started.catch(function () { /* autoplay blocked: controls stay visible */ });
        return true;
    }

    document.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var link = e.target.closest ? e.target.closest('.cb-vcard-link') : null;
        if (!link) return;
        var card = link.closest('.cb-vcard');
        if (card && play(card, link)) e.preventDefault();
    });
})();