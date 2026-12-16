/* English / Thai. The app is written in English; in Thai mode this file swaps the visible interface text
   as it is drawn. Your own data (notes, account names, amounts) is never changed or translated. */
(function () {
  var LSL = 'spending-ledger-lang-v1';
  var lang = (function () {
    try { var v = localStorage.getItem(LSL); if (v === 'th' || v === 'en') return v; } catch (e) {}
    return /^th/i.test(navigator.language || '') ? 'th' : 'en';
  })();

  // Text that belongs to the person (notes, account names) or is typed: never translated.
  var SKIP = '.lw, .hw, .tn2, .ctx-n, .ntp, .an, .pick, .chip2, .tname > span:first-child, h1.title, [data-noi18n], script, style, svg';

  var DICT = {
    'Sign in to your private ledger.': 'เข้าสู่ระบบบัญชีส่วนตัวของคุณ',
    'Email': 'อีเมล', 'Password': 'รหัสผ่าน', 'Sign in': 'เข้าสู่ระบบ',
    'Email or password is not right.': 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
    'Settings': 'การตั้งค่า', 'Sections': 'เมนู', 'Theme': 'ธีม',
    'Add transaction': 'เพิ่มรายการ', 'Add transaction:': 'เพิ่มรายการ:',
    'Saved': 'บันทึกแล้ว', 'Saving…': 'กำลังบันทึก…', 'Loading…': 'กำลังโหลด…', 'Loading your ledger…': 'กำลังโหลดบัญชีของคุณ…',
    'Saved on this device': 'บันทึกในเครื่องนี้', 'Not saved yet, retrying': 'ยังไม่ได้บันทึก กำลังลองอีกครั้ง',
    'Saved data not reached': 'เชื่อมต่อข้อมูลไม่ได้', 'Saved data not reached yet': 'ยังเชื่อมต่อข้อมูลไม่ได้',
    'Storage full, not saved': 'พื้นที่เต็ม บันทึกไม่ได้',
    'Overview': 'ภาพรวม', 'Accounts': 'บัญชี', 'Ledger': 'บันทึกรายรับ-รายจ่าย', '‹ Accounts': '‹ บัญชี',
    'Net balance': 'ยอดคงเหลือสุทธิ', 'Net balance so far this month': 'ยอดคงเหลือสุทธิของเดือนนี้ ณ ปัจจุบัน',
    'Available cash': 'เงินที่ใช้ได้', 'Card debt': 'หนี้บัตรเครดิต', 'Accounts today': 'ยอดเงินในบัญชีวันนี้',
    'View all ›': 'ดูทั้งหมด ›', 'Debit account': 'บัญชีธนาคาร', 'Cash on hand': 'เงินในบัญชี', 'Credit': 'บัตรเครดิต',
    'Add': 'เพิ่ม', 'Open': 'เปิด', 'View': 'ดู',
    'Expected at month end': 'ยอดประมาณการสิ้นเดือน', 'Money in': 'เงินเข้า', 'Money out': 'เงินออก', 'Month forecast': 'ประมาณการสิ้นเดือน',
    'Tap a row to see or change it.': 'แตะรายการเพื่อดูหรือแก้ไข',
    'Date': 'วันที่', 'Note': 'หมายเหตุ', 'Balance': 'ยอดคงเหลือ', 'Amount': 'จำนวนเงิน',
    'Plain number is money out. Start with + for money in.': 'กรอกตัวเลขสำหรับเงินออก หรือใส่เครื่องหมาย + นำหน้าสำหรับเงินเข้า',
    'Insert row below': 'เพิ่มแถวด้านล่าง', 'Delete': 'ลบ', 'Tap again to delete': 'แตะอีกครั้งเพื่อลบ', 'Delete row': 'ลบแถว',
    '+ Add row': '+ เพิ่มแถว', '+ Monthly rows': '+ รายการประจำเดือน',
    'Total balance after this row': 'ยอดรวมหลังรายการนี้', 'Pick date from calendar': 'เลือกวันที่จากปฏิทิน',
    'Adds the standard rows for this month if missing': 'เพิ่มรายการประจำของเดือนนี้ถ้ายังไม่มี',
    'Available credit': 'วงเงินคงเหลือ', 'Used': 'ใช้ไป', 'Statement dates': 'วันตัดรอบบัญชี',
    'Optional. The day of the month, 1 to 31.': 'ไม่บังคับ ใส่วันที่ของเดือน 1 ถึง 31',
    'Statement closes': 'วันตัดรอบบิล', 'Payment due': 'วันครบกำหนดชำระ', 'Amount to pay': 'ยอดที่ต้องชำระ', 'Paid': 'ชำระแล้ว',
    'day of every month': 'วันที่ของทุกเดือน',
    'For your reminder only. To record the payment itself, add a transfer from your bank account to this card.': 'ใช้เพื่อเตือนความจำเท่านั้น หากต้องการบันทึกการชำระเงิน ให้เพิ่มรายการโอนจากบัญชีธนาคารมายังบัตรนี้',
    '+ New entry': '+ รายการใหม่', 'Tap to enter': 'แตะเพื่อกรอก', 'From your statement': 'จากใบแจ้งยอดบัตรเครดิต',
    'e.g. 25': 'เช่น 25', 'e.g. 10': 'เช่น 10',
    'Limit left': 'วงเงินคงเหลือ', '+ In': '+ เข้า', 'Open this row in the ledger ›': 'เปิดรายการนี้ในสมุดบัญชี ›',
    'Enter amount': 'ใส่จำนวนเงิน', 'Close': 'ปิด', 'Entry type': 'ประเภทรายการ', 'Done': 'เสร็จสิ้น',
    'Limit left after this row': 'วงเงินคงเหลือหลังรายการนี้', 'Limit left after this entry': 'วงเงินคงเหลือหลังรายการนี้',
    'Balance after this row': 'ยอดคงเหลือหลังรายการนี้', 'Balance after this entry': 'ยอดคงเหลือหลังรายการนี้',
    'Spent': 'ใช้ไป', 'Paid in': 'เงินเข้า', 'No change': 'ไม่เปลี่ยนแปลง', '· new entry': '· รายการใหม่',
    'Pick a date to work out the spending': 'เลือกวันที่เพื่อคำนวณยอดใช้จ่าย',
    '8.11 or 8.11-12.11': '8.11 หรือ 8.11-12.11', 'What was it for': 'ใช้จ่ายเรื่องอะไร', 'Clear': 'ล้าง',
    'Tap one day, or a first and a last day for a trip or a cycle.': 'แตะเพื่อเลือกวันเดียว หรือเลือกวันเริ่มต้นและวันสิ้นสุดของช่วงวันที่',
    'Mo': 'จ', 'Tu': 'อ', 'We': 'พ', 'Th': 'พฤ', 'Fr': 'ศ', 'Sa': 'ส', 'Su': 'อา',
    'Today': 'วันนี้', 'Pick a date': 'เลือกวันที่', 'Tap a day': 'แตะเลือกวัน', '✓ Save': '✓ บันทึก',
    'Expense': 'รายจ่าย', 'Income': 'รายรับ', 'Transfer': 'โอน', 'Several': 'หลายบัญชี', 'Type': 'ประเภท',
    'Paid from': 'ชำระจากบัญชี', 'Received in': 'รับเงินเข้าบัญชี', 'From': 'จาก', 'To': 'ไปยัง',
    'Enter an amount for at least one account.': 'ใส่จำนวนเงินอย่างน้อยหนึ่งบัญชี',
    'Enter an amount greater than 0.': 'ใส่จำนวนเงินมากกว่า 0', 'Choose two different accounts.': 'เลือกสองบัญชีที่ต่างกัน',
    'One row that touches several accounts, such as a reimbursement. A plain number is money out. Start with + for money in.': 'รายการเดียวที่เกี่ยวกับหลายบัญชี เช่น การได้รับเงินคืน กรอกตัวเลขสำหรับเงินออก หรือใส่เครื่องหมาย + นำหน้าสำหรับเงินเข้า',
    'Choose month': 'เลือกเดือน', 'Appearance': 'รูปแบบการแสดงผล', 'Selected': 'กำลังใช้งาน',
    'Pearl white · Champagne gold': 'ขาวมุก · ทองแชมเปญ', 'Midnight · Champagne gold': 'น้ำเงินมิดไนท์ · ทองแชมเปญ', 'Neon · Cinematic': 'นีออน · สไตล์ภาพยนตร์',
    'The look is saved with your account. It never changes your ledger.': 'รูปแบบจะบันทึกไว้กับบัญชีผู้ใช้ของคุณ และไม่เปลี่ยนแปลงข้อมูลบัญชี',
    'Account': 'บัญชีผู้ใช้', 'Sign out': 'ออกจากระบบ', 'Saving': 'การบันทึก', 'Language': 'ภาษา',
    'Every change saves automatically to your private account. Status now:': 'ทุกการเปลี่ยนแปลงบันทึกอัตโนมัติในบัญชีส่วนตัวของคุณ สถานะตอนนี้:',
    'How it works': 'วิธีใช้งาน', 'Overview:': 'ภาพรวม:', 'Accounts:': 'บัญชี:', 'Ledger:': 'สมุดบัญชี:', 'Months:': 'เดือน:', 'Monthly rows:': 'รายการประจำเดือน:',
    'balance today counts entries once their date has passed. The forecast shows the whole month, planned rows included.': 'ยอดวันนี้นับรายการเมื่อผ่านวันที่แล้ว ส่วนคาดการณ์แสดงทั้งเดือน รวมรายการที่วางแผนไว้',
    'tap a card for its balance, credit limit, available credit and history. Statement and payment days are optional.': 'แตะบัตรเพื่อดูยอดคงเหลือ วงเงิน วงเงินคงเหลือ และประวัติ วันตัดรอบและวันชำระเงินไม่บังคับ',
    'expense, income, transfer between accounts (such as paying a card), or several accounts at once.': 'รายจ่าย รายรับ โอนระหว่างบัญชี (เช่น ชำระบัตร) หรือหลายบัญชีพร้อมกัน',
    'tap a row to edit it. Tap an amount, date or note to open its own window: a number pad (+ In for money in), a calendar, or your usual notes.': 'แตะรายการเพื่อแก้ไข แตะจำนวนเงิน วันที่ หรือบันทึก เพื่อเปิดหน้าต่างกรอก: แป้นตัวเลข (+ เข้า สำหรับเงินเข้า) ปฏิทิน หรือบันทึกที่ใช้บ่อย',
    'a date that spans two months goes to the month it ends in, so': 'วันที่ที่คร่อมสองเดือนจะอยู่ในเดือนที่สิ้นสุด เช่น',
    'goes to January.': 'จะอยู่ในเดือนมกราคม',
    'No amount': 'ไม่มีจำนวนเงิน', 'Projected': 'คาดการณ์', 'Opening balances': 'ยอดยกมา', 'Opening balance': 'ยอดยกมา',
    'Carried over': 'ยกมา', 'Carried over from the month before': 'ยกมาจากเดือนก่อน', 'Net this month': 'สุทธิเดือนนี้',
    'No date': 'ไม่มีวันที่', 'No note': 'ไม่มีหมายเหตุ', 'No finished entries yet': 'ยังไม่มีรายการที่ผ่านวันที่กำหนด',
    'No transactions with an amount in this month yet.': 'เดือนนี้ยังไม่มีรายการที่มีจำนวนเงิน',
    'No amounts on this account this month yet.': 'บัญชีนี้ยังไม่มีจำนวนเงินในเดือนนี้',
    'Delete this empty month': 'ลบเดือนว่างนี้', 'Clear examples': 'ล้างตัวอย่าง', 'Previous month': 'เดือนก่อน', 'Next month': 'เดือนถัดไป',
    'For cards, type what you owe as a negative number': 'สำหรับบัตรเครดิต ใส่ยอดค้างชำระเป็นตัวเลขติดลบ',
    'Write the date like 8.11 or 8.11-12.11': 'เขียนวันที่แบบ 8.11 หรือ 8.11-12.11', 'Write the date like 8.11 or 8.11-12.11.': 'เขียนวันที่แบบ 8.11 หรือ 8.11-12.11',
    'Undo': 'เลิกทำ', 'vs opening': 'เทียบกับยอดยกมา'
  };
  // Changing phrases: applied in order, each to the whole text.
  var RULES = [
    [/^(.+) \+ (\d+) Credit Cards?$/, '$1 + บัตรเครดิต $2 ใบ'],
    [/^Last update (.+)$/, 'อัปเดตล่าสุด $1'],
    [/^vs projected end of (.+)$/, 'เทียบกับคาดการณ์สิ้นเดือน $1'],
    [/^vs end of (.+)$/, 'เทียบกับสิ้นเดือน $1'],
    [/^Balances today\. /, 'ยอดวันนี้ '], [/^Balance today\. /, 'ยอดวันนี้ '],
    [/Last update ([\d.]+)\.?$/, 'อัปเดตล่าสุด $1'], [/No finished entries yet\.?$/, 'ยังไม่มีรายการที่ผ่านวันที่กำหนด'],
    [/^Projected for (.+) from the ledger\. These are not actual balances yet\.$/, 'คาดการณ์ ณ $1 จากสมุดบัญชี ยังไม่ใช่ยอดจริง'],
    [/^Projected for (.+) from the ledger\.?$/, 'คาดการณ์ ณ $1 จากสมุดบัญชี'],
    [/^Accounts on (.+)$/, 'บัญชี ณ $1'],
    [/^Transactions – (.+)$/, 'รายการ – $1'],
    [/^(.+) forecast$/, 'คาดการณ์ $1'],
    [/^Transfer ([\d,.]+)$/, 'โอน $1'],
    [/^Cash ฿([^ ]+) and card debt ฿([^ ]+) at month end\. Counts planned rows too\./, 'เงินสด ฿$1 และหนี้บัตร ฿$2 ณ สิ้นเดือน รวมรายการที่วางแผนไว้'],
    [/^Cash ฿([^ ]+) at month end\. Counts planned rows too\./, 'เงินสด ฿$1 ณ สิ้นเดือน รวมรายการที่วางแผนไว้'],
    [/ Moves between your own accounts \(([^)]+)\) are not counted in money in or out\./, ' การโอนระหว่างบัญชีของคุณเอง ($1) ไม่นับเป็นเงินเข้าหรือเงินออก'],
    [/([\d,.−-]+) available/g, 'เหลือ $1'], [/(\d+)% used/g, 'ใช้ไป $1%'],
    [/^(\d+) percent of the limit still available$/, 'วงเงินคงเหลือ $1 เปอร์เซ็นต์'],
    [/[Ss]tatement closes in (\d+) days/g, 'ตัดรอบในอีก $1 วัน'], [/[Ss]tatement closes today/g, 'ตัดรอบวันนี้'], [/[Ss]tatement closes tomorrow/g, 'ตัดรอบพรุ่งนี้'],
    [/[Pp]ayment due in (\d+) days/g, 'ครบกำหนดชำระในอีก $1 วัน'], [/[Pp]ayment due today/g, 'ครบกำหนดชำระวันนี้'], [/[Pp]ayment due tomorrow/g, 'ครบกำหนดชำระพรุ่งนี้'],
    [/due in (\d+) days/g, 'ครบกำหนดในอีก $1 วัน'], [/due today/g, 'ครบกำหนดวันนี้'], [/due tomorrow/g, 'ครบกำหนดพรุ่งนี้'],
    [/^(\w{3}) bill ฿([\d,.]+) · Paid ✓$/, 'บิลเดือน $1 ฿$2 · ชำระแล้ว ✓'],
    [/^(\w{3}) bill · Paid ✓$/, 'บิลเดือน $1 · ชำระแล้ว ✓'],
    [/^(\w{3}) bill ฿([\d,.]+) to pay/, 'บิลเดือน $1 ฿$2 รอชำระ'],
    [/^Credit · Limit ฿(.+)$/, 'บัตรเครดิต · วงเงิน ฿$1'],
    [/^Limit ฿(.+)$/, 'วงเงิน ฿$1'],
    [/^(\d+)% of limit$/, '$1% ของวงเงิน'],
    [/^Expected at end of (.+)$/, 'คาดการณ์สิ้นเดือน $1'],
    [/^· closed (.+)$/, '· ตัดรอบ $1'],
    [/^(\w{3} \d{4}) statement$/, 'ใบแจ้งยอด $1'],
    [/^Tap a row to change (.+)’s amount, or enter the limit left from your bank app and the spending is worked out for you\.$/, 'แตะรายการเพื่อแก้ไขจำนวนเงินของ $1 หรือใส่วงเงินคงเหลือจากแอปธนาคาร แล้วระบบจะคำนวณยอดใช้จ่ายให้'],
    [/^Tap a row to change (.+)’s amount, or enter the balance from your bank app and the spending is worked out for you\.$/, 'แตะรายการเพื่อแก้ไขจำนวนเงินของ $1 หรือใส่ยอดคงเหลือจากแอปธนาคาร แล้วระบบจะคำนวณยอดใช้จ่ายให้'],
    [/^Left ([\d,.−-]+)$/, 'เหลือ $1'],
    [/^Before this entry: (.+) left$/, 'ก่อนรายการนี้: เหลือ $1'], [/^Before this entry: (.+)$/, 'ก่อนรายการนี้: $1'],
    [/^Add to (.+)$/, 'เพิ่มใน $1'], [/^Added to (.+)$/, 'เพิ่มใน $1 แล้ว'], [/^Moved to (.+)$/, 'ย้ายไป $1 แล้ว'],
    [/^Saved (.+) in (.+)$/, 'บันทึก $1 ใน $2 แล้ว'], [/^Saved in (.+)$/, 'บันทึกใน $1 แล้ว'],
    [/^Check the amount for (.+)\.?$/, 'ตรวจสอบจำนวนเงินของ $1'],
    [/^Money leaves (.+) and arrives in (.+)\. Both balances update, and it is not counted as spending or income\.$/, 'เงินออกจาก $1 และเข้า $2 ยอดทั้งสองบัญชีจะอัปเดต และไม่นับเป็นรายจ่ายหรือรายรับ'],
    [/^Net ([−\d,.-]+)$/, 'สุทธิ $1'],
    [/^\+ Add (\w{3} \d{4})$/, '+ เพิ่ม $1'],
    [/^Not reached: (.+)$/, 'เชื่อมต่อไม่ได้: $1'],
    [/ \((\d+)th\)/g, ' (วันที่ $1)'], [/ start every new month\.$/, ' จะเพิ่มให้ทุกเดือนใหม่']
  ];
  var MON = { Jan: 'ม.ค.', Feb: 'ก.พ.', Mar: 'มี.ค.', Apr: 'เม.ย.', May: 'พ.ค.', Jun: 'มิ.ย.', Jul: 'ก.ค.', Aug: 'ส.ค.', Sep: 'ก.ย.', Oct: 'ต.ค.', Nov: 'พ.ย.', Dec: 'ธ.ค.' };
  var MONRE = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g;

  function th(text, parent) {
    var t = text.trim(); if (!t || !/[A-Za-z]/.test(t)) return text;
    var lead = text.match(/^\s*/)[0], trail = text.match(/\s*$/)[0];
    var out;
    if (t === 'Open' && parent && parent.closest && parent.closest('.ld, .hd')) out = 'ยกมา';
    else if (Object.prototype.hasOwnProperty.call(DICT, t)) out = DICT[t];
    else { out = t; RULES.forEach(function (r) { out = out.replace(r[0], r[1]); }); }
    out = out.replace(MONRE, function (m) { return MON[m]; });
    return lead + out + trail;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title'];
  var busy = false;
  function skip(el) { return !el || (el.closest && el.closest(SKIP)) || (el.matches && el.matches('#padpop .sheet-h h2')); }
  // App labels that sit where notes usually are.
  var SYS = { 'Carried over': 1, 'Net this month': 1, 'Opening balances': 1, 'No note': 1, 'No date': 1 };
  function doText(n) {
    var p = n.parentElement;
    if (skip(p) && !(p && !p.closest('script, style, svg') && SYS[String(n.nodeValue).trim()])) return;
    if (n.__th !== undefined && n.nodeValue === n.__th) return;   // already ours
    n.__en = n.nodeValue;
    var v = th(n.nodeValue, p);
    if (v !== n.nodeValue) { n.__th = v; n.nodeValue = v; } else n.__th = undefined;
  }
  function doAttrs(el) {
    if (skip(el)) return;
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var v = el.getAttribute(a), mine = el.getAttribute('data-th-' + a);
      if (mine !== null && v === mine) return;
      var t = th(v, el);
      if (t !== v) { el.setAttribute('data-en-' + a, v); el.setAttribute('data-th-' + a, t); el.setAttribute(a, t); }
    });
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1) return;
    doAttrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var n; while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }
  function restore() {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) { if (n.__th !== undefined && n.nodeValue === n.__th && n.__en != null) n.nodeValue = n.__en; n.__th = undefined; }
      else ATTRS.forEach(function (a) { var en = n.getAttribute('data-en-' + a); if (en !== null) { n.setAttribute(a, en); n.removeAttribute('data-en-' + a); n.removeAttribute('data-th-' + a); } });
    }
  }
  var obs = new MutationObserver(function (list) {
    if (lang !== 'th' || busy) return;
    busy = true;
    try { list.forEach(function (m) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') doText(m.target); else doAttrs(m.target); }); }
    finally { busy = false; }
  });
  function setLang(l, quiet) {
    l = l === 'th' ? 'th' : 'en';
    try { localStorage.setItem(LSL, l); } catch (e) {}
    if (l === lang) return;
    lang = l; apply();
    document.querySelectorAll('[data-lang-pick]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.langPick === lang)); });
    if (!quiet && window.__saveSettings) window.__saveSettings();
  }
  function apply() {
    document.documentElement.lang = lang;
    if (lang === 'th') { busy = true; try { walk(document.body); } finally { busy = false; } }
    else restore();
  }
  function start() {
    document.querySelectorAll('[data-lang-pick]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.langPick === lang)); });
    obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    apply();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lang-pick]'); if (b) { e.preventDefault(); setLang(b.dataset.langPick); }
  });
  window.I18N = { get lang() { return lang; }, set: setLang };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
