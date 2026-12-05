// AIHR – nhận lead từ form website aihr.com.vn, ghi vào Google Sheet và gửi email báo lead mới.
// Cập nhật: 02/12/2026. Chủ sở hữu: phumanhai@gmail.com – project Apps Script "AIHR Leads Webhook".
// Sửa code: Deploy -> Manage deployments -> sửa deployment hiện tại -> Version: New version -> Deploy
// (làm như vậy để GIỮ NGUYÊN URL Web App đang dùng trong index.html).

// Google Sheet "AIHR Leads" (phumanhai@gmail.com). Để trống nếu script gắn trực tiếp vào Sheet.
var SPREADSHEET_ID = '1Rvb4qkNRw8y9HMUUd8M5Da78xV-nfC8kK-WWEelm-G8';
var SHEET_NAME = 'Leads';
var NOTIFY_EMAIL = 'phumanhai@gmail.com';
// Link bộ tài liệu gửi tự động cho người đăng ký có điền email
var GUIDE_URL = 'https://aihr.com.vn/tai-lieu/bo-tai-lieu-ai-hr.pdf';
var ZALO_URL = 'https://zalo.me/0983423822';

var HEADERS = [
  'Thoi gian', 'Ho va ten', 'Chuc danh', 'Cong ty', 'Quy mo nhan su',
  'So dien thoai', 'Email', 'Nhu cau quan tam', 'Biet den AIHR tu dau',
  'Dong y xu ly du lieu', 'utm_source', 'utm_medium', 'utm_campaign', 'Referrer', 'Trang gui'
];

function clean_(v, max) {
  v = (v === undefined || v === null) ? '' : String(v).trim();
  // Chặn công thức bảng tính (=, +, -, @) bị chèn qua form
  if (/^[=+\-@]/.test(v)) v = "'" + v;
  return v.slice(0, max || 200);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    // Ô bẫy chống spam: người thật không thấy ô này nên luôn để trống
    if (data.website) return json_({ ok: true });

    var name = clean_(data.name, 80);
    var phone = clean_(data.phone, 20);
    if (name.length < 2 || phone.replace(/\D/g, '').length < 9) {
      return json_({ ok: false, error: 'missing_required' });
    }

    var ss = SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
    } else if (sheet.getLastColumn() < HEADERS.length) {
      // Bổ sung tiêu đề cho các cột mới, giữ nguyên dữ liệu cũ
      sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    }

    var row = [
      new Date(), name, clean_(data.role, 80), clean_(data.company, 120), clean_(data.size, 40),
      "'" + phone.replace(/^'/, ''), // dấu ' giữ số 0 đầu số điện thoại
      clean_(data.email, 120), clean_(data.interest, 60), clean_(data.source, 60),
      data.consent === 'yes' ? 'Co' : '', clean_(data.utm_source, 100), clean_(data.utm_medium, 100),
      clean_(data.utm_campaign, 100), clean_(data.referrer, 200), clean_(data.pageUrl, 200)
    ];
    sheet.appendRow(row);

    try {
      MailApp.sendEmail({
        to: NOTIFY_EMAIL,
        subject: '[AIHR] Lead mới: ' + name + ' – ' + (row[3] || 'chưa ghi công ty'),
        body: 'Có đăng ký mới từ aihr.com.vn\n\n' +
          'Họ tên: ' + name + '\nChức danh: ' + row[2] + '\nCông ty: ' + row[3] + '\nQuy mô: ' + row[4] +
          '\nĐiện thoại/Zalo: ' + phone + '\nEmail: ' + row[6] + '\nNhu cầu: ' + row[7] +
          '\nBiết đến từ: ' + row[8] + '\nUTM: ' + [row[10], row[11], row[12]].join(' / ') +
          '\n\nMở Google Sheet: ' + ss.getUrl()
      });
    } catch (mailErr) {
      // Không để lỗi email làm mất lead: lead đã được ghi vào Sheet ở trên
    }

    // Gửi bộ tài liệu cho người đăng ký (nếu email hợp lệ)
    var email = row[6];
    var guideSent = false;
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      try {
        sendGuide_(email, name);
        guideSent = true;
      } catch (guideErr) {
        // Hết hạn mức gửi mail hoặc lỗi khác: lead vẫn đã được lưu
      }
    }

    return json_({ ok: true, guide: guideSent });
  } catch (err) {
    return json_({ ok: false, error: 'server_error' });
  }
}

function esc_(v) {
  return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function sendGuide_(email, name) {
  var hi = 'Chào anh/chị ' + name + ',';
  MailApp.sendEmail({
    to: email,
    replyTo: NOTIFY_EMAIL,
    name: 'AIHR – Human Capital Intelligence',
    subject: 'Tài liệu Bản đồ AI Agent cho Phòng Nhân sự anh/chị đã đăng ký',
    body: hi + '\n\n' +
      'Cảm ơn anh/chị đã đăng ký nhận tài liệu tại aihr.com.vn.\n\n' +
      'Tải tài liệu Bản đồ AI Agent cho Phòng Nhân sự (PDF): ' + GUIDE_URL + '\n\n' +
      'Tài liệu gồm: mô hình Phòng Nhân sự AI Agent, 6 Agent chuyên môn, mẫu thiết kế Agent kèm ví dụ, lộ trình 6 tuần, ' +
      'quy tắc quản trị dữ liệu, checklist sẵn sàng; phụ lục 50 prompt và 4 mẫu chi tiết.\n\n' +
      'Cần trao đổi thêm, anh/chị trả lời email này hoặc nhắn Zalo 098 342 3822: ' + ZALO_URL + '\n\n' +
      'Ngô Phú Mạnh\nAIHR – Human Capital Intelligence\nhttps://aihr.com.vn',
    htmlBody:
      '<div style="font-family:Segoe UI,Arial,sans-serif;font-size:15px;line-height:1.6;color:#102033;max-width:560px">' +
      '<p>' + esc_(hi) + '</p>' +
      '<p>Cảm ơn anh/chị đã đăng ký nhận tài liệu tại aihr.com.vn. Tài liệu <b>Bản đồ AI Agent cho Phòng Nhân sự</b> (PDF) gồm:</p>' +
      '<ul><li>Mô hình Phòng Nhân sự AI Agent và 6 Agent chuyên môn</li><li>Mẫu thiết kế Agent kèm ví dụ hoàn chỉnh</li>' +
      '<li>Lộ trình 6 tuần xây Phòng Nhân sự AI Agent, quy tắc quản trị dữ liệu, checklist sẵn sàng</li><li>Phụ lục: 50 prompt và 4 mẫu chi tiết</li></ul>' +
      '<p style="margin:24px 0"><a href="' + GUIDE_URL + '" style="background:#0b6fd6;color:#fff;text-decoration:none;' +
      'padding:12px 22px;border-radius:999px;font-weight:600">Tải tài liệu (PDF)</a></p>' +
      '<p>Cần trao đổi thêm, anh/chị trả lời email này hoặc nhắn <a href="' + ZALO_URL + '">Zalo 098 342 3822</a>.</p>' +
      '<p>Ngô Phú Mạnh<br>AIHR – Human Capital Intelligence<br><a href="https://aihr.com.vn">aihr.com.vn</a></p></div>'
  });
}
