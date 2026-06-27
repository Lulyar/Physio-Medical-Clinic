// ============================================================
// KODE.GS — Backend Google Apps Script
// Klinik Fisioterapi — Database: Google Sheets
// ============================================================

// GANTI dengan ID Spreadsheet kamu
var SPREADSHEET_ID = '1V1i5TarUJbI6Zy8TdKPEZUs1p9t2duhcbE7LbwlNwtE';

// ============================================================
// SERVE WEB APP
// ============================================================
function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Physio Medical Clinic')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// ============================================================
// HELPER: Get Spreadsheet & Sheet
// ============================================================
function getSheet(sheetName) {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  return ss.getSheetByName(sheetName);
}

// ============================================================
// AUTHENTICATION
// ============================================================
function login(username, password) {
  try {
    var sheet = getSheet('Users');
    var data = sheet.getDataRange().getValues();
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] === username && data[i][1] === password) {
        return {
          success: true,
          user: {
            username: data[i][0],
            role: data[i][2],
            nama: data[i][3]
          }
        };
      }
    }
    return { success: false, message: 'Username atau password salah!' };
  } catch (e) {
    return { success: false, message: 'Error: ' + e.message };
  }
}

// ============================================================
// GENERATE NEXT ID
// ============================================================
function getNextId(sheetName, prefix) {
  var sheet = getSheet(sheetName);
  var data = sheet.getDataRange().getValues();
  
  if (data.length <= 1) {
    return prefix + '001';
  }
  
  var maxNum = 0;
  for (var i = 1; i < data.length; i++) {
    var id = String(data[i][0]);
    if (id.indexOf(prefix) === 0) {
      var num = parseInt(id.replace(prefix, ''), 10);
      if (num > maxNum) maxNum = num;
    }
  }
  
  var nextNum = maxNum + 1;
  var padded = ('000' + nextNum).slice(-3);
  return prefix + padded;
}

// ============================================================
// GET ALL DATA FROM A SHEET
// ============================================================
function getData(sheetName) {
  try {
    var sheet = getSheet(sheetName);
    var data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      return { success: true, headers: data[0] || [], rows: [] };
    }
    
    var headers = data[0];
    var rows = [];
    
    for (var i = 1; i < data.length; i++) {
      var obj = {};
      for (var j = 0; j < headers.length; j++) {
        obj[headers[j]] = data[i][j];
      }
      rows.push(obj);
    }
    
    return { success: true, headers: headers, rows: rows };
  } catch (e) {
    return { success: false, message: 'Error: ' + e.message };
  }
}

// ============================================================
// ADD DATA TO SHEET
// ============================================================
function addData(sheetName, rowData) {
  try {
    var sheet = getSheet(sheetName);
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    
    var newRow = [];
    for (var i = 0; i < headers.length; i++) {
      newRow.push(rowData[headers[i]] || '');
    }
    
    sheet.appendRow(newRow);
    return { success: true, message: 'Data berhasil ditambahkan!' };
  } catch (e) {
    return { success: false, message: 'Error: ' + e.message };
  }
}

// ============================================================
// UPDATE DATA IN SHEET (by ID in column A)
// ============================================================
function updateData(sheetName, id, rowData) {
  try {
    var sheet = getSheet(sheetName);
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(id)) {
        for (var j = 0; j < headers.length; j++) {
          if (rowData.hasOwnProperty(headers[j])) {
            sheet.getRange(i + 1, j + 1).setValue(rowData[headers[j]]);
          }
        }
        return { success: true, message: 'Data berhasil diperbarui!' };
      }
    }
    
    return { success: false, message: 'ID tidak ditemukan!' };
  } catch (e) {
    return { success: false, message: 'Error: ' + e.message };
  }
}

// ============================================================
// UPDATE STATUS ONLY
// ============================================================
function updateStatus(sheetName, id, newStatus) {
  try {
    var sheet = getSheet(sheetName);
    var data = sheet.getDataRange().getValues();
    var headers = data[0];
    var statusCol = headers.indexOf('status');
    
    if (statusCol === -1) {
      return { success: false, message: 'Kolom status tidak ditemukan!' };
    }
    
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(id)) {
        sheet.getRange(i + 1, statusCol + 1).setValue(newStatus);
        return { success: true, message: 'Status berhasil diperbarui!' };
      }
    }
    
    return { success: false, message: 'ID tidak ditemukan!' };
  } catch (e) {
    return { success: false, message: 'Error: ' + e.message };
  }
}

// ============================================================
// DELETE DATA FROM SHEET (by ID in column A)
// ============================================================
function deleteData(sheetName, id) {
  try {
    var sheet = getSheet(sheetName);
    var data = sheet.getDataRange().getValues();
    
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0]) === String(id)) {
        sheet.deleteRow(i + 1);
        return { success: true, message: 'Data berhasil dihapus!' };
      }
    }
    
    return { success: false, message: 'ID tidak ditemukan!' };
  } catch (e) {
    return { success: false, message: 'Error: ' + e.message };
  }
}

// ============================================================
// GET PATIENT BY ID (for Cek Pasien)
// ============================================================
function getPatientById(patientId) {
  try {
    var patientResult = getData('Pasien');
    var jadwalResult = getData('Jadwal');
    var rekamResult = getData('RekamMedis');
    
    if (!patientResult.success) return patientResult;
    
    var patient = null;
    for (var i = 0; i < patientResult.rows.length; i++) {
      if (String(patientResult.rows[i].id) === String(patientId)) {
        patient = patientResult.rows[i];
        break;
      }
    }
    
    if (!patient) {
      return { success: false, message: 'Pasien tidak ditemukan!' };
    }
    
    // Get jadwal for this patient
    var jadwalList = [];
    if (jadwalResult.success) {
      for (var j = 0; j < jadwalResult.rows.length; j++) {
        if (String(jadwalResult.rows[j].idPasien) === String(patientId)) {
          jadwalList.push(jadwalResult.rows[j]);
        }
      }
    }
    
    // Get rekam medis for this patient
    var rekamList = [];
    if (rekamResult.success) {
      for (var k = 0; k < rekamResult.rows.length; k++) {
        if (String(rekamResult.rows[k].idPasien) === String(patientId)) {
          rekamList.push(rekamResult.rows[k]);
        }
      }
    }
    
    // Calculate stats
    var totalSesi = jadwalList.length;
    var selesai = 0, menunggu = 0, dalamProses = 0;
    for (var s = 0; s < jadwalList.length; s++) {
      var st = String(jadwalList[s].status).toLowerCase();
      if (st === 'selesai') selesai++;
      else if (st === 'menunggu') menunggu++;
      else if (st === 'dalam proses') dalamProses++;
    }
    
    return {
      success: true,
      patient: patient,
      jadwal: jadwalList,
      rekamMedis: rekamList,
      stats: {
        totalSesi: totalSesi,
        selesai: selesai,
        menunggu: menunggu,
        dalamProses: dalamProses
      }
    };
  } catch (e) {
    return { success: false, message: 'Error: ' + e.message };
  }
}

// ============================================================
// GET DASHBOARD DATA
// ============================================================
function getDashboardData(role, terapisName) {
  try {
    var jadwalResult = getData('Jadwal');
    var pasienResult = getData('Pasien');
    
    if (!jadwalResult.success) return jadwalResult;
    
    var allJadwal = jadwalResult.rows;
    var totalPasien = pasienResult.success ? pasienResult.rows.length : 0;
    
    // Filter by terapis if role is terapis
    if (role === 'terapis' && terapisName) {
      allJadwal = allJadwal.filter(function(j) {
        return String(j.terapis) === String(terapisName);
      });
    }
    
    // Today's sessions
    var today = new Date();
    var todayStr = Utilities.formatDate(today, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    
    var sesiHariIni = 0;
    var menunggu = 0;
    var selesai = 0;
    
    for (var i = 0; i < allJadwal.length; i++) {
      var tgl = allJadwal[i].tanggal;
      var jadwalDate = '';
      if (tgl instanceof Date) {
        jadwalDate = Utilities.formatDate(tgl, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      } else {
        jadwalDate = String(tgl).substring(0, 10);
      }
      
      if (jadwalDate === todayStr) {
        sesiHariIni++;
      }
      
      var status = String(allJadwal[i].status).toLowerCase();
      if (status === 'menunggu') menunggu++;
      if (status === 'selesai') selesai++;
    }
    
    return {
      success: true,
      stats: {
        totalPasien: totalPasien,
        sesiHariIni: sesiHariIni,
        menunggu: menunggu,
        selesai: selesai
      },
      jadwal: allJadwal
    };
  } catch (e) {
    return { success: false, message: 'Error: ' + e.message };
  }
}

// ============================================================
// GET REPORT DATA
// ============================================================
function getReportData() {
  try {
    var pasienResult = getData('Pasien');
    var jadwalResult = getData('Jadwal');
    
    var totalPasien = pasienResult.success ? pasienResult.rows.length : 0;
    var jadwalRows = jadwalResult.success ? jadwalResult.rows : [];
    
    var sesiSelesai = 0;
    var sesiMenunggu = 0;
    var terapiCount = {};
    
    for (var i = 0; i < jadwalRows.length; i++) {
      var status = String(jadwalRows[i].status).toLowerCase();
      if (status === 'selesai') sesiSelesai++;
      if (status === 'menunggu') sesiMenunggu++;
      
      var terapi = String(jadwalRows[i].jenisTerapi);
      if (terapi) {
        terapiCount[terapi] = (terapiCount[terapi] || 0) + 1;
      }
    }
    
    var totalSesi = jadwalRows.length;
    var kehadiran = totalSesi > 0 ? Math.round((sesiSelesai / totalSesi) * 100) : 0;
    
    // Find most popular therapy
    var terapiFavorit = '-';
    var maxCount = 0;
    for (var key in terapiCount) {
      if (terapiCount[key] > maxCount) {
        maxCount = terapiCount[key];
        terapiFavorit = key;
      }
    }
    
    // Distribution array
    var distribusi = [];
    for (var t in terapiCount) {
      distribusi.push({ nama: t, jumlah: terapiCount[t] });
    }
    distribusi.sort(function(a, b) { return b.jumlah - a.jumlah; });
    
    return {
      success: true,
      stats: {
        totalPasien: totalPasien,
        sesiSelesai: sesiSelesai,
        kehadiran: kehadiran,
        sesiMenunggu: sesiMenunggu,
        terapiFavorit: terapiFavorit
      },
      distribusi: distribusi
    };
  } catch (e) {
    return { success: false, message: 'Error: ' + e.message };
  }
}

// ============================================================
// SETUP: Create initial sheets structure
// ============================================================
function setupSheets() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  
  // Helper to get or create & clear a sheet
  function initSheet(name, headers) {
    var sheet = ss.getSheetByName(name);
    if (sheet) {
      sheet.clear();
    } else {
      sheet = ss.insertSheet(name);
    }
    sheet.appendRow(headers);
    return sheet;
  }
  
  // 1. Users Sheet
  var usersSheet = initSheet('Users', ['username', 'password', 'role', 'nama']);
  usersSheet.appendRow(['admin', 'admin123', 'admin', 'Administrator']);
  usersSheet.appendRow(['terapis', 'terapis123', 'terapis', 'Anisah Ainiyah']);
  
  // 2. Terapis Sheet
  var terapisSheet = initSheet('Terapis', ['id', 'nama', 'spesialisasi', 'deskripsi', 'shiftMulai', 'shiftSelesai']);
  var terapisList = [
    ['PHY001', 'Anisah Ainiyah', 'Fisioterapis Utama', 'Fisioterapis berlisensi spesialis muskuloskeletal, neurologi, dan rehabilitasi pasca cedera.', '08:00', '17:00']
  ];
  terapisList.forEach(function(row) { terapisSheet.appendRow(row); });
  
  // 3. JenisTerapi Sheet
  var jenisSheet = initSheet('JenisTerapi', ['id', 'nama', 'deskripsi', 'durasi']);
  var terapiList = [
    ['TRP001', 'Fisioterapi Manual', 'Terapi manipulasi sendi dan jaringan lunak menggunakan tangan.', '45'],
    ['TRP002', 'Elektroterapi', 'Terapi menggunakan stimulasi listrik (TENS, Ultrasound, Diatermi).', '30'],
    ['TRP003', 'Terapi Latihan', 'Latihan terfokus untuk kekuatan otot, kelenturan, dan fungsi motorik.', '45'],
    ['TRP004', 'Hidroterapi', 'Latihan rehabilitasi fisik di dalam kolam air hangat.', '60'],
    ['TRP005', 'Terapi Okupasi', 'Terapi untuk membantu pasien melakukan aktivitas sehari-hari secara mandiri.', '45'],
    ['TRP006', 'Dry Needling', 'Metode penusukan jarum halus pada titik nyeri ketegangan otot.', '30']
  ];
  terapiList.forEach(function(row) { jenisSheet.appendRow(row); });
  
  // 4. Pasien Sheet (20 Dummy Patients)
  var pasienSheet = initSheet('Pasien', ['id', 'nama', 'nik', 'tanggalLahir', 'jenisKelamin', 'noHp', 'email', 'keluhan', 'tglDaftar', 'status']);
  
  var firstNames = ['Andi', 'Siti', 'Budi', 'Dewi', 'Rudi', 'Rina', 'Joko', 'Maya', 'Hendra', 'Citra', 'Wawan', 'Lina', 'Eko', 'Santi', 'Dedi', 'Yudi', 'Tari', 'Yoga', 'Fajar', 'Guntur'];
  var lastNames = ['Pratama', 'Nurhaliza', 'Santoso', 'Lestari', 'Hidayat', 'Marlina', 'Susanto', 'Sari', 'Wijaya', 'Maharani', 'Saputra', 'Wulandari', 'Kusuma', 'Fitriani', 'Purnomo', 'Setiawan', 'Indah', 'Prasetyo', 'Nugroho', 'Pamungkas'];
  var genders = ['Laki-laki', 'Perempuan', 'Laki-laki', 'Perempuan', 'Laki-laki', 'Perempuan', 'Laki-laki', 'Perempuan', 'Laki-laki', 'Perempuan', 'Laki-laki', 'Perempuan', 'Laki-laki', 'Perempuan', 'Laki-laki', 'Laki-laki', 'Perempuan', 'Laki-laki', 'Laki-laki', 'Laki-laki'];
  
  var keluhanList = [
    'Nyeri punggung bawah setelah mengangkat beban berat.',
    'Kesulitan menggerakkan lengan kiri pasca stroke ringan.',
    'Nyeri kronis pada lutut kanan akibat pengapuran sendi.',
    'Nyeri bahu sebelah kanan (frozen shoulder), sulit digerakkan.',
    'Pemulihan pasca operasi rekonstruksi ACL lutut kiri.',
    'Kaku leher sebelah kanan disertai pusing and tegang.',
    'Kesemutan dan nyeri pada pergelangan tangan (Carpal Tunnel Syndrome).',
    'Nyeri tumit kaki saat bangun tidur (Plantar Fasciitis).',
    'Ketegangan otot betis pasca lari maraton.',
    'Cedera pergelangan kaki (sprain ankle) akibat bermain futsal.',
    'Nyeri sendi siku (tennis elbow) setelah bermain badminton.',
    'Kelemahan anggota gerak tubuh sebelah kanan.',
    'Keterlambatan motorik kasar pada balita usia 2 tahun.',
    'Sakit pinggang menjalar sampai ke paha dan betis (Ischialgia).',
    'Ketegangan otot bahu dan belikat karena terlalu lama mengetik.',
    'Kaku sendi jari-jari tangan di pagi hari.',
    'Gangguan keseimbangan saat berjalan pada lansia.',
    'Pasca pelepasan gips pada patah tulang lengan bawah.',
    'Sesak napas ringan dan dahak sulit keluar (kardiorespirasi).',
    'Cedera hamstring paha bagian belakang saat sprint.'
  ];
  
  var pasienData = [];
  for (var i = 0; i < 20; i++) {
    var idNum = i + 1;
    var id = 'FSM' + ('000' + idNum).slice(-3);
    var nama = firstNames[i] + ' ' + lastNames[i];
    var nik = '3273' + Math.floor(100000000000 + Math.random() * 900000000000);
    
    // Birth year random between 1960 and 2005
    var birthYear = 1960 + Math.floor(Math.random() * 45);
    var birthMonth = 1 + Math.floor(Math.random() * 12);
    var birthDay = 1 + Math.floor(Math.random() * 28);
    var tglLahir = birthYear + '-' + ('00' + birthMonth).slice(-2) + '-' + ('00' + birthDay).slice(-2);
    
    var gender = genders[i];
    var noHp = '081' + Math.floor(100000000 + Math.random() * 900000000);
    var email = firstNames[i].toLowerCase() + '.' + lastNames[i].toLowerCase() + '@example.com';
    var keluhan = keluhanList[i];
    var tglDaftar = '2026-06-25';
    var status = 'Aktif';
    
    pasienSheet.appendRow([id, nama, nik, tglLahir, gender, noHp, email, keluhan, tglDaftar, status]);
    pasienData.push({ id: id, nama: nama, keluhan: keluhan });
  }
  
  // 5. Jadwal Sheet (Dummy Jadwal)
  var jadwalSheet = initSheet('Jadwal', ['id', 'idPasien', 'namaPasien', 'jenisTerapi', 'terapis', 'tanggal', 'jam', 'ruang', 'status']);
  
  var todayStr = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  var yesterdayStr = Utilities.formatDate(new Date(new Date().getTime() - 24 * 60 * 60 * 1000), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  
  var jadwalList = [
    ['APT001', pasienData[0].id, pasienData[0].nama, 'Fisioterapi Manual', 'Anisah Ainiyah', todayStr, '08:00', 'Ruang 1', 'Menunggu'],
    ['APT002', pasienData[1].id, pasienData[1].nama, 'Fisioterapi Manual', 'Anisah Ainiyah', todayStr, '09:30', 'Ruang 1', 'Dalam Proses'],
    ['APT003', pasienData[2].id, pasienData[2].nama, 'Terapi Latihan', 'Anisah Ainiyah', todayStr, '11:00', 'Ruang 3', 'Selesai'],
    ['APT004', pasienData[3].id, pasienData[3].nama, 'Hidroterapi', 'Anisah Ainiyah', todayStr, '13:00', 'Ruang 2', 'Menunggu'],
    ['APT005', pasienData[4].id, pasienData[4].nama, 'Terapi Okupasi', 'Anisah Ainiyah', todayStr, '14:30', 'Ruang 1', 'Selesai'],
    ['APT006', pasienData[5].id, pasienData[5].nama, 'Dry Needling', 'Anisah Ainiyah', todayStr, '16:00', 'Ruang 2', 'Dalam Proses'],
    ['APT007', pasienData[6].id, pasienData[6].nama, 'Elektroterapi', 'Anisah Ainiyah', yesterdayStr, '08:30', 'Ruang 3', 'Selesai'],
    ['APT008', pasienData[7].id, pasienData[7].nama, 'Fisioterapi Manual', 'Anisah Ainiyah', yesterdayStr, '10:00', 'Ruang 1', 'Selesai'],
    ['APT009', pasienData[8].id, pasienData[8].nama, 'Terapi Latihan', 'Anisah Ainiyah', yesterdayStr, '14:00', 'Ruang 3', 'Selesai'],
    ['APT010', pasienData[9].id, pasienData[9].nama, 'Hidroterapi', 'Anisah Ainiyah', yesterdayStr, '15:30', 'Ruang 2', 'Selesai']
  ];
  jadwalList.forEach(function(row) { jadwalSheet.appendRow(row); });
  
  // 6. RekamMedis Sheet (Dummy Rekam Medis)
  var rekamSheet = initSheet('RekamMedis', ['id', 'idPasien', 'namaPasien', 'diagnosa', 'rekomendasiTerapi', 'catatan', 'pemeriksa', 'tglPeriksa', 'status']);
  var rekamList = [
    ['MR001', pasienData[2].id, pasienData[2].nama, 'Osteoarthritis Genu Dextra (OA Lutut)', 'Terapi Latihan', 'Penguatan otot kuadrisep, kurangi beban aktivitas fisik berlebih.', 'Anisah Ainiyah', yesterdayStr, 'Aktif'],
    ['MR002', pasienData[4].id, pasienData[4].nama, 'Pasca Rekonstruksi ACL Lutut Kiri', 'Terapi Okupasi', 'Fokus pada fleksibilitas fleksi lutut dan latihan keseimbangan statis.', 'Anisah Ainiyah', yesterdayStr, 'Aktif'],
    ['MR003', pasienData[6].id, pasienData[6].nama, 'Carpal Tunnel Syndrome Sinistra', 'Elektroterapi', 'Lakukan splinting saat malam, kurangi gerakan fleksi pergelangan tangan.', 'Anisah Ainiyah', yesterdayStr, 'Aktif'],
    ['MR004', pasienData[7].id, pasienData[7].nama, 'Plantar Fasciitis Bilateral', 'Fisioterapi Manual', 'Peregangan fascia telapak kaki dan pemijatan otot gastrocnemius.', 'Anisah Ainiyah', yesterdayStr, 'Aktif'],
    ['MR005', pasienData[8].id, pasienData[8].nama, 'Spasm Otot Gastrocnemius Dextra', 'Terapi Latihan', 'Terapi pelepasan ketegangan otot betis, edukasi stretching mandiri.', 'Anisah Ainiyah', yesterdayStr, 'Aktif'],
    ['MR006', pasienData[10].id, pasienData[10].nama, 'Tennis Elbow Sinistra', 'Fisioterapi Manual', 'Terapi pelepasan ketegangan otot lengan, kurangi aktivitas berlebih.', 'Anisah Ainiyah', yesterdayStr, 'Aktif'],
    ['MR007', pasienData[12].id, pasienData[12].nama, 'Keterlambatan Motorik Kasar', 'Terapi Latihan', 'Latihan merangkak dan stimulasi keseimbangan statis.', 'Anisah Ainiyah', yesterdayStr, 'Aktif'],
    ['MR008', pasienData[14].id, pasienData[14].nama, 'Spasm Otot Upper Trapezius Bilateral', 'Fisioterapi Manual', 'Terapi pemijatan dan stretching leher mandiri di rumah.', 'Anisah Ainiyah', yesterdayStr, 'Aktif'],
    ['MR009', pasienData[16].id, pasienData[16].nama, 'Instabilitas Sendi Ankle Sinistra', 'Terapi Latihan', 'Latihan keseimbangan dinamis dan penguatan ligamen ankle.', 'Anisah Ainiyah', yesterdayStr, 'Aktif'],
    ['MR010', pasienData[18].id, pasienData[18].nama, 'Pneumonia Ringan (Aspek Kardiorespirasi)', 'Hidroterapi', 'Latihan pernapasan dalam, latihan batuk efektif.', 'Anisah Ainiyah', yesterdayStr, 'Aktif']
  ];
  rekamList.forEach(function(row) { rekamSheet.appendRow(row); });
  
  Logger.log('Setup selesai! Semua sheet telah dibuat dan 20 data pasien dummy berhasil ditambahkan.');
}
