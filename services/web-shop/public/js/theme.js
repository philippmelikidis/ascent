// Theme toggle — light/dark mode
(function () {
    var toggle = document.getElementById('theme-toggle');
    var mobileToggle = document.getElementById('mobile-menu-toggle');
    var mobileNav = document.getElementById('mobile-nav');
    var stored = localStorage.getItem('theme');

    if (stored) {
        document.documentElement.setAttribute('data-theme', stored);
    }

    if (toggle) {
        toggle.addEventListener('click', function () {
            var current = document.documentElement.getAttribute('data-theme');
            var next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
        });
    }

    if (mobileToggle && mobileNav) {
        mobileToggle.addEventListener('click', function () {
            mobileNav.classList.toggle('open');
        });
    }
})();
