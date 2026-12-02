// AIHR – nhận lead từ form website aihr.com.vn, ghi vào Google Sheet và gửi email báo lead mới.
// Cập nhật: 02/12/2026. Chủ sở hữu: phumanhai@gmail.com – project Apps Script "AIHR Leads Webhook".
// Sửa code: Deploy -> Manage deployments -> sửa deployment hiện tại -> Version: New version -> Deploy
// (làm như vậy để GIỮ NGUYÊN URL Web App đang dùng trong index.html).

// Google Sheet "AIHR Leads" (phumanhai@gmail.com). Để trống nếu script gắn trực tiếp vào Sheet.
var SPREADSHEET_ID = '1Rvb4qkNRw8y9HMUUd8M5Da78xV-nfC8kK-WWEelm-G8';
var SHEET_NAME = 'Leads';
var NOTIFY_EMAIL = 'phumanhai@gmail.com';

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

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'server_error' });
  }
}
