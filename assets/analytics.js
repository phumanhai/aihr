/* Google Analytics 4 cho aihr.com.vn – dùng chung cho mọi trang.
   Đổi mã đo lường ở GA_ID bên dưới (dạng G-XXXXXXXXXX). Để trống thì không đo gì.
   Sự kiện gửi lên GA4:
   - phone_click   : bấm số điện thoại / nút gọi
   - zalo_click    : bấm link Zalo
   - email_click   : bấm link email
   - generate_lead : gửi form đăng ký thành công (gọi từ index.html)
   Lượt tải PDF được GA4 tự ghi nhận (file_download) khi bật Enhanced measurement. */
(function () {
  var GA_ID = 'G-4V54RJL8W0';
  if (!GA_ID || location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
    window.aihrTrack = function () {};
    return;
  }
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA_ID);

  window.aihrTrack = function (name, params) { gtag('event', name, params || {}); };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    var where = { link_url: href, page_path: location.pathname, link_text: (a.textContent || '').trim().slice(0, 60) };
    if (href.indexOf('tel:') === 0) aihrTrack('phone_click', where);
    else if (href.indexOf('zalo.me') !== -1) aihrTrack('zalo_click', where);
    else if (href.indexOf('mailto:') === 0) aihrTrack('email_click', where);
  }, { capture: true });
})();
