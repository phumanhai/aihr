# AIHR Landing Page – aihr.com.vn

Landing page AIHR – Human Capital Intelligence. HTML/CSS/JS thuần, chạy trên GitHub Pages (repo `phumanhai/aihr`, nhánh `main`, tên miền trong file `CNAME`).

## Cấu trúc

```text
.
|-- index.html                     trang chính (HTML + CSS + JS nội bộ)
|-- chinh-sach-bao-mat.html        chính sách bảo mật (form dẫn link tới đây)
|-- google-apps-script-aihr-leads.gs  code Apps Script nhận lead -> Google Sheet + email báo lead
|-- blog/                          blog (SINH TỰ ĐỘNG – không sửa tay, xem mục Blog)
|-- tai-lieu/bo-tai-lieu-ai-hr.pdf  tài liệu miễn phí gửi cho người đăng ký
|-- _src/                          nguồn: bài blog, HTML của PDF (GitHub Pages không xuất bản)
|-- robots.txt, sitemap.xml        cho Google (sitemap do _src/blog/build.py sinh)
|-- favicon.ico, apple-touch-icon.png
|-- CNAME
`-- assets/
    |-- logo-aihr-transparent-clean.webp
    |-- aihr-hero-tuyen-dung-mini.webp, aihr-hero-tro-ly-tri-thuc-mini.webp
    |-- ai-tuyen-dung.webp, ai-dao-tao.webp, ai-kpi-nang-luc.webp,
    |   ai-cb-chinh-sach.webp, ai-truyen-thong-noi-bo.webp, dashboard-ai-hr.webp
    |-- expert-ngo-phu-manh.webp       ảnh chuyên gia (mục Chuyên gia)
    |-- zalo-qr-0983423822.png     (giữ PNG để mã QR luôn quét được)
    |-- og-image.jpg               ảnh hiện khi chia sẻ link Facebook/Zalo (1200x630)
    `-- icon-512.png
```

## Quy tắc ảnh

- Ảnh mới: xuất **WebP**, rộng tối đa ~800px (ảnh minh họa) – mỗi ảnh nên dưới 100 KB.
- Khi thêm `<img>`: luôn có `alt`, `width`, `height`, và `loading="lazy"` nếu ảnh nằm dưới màn hình đầu tiên.
- Đổi tên file ảnh thì phải sửa đường dẫn trong `index.html` (GitHub phân biệt chữ hoa/thường).

Chuyển PNG sang WebP bằng FFmpeg:

```bash
ffmpeg -i anh.png -vf "scale=800:-2" -c:v libwebp -quality 80 anh.webp
```

**Tông màu ảnh minh họa (03/12/2026):** 8 ảnh minh họa đã chuyển sang tông "xám xanh dịu" (bớt neon AI). Ảnh gốc màu xanh neon lưu trong `_src/anh-goc/`. Ảnh mới cùng tông thì áp bộ lọc:

```bash
ffmpeg -i _src/anh-goc/anh.webp -vf "eq=saturation=0.35:contrast=0.85:brightness=0.06,curves=all='0/0.16 0.5/0.55 1/0.97',colorbalance=rs=.05:bs=-.06" -c:v libwebp -quality 85 assets/anh.webp
```

Khi thay ảnh giữ nguyên tên file, tăng số `?v=` trong link ảnh (index.html, `_src/blog/build.py`) để trình duyệt khách tải bản mới.

## Form đăng ký -> Google Sheet

- Form kiểm tra dữ liệu ở trình duyệt: bắt buộc Họ tên, Số điện thoại, tick đồng ý; email (nếu nhập) phải đúng định dạng.
- Có ô bẫy chống spam (`website`, ẩn với người thật) và ghi nguồn truy cập `utm_source / utm_medium / utm_campaign / referrer`.
- Gửi tới URL Web App trong biến `GOOGLE_SHEET_WEB_APP_URL` (cuối `index.html`). Form chỉ báo "thành công" khi script trả về `{ ok: true }`.

**Nơi nhận lead (tài khoản phumanhai@gmail.com):**

- Google Sheet: "AIHR Leads" – https://docs.google.com/spreadsheets/d/1Rvb4qkNRw8y9HMUUd8M5Da78xV-nfC8kK-WWEelm-G8
- Apps Script: "AIHR Leads Webhook" (script.google.com, project độc lập, trỏ tới Sheet qua `SPREADSHEET_ID`)
- Sheet cũ (tài khoản khác) chỉ còn là bản lưu, không nhận lead mới từ 02/12/2026.

**Cập nhật Apps Script (giữ nguyên URL):**

1. Mở https://script.google.com bằng phumanhai@gmail.com -> project "AIHR Leads Webhook".
2. Dán toàn bộ nội dung `google-apps-script-aihr-leads.gs`, bấm Save.
3. Deploy -> **Manage deployments** -> bấm biểu tượng bút ở deployment đang dùng -> Version: **New version** -> Deploy.
   (Không chọn "New deployment", vì như vậy URL sẽ đổi và phải sửa lại `index.html`.)
4. Lần đầu sẽ được hỏi cấp quyền gửi email (MailApp) -> cho phép.

Script gửi email báo lead cho chủ web và tự gửi link bộ tài liệu PDF cho người đăng ký có điền email.

## Blog

- Mỗi bài là một file `_src/blog/posts/<slug>.html`: dòng đầu là JSON (title, description, date, image, image_alt), phần sau là thân bài HTML.
- Thêm slug vào danh sách `ORDER` trong `_src/blog/build.py`, rồi chạy `python _src/blog/build.py` để sinh `blog/` và `sitemap.xml`.
- Giao diện blog: `assets/blog.css`.

## Bộ tài liệu PDF

Sửa `_src/bo-tai-lieu-ai-hr.html`, chạy `python -m http.server 8090` rồi in ra PDF bằng Edge:
`msedge --headless=new --no-pdf-header-footer --print-to-pdf=tai-lieu/bo-tai-lieu-ai-hr.pdf http://localhost:8090/_src/bo-tai-lieu-ai-hr.html`

## Google Analytics 4

Mã đo lường G-4V54RJL8W0 (tài khoản GA "NPM Business", property "AIHR - aihr.com.vn") đặt ở biến `GA_ID` trong `assets/analytics.js` (mọi trang đều nạp file này). Sự kiện: `phone_click`, `zalo_click`, `email_click`, `generate_lead`.

## Xem thử trên máy

```bash
python -m http.server 8090
```

Mở http://localhost:8090 – kiểm tra ở bề rộng 360px (điện thoại) và 1440px (máy tính).

## Quy trình cập nhật

1. Sửa trên nhánh riêng (ví dụ `nang-cap-dot-2`), xem thử trên máy.
2. Merge vào `main` và push -> GitHub Pages tự cập nhật sau 1–2 phút.
3. Kiểm tra lại https://aihr.com.vn, gửi thử form 1 lần, xem dòng mới trong Google Sheet.
4. Có lỗi thì revert commit trên `main` để quay về bản trước.

## Liên hệ

AIHR – Human Capital Intelligence · https://aihr.com.vn · phumanhai@gmail.com · 098 342 3822
