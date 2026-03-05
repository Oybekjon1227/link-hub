document.addEventListener('DOMContentLoaded', () => {
    // Ikonkalarni (Feather Icons) initsializatsiya qilish
    feather.replace();

    // Theme toggle (Dark / Light) mantiqi rasmdagiga o'xshatish uchun
    const toggle = document.querySelector('.theme-toggle');
    const body = document.body;

    toggle.addEventListener('click', () => {
        body.classList.toggle('light-mode');
        // Ikonkani oy va quyosh o'rtasida almashtirish
        const iconName = body.classList.contains('light-mode') ? 'moon' : 'sun';
        toggle.innerHTML = `<i data-feather="${iconName}" class="nav-icon"></i>`;
        feather.replace();
    });
});
