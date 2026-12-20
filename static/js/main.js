// main.js — students will add JavaScript here as features are built

document.addEventListener('DOMContentLoaded', function () {
    var trigger = document.getElementById('seeHowItWorksBtn');
    var overlay = document.getElementById('demoModalOverlay');
    var closeBtn = document.getElementById('demoModalClose');
    var iframe = document.getElementById('demoModalIframe');
    var videoUrl = 'https://www.youtube.com/embed/dQw4w9WgXcQ';

    if (!trigger || !overlay || !closeBtn || !iframe) return;

    function openModal() {
        iframe.src = videoUrl + '?autoplay=1';
        overlay.classList.add('is-open');
    }

    function closeModal() {
        overlay.classList.remove('is-open');
        iframe.src = '';
    }

    trigger.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);

    overlay.addEventListener('click', function (event) {
        if (event.target === overlay) closeModal();
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && overlay.classList.contains('is-open')) closeModal();
    });
});
