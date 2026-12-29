// --- Supabase Configuration ---
const SUPABASE_URL = 'https://sbyookvpqghxvyupakjj.supabase.co';

// --- Global Settings (Theme & Language) ---
function syncThemeButtons() {
    const isDark = document.body.classList.contains('dark-mode');
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.textContent = isDark ? 'Light Mode' : 'Dark Mode';
    }
}

function toggleGlobalTheme() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('modelAutoTheme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
    syncThemeButtons();
    if (typeof refreshAnalyticsTheme === 'function') refreshAnalyticsTheme();
}

function initGlobalSettings() {
    // 1. Theme Toggle (sidebar + login + navbar mirrors)
    const savedTheme = localStorage.getItem('modelAutoTheme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    }
    syncThemeButtons();

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleGlobalTheme);
    const loginThemeBtn = document.getElementById('login-theme-btn');
    if (loginThemeBtn) loginThemeBtn.addEventListener('click', toggleGlobalTheme);
    document.querySelectorAll('.nav-theme-mirror').forEach(btn => {
        btn.addEventListener('click', toggleGlobalTheme);
    });

    // 2. Custom Language Dropdown to Google Translate (sidebar + login mirror)
    const langSelect = document.getElementById('language-dropdown');
    const loginLang = document.getElementById('login-lang-mirror');
    const savedLang = localStorage.getItem('modelAutoLang') || 'en';

    function applyLang(langCode) {
        localStorage.setItem('modelAutoLang', langCode);
        if (langSelect) langSelect.value = langCode;
        if (loginLang) loginLang.value = langCode;
        changeGoogleTranslateLanguage(langCode);
    }

    if (langSelect) {
        langSelect.value = savedLang;
        langSelect.addEventListener('change', (e) => applyLang(e.target.value));
    }
    if (loginLang) {
        loginLang.value = savedLang;
        loginLang.addEventListener('change', (e) => applyLang(e.target.value));
    }

    if (savedLang !== 'en') {
        setTimeout(() => changeGoogleTranslateLanguage(savedLang), 1500);
    }
}

function changeGoogleTranslateLanguage(langCode) {
    const googleSelect = document.querySelector('.goog-te-combo');
    if (googleSelect) {
        googleSelect.value = langCode;
        googleSelect.dispatchEvent(new Event('change'));
    }
}

document.addEventListener('DOMContentLoaded', initGlobalSettings);

const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNieW9va3ZwcWdoeHZ5dXBha2pqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxODEwNTIsImV4cCI6MjEwMTc1NzA1Mn0.lmRJT7bhHT5B5M9XrJLQYziNcfFt2-wsgo7tYyP89Zg';

// Initialize Supabase Client — use 'db' to avoid shadowing the global 'supabase'
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// State
let currentUser = null;

function formatDateOnlyDDMMYYYY(dateInput) {
    if (!dateInput) return '';
    if (typeof dateInput === 'string') {
        var s = dateInput.trim();
        if (!s || s.toLowerCase() === 'never') return s;
        var ymd = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
        if (ymd) {
            return ymd[3].padStart(2, '0') + '/' + ymd[2].padStart(2, '0') + '/' + ymd[1];
        }
        var dmy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
        if (dmy) {
            return dmy[1].padStart(2, '0') + '/' + dmy[2].padStart(2, '0') + '/' + dmy[3];
        }
    }
    var d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    if (isNaN(d.getTime())) return String(dateInput);
    var day = String(d.getDate()).padStart(2, '0');
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var year = d.getFullYear();
    return day + '/' + month + '/' + year;
}

function formatDateDDMMYYYY(dateInput) {
    if (!dateInput) return '';
    if (typeof dateInput === 'string') {
        var s = dateInput.trim();
        if (!s || s.toLowerCase() === 'never') return s;
        // Date-only YYYY-MM-DD (no time component)
        if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(s)) {
            return formatDateOnlyDDMMYYYY(s);
        }
        // Already DD/MM/YYYY (with optional time)
        var dmy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(.*)$/);
        if (dmy) {
            return dmy[1].padStart(2, '0') + '/' + dmy[2].padStart(2, '0') + '/' + dmy[3] + (dmy[4] || '');
        }
    }
    var d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    if (isNaN(d.getTime())) return formatDateOnlyDDMMYYYY(dateInput);
    var day = String(d.getDate()).padStart(2, '0');
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var year = d.getFullYear();
    var hours = d.getHours();
    var minutes = String(d.getMinutes()).padStart(2, '0');
    var ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    var strTime = String(hours).padStart(2, '0') + ':' + minutes + ' ' + ampm;
    return day + '/' + month + '/' + year + ' ' + strTime;
}

// --- Sidebar Logic ---
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');
function toggleSidebar(show) {
    if (show) {
        sidebar.classList.add('active');
        sidebarOverlay.classList.add('active');
        document.getElementById('sidebar-user-name').textContent = currentUser ? currentUser.name : 'Not Logged In';
        document.getElementById('sidebar-user-role').textContent = currentUser ? currentUser.role : '';
    } else {
        sidebar.classList.remove('active');
        sidebarOverlay.classList.remove('active');
    }
}
document.querySelectorAll('.hamburger-btn').forEach(btn => btn.addEventListener('click', () => toggleSidebar(true)));
document.getElementById('close-sidebar').addEventListener('click', () => toggleSidebar(false));
sidebarOverlay.addEventListener('click', () => toggleSidebar(false));

function switchOwnerTab(tabId) {
    const tabs = [
        'owner-manage-employees-tab',
        'owner-finance-records-tab',
        'owner-salesman-data-tab',
        'owner-spare-logs-tab',
        'owner-master-accounts-tab',
        'owner-home-tab'
    ];
    tabs.forEach(t => {
        const el = document.getElementById(t);
        if (el) el.style.display = 'none';
    });
    const selected = document.getElementById(tabId);
    if (selected) selected.style.display = 'block';

    document.querySelectorAll('.sidebar-item[data-tab]').forEach(link => {
        link.classList.toggle('active', link.getAttribute('data-tab') === tabId);
    });
    
    if (tabId === 'owner-home-tab') {
        document.body.classList.add('showroom-active');
    } else {
        document.body.classList.remove('showroom-active');
    }
    
    if (tabId === 'owner-master-accounts-tab' && typeof loadMasterAnalytics === 'function') {
        if (analyticsState.source === 'sample') {
            renderMasterAnalytics();
        } else {
            loadMasterAnalytics();
        }
    }
    
    toggleSidebar(false);
}

function populateSidebar() {
    var container = document.querySelector('.sidebar-links');
    if (!currentUser || !container) return;

    if (currentUser.role === 'Owner') {
        container.innerHTML = `
            <a href="#" class="sidebar-item active" data-tab="owner-home-tab" onclick="switchOwnerTab('owner-home-tab')">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                <span>Home Showroom</span>
            </a>
            <a href="#" class="sidebar-item" data-tab="owner-master-accounts-tab" onclick="switchOwnerTab('owner-master-accounts-tab')">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
                <span>Master Accounts</span>
            </a>
            <a href="#" class="sidebar-item" data-tab="owner-manage-employees-tab" onclick="switchOwnerTab('owner-manage-employees-tab')">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                <span>Manage Employees</span>
            </a>
            <a href="#" class="sidebar-item" data-tab="owner-finance-records-tab" onclick="switchOwnerTab('owner-finance-records-tab')">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                <span>Finance &amp; Field Records</span>
            </a>
            <a href="#" class="sidebar-item" data-tab="owner-salesman-data-tab" onclick="switchOwnerTab('owner-salesman-data-tab')">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
                <span>Salesman Data</span>
            </a>
            <a href="#" class="sidebar-item" data-tab="owner-spare-logs-tab" onclick="switchOwnerTab('owner-spare-logs-tab')">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
                <span>Spare Incharge Logs</span>
            </a>
            <a href="#" class="sidebar-item" onclick="openAccountantFromOwner()">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                <span>Accountant Books</span>
            </a>
        `;
    } else if (currentUser.role === 'Accountant') {
        container.innerHTML = `
            <a href="#" class="sidebar-item active" onclick="toggleSidebar(false);switchAcctTab('overview');"><span>Overview</span></a>
            <a href="#" class="sidebar-item" onclick="toggleSidebar(false);switchAcctTab('voucher');"><span>New Voucher</span></a>
            <a href="#" class="sidebar-item" onclick="toggleSidebar(false);switchAcctTab('daybook');"><span>Day Book</span></a>
            <a href="#" class="sidebar-item" onclick="toggleSidebar(false);switchAcctTab('cashbank');"><span>Cash &amp; Bank Book</span></a>
            <a href="#" class="sidebar-item" onclick="toggleSidebar(false);switchAcctTab('ledgers');"><span>Ledgers / Parties</span></a>
            <a href="#" class="sidebar-item" onclick="toggleSidebar(false);switchAcctTab('reports');"><span>Reports &amp; GST</span></a>
        `;
    } else {
        container.innerHTML = `<a href="#" class="sidebar-item active">My Activities</a>`;
    }
}

function openAccountantFromOwner() {
    document.body.classList.remove('showroom-active');
    toggleSidebar(false);
    switchScreen('accountant-dashboard');
}

// --- Screen Switching & Data Fetching ---
async function switchScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
    
    if (screenId === 'owner-dashboard') await renderOwnerDashboard();
    if (screenId === 'manager-dashboard') await renderManagerDashboard();
    if (screenId === 'telecaller-dashboard') await renderTelecallerDashboard();
    if (screenId === 'salesman-dashboard') await renderSalesmanDashboard();
    if (screenId === 'serviceman-dashboard') await renderServicemanDashboard();
    if (screenId === 'finance-dashboard') await renderFinanceDashboard();
    if (screenId === 'accountant-dashboard') await renderAccountantDashboard();
    if (screenId === 'spare-incharge-dashboard') await renderSpareInchargeDashboard();
}

// --- Login Logic ---
var EYE_OPEN_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
var EYE_OFF_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

function initLogin() {
    document.getElementById('login-username').value = '';
    document.getElementById('login-password').value = '';
    document.getElementById('login-error').style.display = 'none';
    var pwdField = document.getElementById('login-password');
    pwdField.setAttribute('type', 'password');
    var eyeIcon = document.getElementById('toggle-password');
    if (eyeIcon) {
        eyeIcon.innerHTML = EYE_OPEN_SVG;
        eyeIcon.setAttribute('aria-label', 'Show password');
    }
    
    var rememberCheckbox = document.getElementById('login-remember');
    if (rememberCheckbox) rememberCheckbox.checked = false;

    var savedId = localStorage.getItem('modelAutoUser');
    var savedPass = localStorage.getItem('modelAutoPass');
    if (savedId && savedPass) {
        document.getElementById('login-username').value = savedId;
        document.getElementById('login-password').value = savedPass;
        if (rememberCheckbox) rememberCheckbox.checked = true;
        
        setTimeout(() => {
            var btn = document.getElementById('login-form').querySelector('button');
            if(btn && !btn.disabled) btn.click();
        }, 100);
    }
}

// Eye toggle for password visibility
(function() {
    var toggleBtn = document.getElementById('toggle-password');
    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            var pwdField = document.getElementById('login-password');
            if (pwdField.getAttribute('type') === 'password') {
                pwdField.setAttribute('type', 'text');
                toggleBtn.innerHTML = EYE_OFF_SVG;
                toggleBtn.setAttribute('aria-label', 'Hide password');
            } else {
                pwdField.setAttribute('type', 'password');
                toggleBtn.innerHTML = EYE_OPEN_SVG;
                toggleBtn.setAttribute('aria-label', 'Show password');
            }
        });
    }
})();

// Login form handler
document.getElementById('login-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    var inputId = document.getElementById('login-username').value.trim();
    var inputPass = document.getElementById('login-password').value;
    var rememberCheckbox = document.getElementById('login-remember');
    var remember = rememberCheckbox ? rememberCheckbox.checked : false;
    
    var btn = document.getElementById('login-form').querySelector('button');
    btn.textContent = 'Logging In...';
    btn.disabled = true;
    document.getElementById('login-error').style.display = 'none';
    
    try {
        var result = await db.from('users').select('*').eq('password', inputPass);
        var users = result.data;
        var error = result.error;
        
        if (error || !users) {
            document.getElementById('login-error').style.display = 'block';
            btn.textContent = 'Log In';
            btn.disabled = false;
            return;
        }
        
        var matchedUser = null;
        for (var i = 0; i < users.length; i++) {
            if (users[i].name.toLowerCase() === inputId.toLowerCase() || users[i].phone === inputId) {
                matchedUser = users[i];
                break;
            }
        }
        
        btn.textContent = 'Log In';
        btn.disabled = false;
        
        if (!matchedUser) {
            document.getElementById('login-error').style.display = 'block';
            return;
        }
        
        currentUser = matchedUser;
        
        if (remember) {
            localStorage.setItem('modelAutoUser', inputId);
            localStorage.setItem('modelAutoPass', inputPass);
        } else {
            localStorage.removeItem('modelAutoUser');
            localStorage.removeItem('modelAutoPass');
        }
        
        populateSidebar();
        
        if (currentUser.role === 'Owner') {
            switchScreen('owner-dashboard');
            switchOwnerTab('owner-home-tab');
        }
        else if (currentUser.role === 'Manager') switchScreen('manager-dashboard');
        else if (currentUser.role === 'Telecaller') switchScreen('telecaller-dashboard');
        else if (currentUser.role === 'Salesman') switchScreen('salesman-dashboard');
        else if (currentUser.role === 'Serviceman') switchScreen('serviceman-dashboard');
        else if (currentUser.role === 'Finance') switchScreen('finance-dashboard');
        else if (currentUser.role === 'Accountant') switchScreen('accountant-dashboard');
        else if (currentUser.role === 'Spare Incharge') switchScreen('spare-incharge-dashboard');
    } catch (err) {
        document.getElementById('login-error').style.display = 'block';
        btn.textContent = 'Log In';
        btn.disabled = false;
    }
});

function logout() {
    currentUser = null;
    localStorage.removeItem('modelAutoUser');
    localStorage.removeItem('modelAutoPass');
    document.body.classList.remove('showroom-active');
    switchScreen('role-selection');
    initLogin();
}

// --- Owner Logic ---
document.getElementById('manage-users-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    var btn = e.target.querySelector('button');
    btn.disabled = true; btn.textContent = 'Saving...';
    
    var name = document.getElementById('new-user-name').value;
    var phone = document.getElementById('new-user-phone').value;
    var password = document.getElementById('new-user-password').value;
    var role = document.getElementById('new-user-role').value;
    
    await db.from('users').insert([{ name: name, phone: phone, password: password, role: role }]);
    
    e.target.reset();
    btn.disabled = false; btn.textContent = 'Add User';
    await renderOwnerDashboard();
});

const tractorModels = [
    { name: "SWARAJ 733 FE", hp: "35 HP", cc: "2734 cc", cyl: "3", rpm: "2000 RPM", lift: "1300 kgf", weight: "1735 kg", drive: "2WD", img: "images/tractors/tractor1.png" },
    { name: "SWARAJ 735 FEe", hp: "35 HP", cc: "2734 cc", cyl: "3", rpm: "2000 RPM", lift: "1000 kgf", weight: "1730 kg", drive: "2WD", img: "images/tractors/tractor2.png" },
    { name: "SWARAJ 735 FE", hp: "40 HP", cc: "2734 cc", cyl: "3", rpm: "1800 RPM", lift: "1000 kgf", weight: "1895 kg", drive: "2WD", img: "images/tractors/tractor3.png" },
    { name: "SWARAJ 735 XT", hp: "40 HP", cc: "2734 cc", cyl: "3", rpm: "2000 RPM", lift: "1200 kgf", weight: "1930 kg", drive: "4WD", img: "images/tractors/tractor4.png" },
    { name: "SWARAJ 742 XT", hp: "45 HP", cc: "3136 cc", cyl: "3", rpm: "2000 RPM", lift: "1700 kgf", weight: "2020 kg", drive: "2WD", img: "images/tractors/tractor5.png" },
    { name: "SWARAJ 834 FE", hp: "35 HP", cc: "2592 cc", cyl: "3", rpm: "2000 RPM", lift: "1000 kgf", weight: "1845 kg", drive: "2WD", img: "images/tractors/tractor6.png" },
    { name: "SWARAJ 855 FE", hp: "55 HP", cc: "3478 cc", cyl: "3", rpm: "2000 RPM", lift: "1500 kgf", weight: "2020 kg", drive: "2WD", img: "images/tractors/tractor7.png" },
    { name: "SWARAJ 843 XT", hp: "45 HP", cc: "2730 cc", cyl: "4", rpm: "2100 RPM", lift: "1200 kgf", weight: "1980 kg", drive: "2WD", img: "images/tractors/tractor8.png" },
    { name: "SWARAJ 843 XM", hp: "45 HP", cc: "2730 cc", cyl: "4", rpm: "1900 RPM", lift: "1200 kgf", weight: "1930 kg", drive: "2WD", img: "images/tractors/tractor9.png" },
    { name: "SWARAJ 855 FE 4WD", hp: "55 HP", cc: "3478 cc", cyl: "3", rpm: "2000 RPM", lift: "1500 kgf", weight: "2440 kg", drive: "4WD", img: "images/tractors/tractor10.png" },
    { name: "SWARAJ 744 FE 4WD", hp: "50 HP", cc: "3136 cc", cyl: "3", rpm: "2000 RPM", lift: "1500 kgf", weight: "2345 kg", drive: "4WD", img: "images/tractors/tractor11.png" },
    { name: "SWARAJ 744 XT", hp: "50 HP", cc: "3478 cc", cyl: "3", rpm: "2000 RPM", lift: "1700 kgf", weight: "2070 kg", drive: "2WD", img: "images/tractors/tractor12.png" },
    { name: "SWARAJ 969 FE", hp: "65 HP", cc: "3478 cc", cyl: "3", rpm: "2000 RPM", lift: "2200 kgf", weight: "2690 kg", drive: "4WD", img: "images/tractors/tractor13.png" },
    { name: "SWARAJ 963 FE", hp: "60 HP", cc: "3478 cc", cyl: "3", rpm: "2000 RPM", lift: "2200 kgf", weight: "2670 kg", drive: "4WD", img: "images/tractors/tractor14.png" },
    { name: "SWARAJ 744 FE", hp: "48 HP", cc: "3136 cc", cyl: "3", rpm: "2000 RPM", lift: "1500 kgf", weight: "1990 kg", drive: "2WD", img: "images/tractors/tractor15.png" },
    { name: "SWARAJ TARGET 630", hp: "29 HP", cc: "1331 cc", cyl: "3", rpm: "2800 RPM", lift: "980 kgf", weight: "975 kg", drive: "4WD", img: "images/tractors/tractor16.png" },
    { name: "SWARAJ 717", hp: "15 HP", cc: "870 cc", cyl: "1", rpm: "2300 RPM", lift: "780 kgf", weight: "850 kg", drive: "2WD", img: "images/tractors/tractor17.png" },
    { name: "SWARAJ 825 XM", hp: "25 HP", cc: "1538 cc", cyl: "1", rpm: "1650 RPM", lift: "1000 kgf", weight: "1330 kg", drive: "2WD", img: "images/tractors/tractor18.png" },
    { name: "SWARAJ 724 XM", hp: "25 HP", cc: "1824 cc", cyl: "2", rpm: "1800 RPM", lift: "1000 kgf", weight: "1430 kg", drive: "2WD", img: "images/tractors/tractor19.png" },
    { name: "SWARAJ 724 XM Orchard", hp: "25 HP", cc: "1824 cc", cyl: "2", rpm: "1800 RPM", lift: "1000 kgf", weight: "1430 kg", drive: "2WD", img: "images/tractors/tractor20.png" },
    { name: "SWARAJ TARGET 625 4x4", hp: "25 HP", cc: "1331 cc", cyl: "3", rpm: "2800 RPM", lift: "980 kgf", weight: "975 kg", drive: "4WD", img: "images/tractors/tractor21.png" },
    { name: "SWARAJ TARGET 625 2WD", hp: "25 HP", cc: "1331 cc", cyl: "3", rpm: "2800 RPM", lift: "980 kgf", weight: "950 kg", drive: "2WD", img: "images/tractors/tractor22.png" },
    { name: "SWARAJ 724 FE 4x4", hp: "25 HP", cc: "1824 cc", cyl: "2", rpm: "1800 RPM", lift: "1000 kgf", weight: "1450 kg", drive: "4WD", img: "images/tractors/tractor23.png" }
];

const fieldkingModels = [
    {
        name: "Fieldking Swades Combine Harvester",
        category: "Harvesting",
        hp: "102 HP",
        hpSort: 102,
        width: "2.2 m Cutter",
        elements: "Linear Thresher",
        drive: "Hydrostatic (HST)",
        weight: "Track Type",
        weightSort: 3200,
        bestFor: "Paddy, Wheat, Maize & Soybean",
        img: "images/fieldking/fk_swades_harvester.png"
    },
    {
        name: "Fieldking Track Combine (FKCH-2200)",
        category: "Harvesting",
        hp: "88–102 HP",
        hpSort: 95,
        width: "2.2 m Header",
        elements: "500–550 mm Tracks",
        drive: "≤20 kPa Low Pressure",
        weight: "350 mm Clearance",
        weightSort: 3000,
        bestFor: "Wet, Muddy & Multi-Crop Fields",
        img: "images/fieldking/fk_track_harvester.png"
    },
    {
        name: "Fieldking Termivator Gold Rotary Tiller",
        category: "Tillage",
        hp: "40–70 HP",
        hpSort: 70,
        width: "150–225 cm",
        elements: "36–54 Boron Blades",
        drive: "Semi-Auto Dual Speed",
        weight: "465–555 kg",
        weightSort: 555,
        bestFor: "Deep Seedbed & Oil-Bath Duty",
        img: "images/fieldking/fk_terminator_gold.png"
    },
    {
        name: "Fieldking Maxx Gold Rotary Tiller",
        category: "Tillage",
        hp: "35–60 HP",
        hpSort: 60,
        width: "125–200 cm",
        elements: "30–48 Boron Blades",
        drive: "Multi Dual-Speed Gear",
        weight: "375–465 kg",
        weightSort: 465,
        bestFor: "Fuel-Efficient Helical Tillage",
        img: "images/fieldking/fk_maxx_gold.png"
    },
    {
        name: "Fieldking Rotary Disc Harrow (7 Disc)",
        category: "Tillage",
        hp: "45–75 HP",
        hpSort: 75,
        width: "7 Disc Setup",
        elements: "24\" Boron Steel Discs",
        drive: "PTO Gear Drive",
        weight: "Heavy-Duty Frame",
        weightSort: 620,
        bestFor: "Dry Clod Breaking & Paddy Puddling",
        img: "images/fieldking/fk_rotary_disc_harrow.png"
    },
    {
        name: "Fieldking Hydraulic Reversible MB Plough",
        category: "Tillage",
        hp: "45–75 HP",
        hpSort: 75,
        width: "700–1300 mm",
        elements: "2 Bottom / Furrows",
        drive: "Double-Act. Hydraulic",
        weight: "415–590 kg",
        weightSort: 590,
        bestFor: "Deep Inversion & Hard Black Soil",
        img: "images/fieldking/fk_mb_plough.png"
    },
    {
        name: "Fieldking Square Baler (FKSB-511)",
        category: "Post-Harvest",
        hp: "35–50 HP",
        hpSort: 50,
        width: "1850 mm Pickup",
        elements: "2 Knotters",
        drive: "540 RPM PTO",
        weight: "1330 kg",
        weightSort: 1330,
        bestFor: "460×360 mm Rectangular Straw Bales",
        img: "images/fieldking/fk_square_baler.png"
    },
    {
        name: "Fieldking Rigid Cultivator (9 Tyne)",
        category: "Tillage",
        hp: "40–55 HP",
        hpSort: 55,
        width: "1828 mm",
        elements: "9 Bolted Shovels",
        drive: "Cat-II 3-Point Hitch",
        weight: "190–240 kg",
        weightSort: 240,
        bestFor: "Primary Soil Loosening & Hard Soil",
        img: "images/fieldking/fk_rigid_cultivator.png"
    },
    {
        name: "Fieldking Duckfoot Cultivator (9 Tyne)",
        category: "Tillage",
        hp: "40–55 HP",
        hpSort: 55,
        width: "1828 mm",
        elements: "9 Duckfoot Sweeps",
        drive: "Cat-II 3-Point Hitch",
        weight: "190–240 kg",
        weightSort: 240,
        bestFor: "Broad-Share Weed Cutting & Stirring",
        img: "images/fieldking/fk_duckfoot_cultivator.png"
    },
    {
        name: "Fieldking Mini Round Baler (FKMRB-0850)",
        category: "Post-Harvest",
        hp: "30+ HP",
        hpSort: 30,
        width: "70 cm Pickup",
        elements: "60–100 Bales/Hr",
        drive: "540 RPM PTO (Jute)",
        weight: "450 kg",
        weightSort: 450,
        bestFor: "15–25 kg Compact Paddy Straw Bales",
        img: "images/fieldking/fk_round_baler.png"
    }
];

var showroomState = {
    brand: 'swaraj',
    search: '',
    filter: 'all',
    sort: 'hp-desc',
    view: 'grid',
    bound: false
};

function getTractorDrive(tractor) {
    if (tractor && tractor.drive) return tractor.drive;
    var n = String((tractor && tractor.name) || '').toLowerCase();
    return (n.includes('4wd') || n.includes('4x4')) ? '4WD' : '2WD';
}

function updateShowroomBrandChrome() {
    var isFk = showroomState.brand === 'fieldking';
    var swBtn = document.getElementById('sr-brand-swaraj');
    var fkBtn = document.getElementById('sr-brand-fieldking');
    if (swBtn) { swBtn.classList.toggle('active', !isFk); swBtn.setAttribute('aria-selected', String(!isFk)); }
    if (fkBtn) { fkBtn.classList.toggle('active', isFk); fkBtn.setAttribute('aria-selected', String(isFk)); }

    var kicker = document.getElementById('sr-hero-kicker');
    var title = document.getElementById('sr-hero-title');
    var sub = document.getElementById('sr-hero-sub');
    var metrics = document.getElementById('sr-hero-metrics');
    var spTag = document.getElementById('sr-spotlight-tag');
    var spImg = document.getElementById('sr-spotlight-img');
    var spName = document.getElementById('sr-spotlight-name');
    var spSpec = document.getElementById('sr-spotlight-spec');
    var searchEl = document.getElementById('sr-search');
    var chipsWrap = document.getElementById('sr-filter-chips');
    var sortEl = document.getElementById('sr-sort');

    if (isFk) {
        if (kicker) kicker.innerHTML = '<span class="kicker-dot" style="background:#F97316;box-shadow:0 0 0 4px rgba(249,115,22,0.28);"></span>Authorized Fieldking Dealership &bull; Gondia';
        if (title) title.innerHTML = 'Fieldking Farm<br>Implements.';
        if (sub) sub.textContent = 'Explore all 10 official Fieldking implements — rotary tillers, cultivators, ploughs, balers, and multi-crop track combine harvesters.';
        if (metrics) metrics.innerHTML =
            '<div class="sr-metric"><span class="sr-metric-num">' + fieldkingModels.length + '</span><span class="sr-metric-lbl">Products</span></div>' +
            '<div class="sr-metric-div"></div>' +
            '<div class="sr-metric"><span class="sr-metric-num">30–102 HP</span><span class="sr-metric-lbl">Power Range</span></div>' +
            '<div class="sr-metric-div"></div>' +
            '<div class="sr-metric"><span class="sr-metric-num">3</span><span class="sr-metric-lbl">Categories</span></div>';
        if (spTag) { spTag.textContent = 'FLAGSHIP • 102 HP'; spTag.style.background = '#EA580C'; }
        if (spImg) { spImg.src = 'images/fieldking/fk_swades_harvester.png'; spImg.alt = 'Fieldking Swades Combine Harvester'; }
        if (spName) spName.textContent = 'Swades Combine Harvester';
        if (spSpec) spSpec.textContent = '2.2 m Cutter • HST • 1400 L Tank';
        if (searchEl) searchEl.placeholder = 'Search implement (e.g. Maxx, Baler, Plough, Swades)...';
        if (chipsWrap) {
            chipsWrap.innerHTML =
                '<button type="button" class="sr-chip fk-active" data-filter="all">All</button>' +
                '<button type="button" class="sr-chip" data-filter="Tillage">Tillage</button>' +
                '<button type="button" class="sr-chip" data-filter="Harvesting">Harvesting</button>' +
                '<button type="button" class="sr-chip" data-filter="Post-Harvest">Post-Harvest</button>';
        }
        if (sortEl) {
            sortEl.innerHTML =
                '<option value="hp-desc">Power: High &rarr; Low</option>' +
                '<option value="hp-asc">Power: Low &rarr; High</option>' +
                '<option value="weight-desc">Weight</option>';
        }
    } else {
        if (kicker) kicker.innerHTML = '<span class="kicker-dot"></span>Authorized Swaraj Dealership &bull; Gondia';
        if (title) title.innerHTML = 'The Complete<br>Swaraj Lineup.';
        if (sub) sub.textContent = 'Browse, filter, and compare all 23 tractors — from agile 15 HP orchard specialists to 65 HP flagship workhorses.';
        if (metrics) metrics.innerHTML =
            '<div class="sr-metric"><span class="sr-metric-num">' + tractorModels.length + '</span><span class="sr-metric-lbl">Models</span></div>' +
            '<div class="sr-metric-div"></div>' +
            '<div class="sr-metric"><span class="sr-metric-num">15–65 HP</span><span class="sr-metric-lbl">Power Range</span></div>' +
            '<div class="sr-metric-div"></div>' +
            '<div class="sr-metric"><span class="sr-metric-num">4WD / 2WD</span><span class="sr-metric-lbl">Drivetrains</span></div>';
        if (spTag) { spTag.textContent = 'FLAGSHIP • 65 HP'; spTag.style.background = ''; }
        if (spImg) { spImg.src = 'images/tractors/tractor13.png'; spImg.alt = 'Swaraj 969 FE'; }
        if (spName) spName.textContent = 'Swaraj 969 FE';
        if (spSpec) spSpec.textContent = '3478 cc • 2200 kgf Lift • 3 Cyl';
        if (searchEl) searchEl.placeholder = 'Search model (e.g. 744, XT, Target, 4WD)...';
        if (chipsWrap) {
            chipsWrap.innerHTML =
                '<button type="button" class="sr-chip active" data-filter="all">All</button>' +
                '<button type="button" class="sr-chip" data-filter="compact">Compact (&le;29 HP)</button>' +
                '<button type="button" class="sr-chip" data-filter="utility">Utility (35–45 HP)</button>' +
                '<button type="button" class="sr-chip" data-filter="heavy">Heavy Duty (48+ HP)</button>' +
                '<button type="button" class="sr-chip" data-filter="4wd">4WD / 4x4</button>';
        }
        if (sortEl) {
            sortEl.innerHTML =
                '<option value="hp-desc">HP: High &rarr; Low</option>' +
                '<option value="hp-asc">HP: Low &rarr; High</option>' +
                '<option value="lift-desc">Lift Capacity</option>' +
                '<option value="weight-desc">Weight</option>';
        }
    }
    bindFilterChipClicks();
}

function bindFilterChipClicks() {
    var isFk = showroomState.brand === 'fieldking';
    document.querySelectorAll('#sr-filter-chips .sr-chip').forEach(function(chip) {
        chip.addEventListener('click', function() {
            document.querySelectorAll('#sr-filter-chips .sr-chip').forEach(function(c) {
                c.classList.remove('active', 'fk-active');
            });
            chip.classList.add(isFk ? 'fk-active' : 'active');
            showroomState.filter = chip.getAttribute('data-filter');
            renderTractors();
        });
    });
}

function setShowroomBrand(brand) {
    showroomState.brand = brand === 'fieldking' ? 'fieldking' : 'swaraj';
    showroomState.search = '';
    showroomState.filter = 'all';
    showroomState.sort = 'hp-desc';
    var searchEl = document.getElementById('sr-search');
    if (searchEl) searchEl.value = '';
    updateShowroomBrandChrome();
    renderTractors();
}

function bindShowroomControls() {
    if (showroomState.bound) return;
    showroomState.bound = true;

    var swBtn = document.getElementById('sr-brand-swaraj');
    var fkBtn = document.getElementById('sr-brand-fieldking');
    if (swBtn) swBtn.addEventListener('click', function() { setShowroomBrand('swaraj'); });
    if (fkBtn) fkBtn.addEventListener('click', function() { setShowroomBrand('fieldking'); });

    var searchEl = document.getElementById('sr-search');
    if (searchEl) {
        searchEl.addEventListener('input', function() {
            showroomState.search = searchEl.value.trim().toLowerCase();
            renderTractors();
        });
    }

    bindFilterChipClicks();

    var sortEl = document.getElementById('sr-sort');
    if (sortEl) {
        sortEl.addEventListener('change', function() {
            showroomState.sort = sortEl.value;
            renderTractors();
        });
    }

    var gridBtn = document.getElementById('sr-view-grid');
    var zigBtn = document.getElementById('sr-view-zigzag');
    if (gridBtn && zigBtn) {
        gridBtn.addEventListener('click', function() {
            showroomState.view = 'grid';
            gridBtn.classList.add('active');
            zigBtn.classList.remove('active');
            renderTractors();
        });
        zigBtn.addEventListener('click', function() {
            showroomState.view = 'zigzag';
            zigBtn.classList.add('active');
            gridBtn.classList.remove('active');
            renderTractors();
        });
    }

    var spotlight = document.getElementById('sr-flagship-spotlight');
    if (spotlight) {
        var openFlagship = function() {
            if (showroomState.brand === 'fieldking') {
                openImplementModalByData(fieldkingModels[0]);
            } else {
                var flagship = tractorModels.find(function(t) { return t.name === 'SWARAJ 969 FE'; }) || tractorModels[0];
                if (flagship) openTractorModalByData(flagship);
            }
        };
        spotlight.addEventListener('click', openFlagship);
        spotlight.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFlagship(); }
        });
    }
}

function resetShowroomFilters() {
    showroomState.search = '';
    showroomState.filter = 'all';
    showroomState.sort = 'hp-desc';
    var searchEl = document.getElementById('sr-search');
    if (searchEl) searchEl.value = '';
    var sortEl = document.getElementById('sr-sort');
    if (sortEl) sortEl.value = 'hp-desc';
    var isFk = showroomState.brand === 'fieldking';
    document.querySelectorAll('#sr-filter-chips .sr-chip').forEach(function(c) {
        var isAll = c.getAttribute('data-filter') === 'all';
        c.classList.remove('active', 'fk-active');
        if (isAll) c.classList.add(isFk ? 'fk-active' : 'active');
    });
    renderTractors();
}

function renderFieldkingGrid(grid) {
    var filtered = fieldkingModels.filter(function(item) {
        if (showroomState.filter !== 'all' && item.category !== showroomState.filter) return false;
        if (showroomState.search) {
            var hay = (item.name + ' ' + item.category + ' ' + item.hp + ' ' + item.bestFor + ' ' + item.elements).toLowerCase();
            if (!hay.includes(showroomState.search)) return false;
        }
        return true;
    });

    filtered.sort(function(a, b) {
        if (showroomState.sort === 'hp-asc') return a.hpSort - b.hpSort;
        if (showroomState.sort === 'weight-desc') return b.weightSort - a.weightSort;
        return b.hpSort - a.hpSort;
    });

    var resText = document.getElementById('sr-results-text');
    if (resText) resText.textContent = 'Showing ' + filtered.length + ' of ' + fieldkingModels.length + ' Fieldking implements';

    grid.innerHTML = '';
    grid.className = showroomState.view === 'zigzag' ? 'tractor-zigzag' : 'tractor-grid-modern';

    if (filtered.length === 0) {
        grid.innerHTML = '<div class="sr-empty"><h3>No matching implements</h3><p>Try a different keyword or reset your category filter.</p><button type="button" class="btn primary-btn" onclick="resetShowroomFilters()">Reset Filters</button></div>';
        return;
    }

    filtered.forEach(function(item, index) {
        var card = document.createElement('div');
        card.className = 'sr-card fk-card' + (showroomState.view === 'zigzag' ? (index % 2 === 0 ? ' zigzag-left' : ' zigzag-right') : '');
        card.innerHTML =
            '<div class="sr-card-stage">' +
                '<div class="sr-card-badges">' +
                    '<span class="sr-badge-hp fk-hp">' + item.hp + '</span>' +
                    '<span class="sr-badge-drive fk-cat">' + item.category + '</span>' +
                '</div>' +
                '<img src="' + item.img + '" alt="' + item.name + '" class="sr-card-img" loading="lazy">' +
            '</div>' +
            '<div class="sr-card-body">' +
                '<h3 class="sr-card-title">' + item.name + '</h3>' +
                '<div class="sr-mini-specs">' +
                    '<div class="sr-spec-cell"><span class="sr-spec-k">Width / Size</span><span class="sr-spec-v">' + item.width + '</span></div>' +
                    '<div class="sr-spec-cell"><span class="sr-spec-k">Key Build</span><span class="sr-spec-v">' + item.elements + '</span></div>' +
                    '<div class="sr-spec-cell"><span class="sr-spec-k">Mechanism</span><span class="sr-spec-v">' + item.drive + '</span></div>' +
                    '<div class="sr-spec-cell"><span class="sr-spec-k">Weight</span><span class="sr-spec-v">' + item.weight + '</span></div>' +
                '</div>' +
                '<div class="sr-card-foot">' +
                    '<span class="sr-card-rpm">' + item.category + '</span>' +
                    '<span>View Specs &rarr;</span>' +
                '</div>' +
            '</div>';
        card.onclick = function() { openImplementModalByData(item); };
        grid.appendChild(card);
    });
}

function renderTractors() {
    bindShowroomControls();
    const grid = document.getElementById('tractor-grid');
    if (!grid) return;

    var swCount = document.getElementById('sr-count-swaraj');
    var fkCount = document.getElementById('sr-count-fieldking');
    if (swCount) swCount.textContent = String(tractorModels.length);
    if (fkCount) fkCount.textContent = String(fieldkingModels.length);

    if (showroomState.brand === 'fieldking') {
        renderFieldkingGrid(grid);
        return;
    }

    var statCount = document.getElementById('sr-stat-count');
    if (statCount) statCount.textContent = String(tractorModels.length);

    var filtered = tractorModels.filter(function(t) {
        var hp = parseInt(t.hp, 10) || 0;
        var drive = getTractorDrive(t);
        if (showroomState.filter === 'compact' && hp > 29) return false;
        if (showroomState.filter === 'utility' && (hp < 35 || hp > 45)) return false;
        if (showroomState.filter === 'heavy' && hp < 48) return false;
        if (showroomState.filter === '4wd' && drive !== '4WD') return false;
        if (showroomState.search) {
            var hay = (t.name + ' ' + t.hp + ' ' + t.cc + ' ' + drive).toLowerCase();
            if (!hay.includes(showroomState.search)) return false;
        }
        return true;
    });

    filtered.sort(function(a, b) {
        if (showroomState.sort === 'hp-asc') return (parseInt(a.hp, 10) || 0) - (parseInt(b.hp, 10) || 0);
        if (showroomState.sort === 'lift-desc') return (parseInt(b.lift, 10) || 0) - (parseInt(a.lift, 10) || 0);
        if (showroomState.sort === 'weight-desc') return (parseInt(b.weight, 10) || 0) - (parseInt(a.weight, 10) || 0);
        return (parseInt(b.hp, 10) || 0) - (parseInt(a.hp, 10) || 0);
    });

    var resText = document.getElementById('sr-results-text');
    if (resText) {
        resText.textContent = 'Showing ' + filtered.length + ' of ' + tractorModels.length + ' models';
    }

    grid.innerHTML = '';
    grid.className = showroomState.view === 'zigzag' ? 'tractor-zigzag' : 'tractor-grid-modern';

    if (filtered.length === 0) {
        grid.innerHTML = '<div class="sr-empty"><h3>No matching tractors</h3><p>Try a different model name or clear your active filters.</p><button type="button" class="btn primary-btn" onclick="resetShowroomFilters()">Reset Filters</button></div>';
        return;
    }

    filtered.forEach(function(tractor, index) {
        var drive = getTractorDrive(tractor);
        var card = document.createElement('div');
        card.className = 'sr-card' + (showroomState.view === 'zigzag' ? (index % 2 === 0 ? ' zigzag-left' : ' zigzag-right') : '');
        card.innerHTML =
            '<div class="sr-card-stage">' +
                '<div class="sr-card-badges">' +
                    '<span class="sr-badge-hp">' + tractor.hp + '</span>' +
                    '<span class="sr-badge-drive' + (drive === '4WD' ? ' is-4wd' : '') + '">' + drive + '</span>' +
                '</div>' +
                '<img src="' + tractor.img + '" alt="' + tractor.name + '" class="sr-card-img" loading="lazy">' +
            '</div>' +
            '<div class="sr-card-body">' +
                '<h3 class="sr-card-title">' + tractor.name + '</h3>' +
                '<div class="sr-mini-specs">' +
                    '<div class="sr-spec-cell"><span class="sr-spec-k">Engine</span><span class="sr-spec-v">' + tractor.cc + '</span></div>' +
                    '<div class="sr-spec-cell"><span class="sr-spec-k">Cylinders</span><span class="sr-spec-v">' + tractor.cyl + ' Cyl</span></div>' +
                    '<div class="sr-spec-cell"><span class="sr-spec-k">Lifting</span><span class="sr-spec-v">' + tractor.lift + '</span></div>' +
                    '<div class="sr-spec-cell"><span class="sr-spec-k">Weight</span><span class="sr-spec-v">' + tractor.weight + '</span></div>' +
                '</div>' +
                '<div class="sr-card-foot">' +
                    '<span class="sr-card-rpm">' + tractor.rpm + '</span>' +
                    '<span>View Specs &rarr;</span>' +
                '</div>' +
            '</div>';
        card.onclick = function() { openTractorModalByData(tractor); };
        grid.appendChild(card);
    });
}

const FIELDKING_COMPETITORS = {
    "Fieldking Swades Combine Harvester": {
        customerVerdict: "Fieldking Swades (102 HP) pairs wide rubber crawler tracks, a 2.2 m cutter bar, and Hydrostatic (HST) drive with a huge 1400 L grain tank — built for fast, low-sinking paddy & multi-crop harvesting.",
        ownerVerdict: "Strong value in the 102 HP track harvester segment. Shaktiman Paddy Master & Kartar/Preet track harvesters are trusted locally for spare availability; Mahindra dominates tractor-mounted combines.",
        rivals: [
            { brand: "Mahindra", model: "Arjun 605 Multi-Crop Harvester", hp: "57–60 HP", width: "Tractor-Mounted", build: "Wheel / Track Mount", weight: "Tractor Dependent",
              ownerPros: ["Lower cost if buyer already owns a 57+ HP tractor", "Strong Mahindra service & finance ecosystem", "Works in dry & wet multi-crop fields"],
              ownerCons: ["Slower output vs dedicated 102 HP Swades HST", "Ties up the main tractor during peak harvest"],
              customerPros: ["Uses an existing Mahindra tractor chassis"],
              customerCons: ["Far less dedicated power than 102 HP Swades", "Locks up your tractor during peak harvest season", "Slower field coverage & smaller grain tank capacity", "Less effortless than self-propelled Hydrostatic (HST) tracks"] },
            { brand: "Shaktiman", model: "Paddy Master 3776", hp: "76–88 HP", width: "2.0–2.2 m Cutter", build: "Rubber Crawler Tracks", weight: "Track Type",
              ownerPros: ["Specialized for muddy/waterlogged paddy", "Strong Gujarat/Maharashtra dealer backing", "Reliable threshing drum design"],
              ownerCons: ["Higher price & less power than 102 HP Swades", "Primarily paddy-focused vs multi-crop Swades"],
              customerPros: ["Built specifically for muddy paddy fields"],
              customerCons: ["Lower engine power headroom than 102 HP Swades", "Higher upfront cost for specialized paddy setup", "Less flexible across wheat, maize & soybean crops", "Smaller grain hopper forces more unloading stops"] },
            { brand: "Preet / Kartar", model: "Track Multi-Crop Combine", hp: "75–100 HP", width: "2.0–2.2 m Cutter", build: "Multi-Crop Track", weight: "Track Type",
              ownerPros: ["Established Indian combine harvester brands", "Good rural mechanic familiarity", "Wide spares availability across regions"],
              ownerCons: ["Heavier design & older controls on base trims", "Less refined HST ergonomics than Swades"],
              customerPros: ["Familiar conventional combine layout"],
              customerCons: ["Older mechanical controls vs Swades smooth HST", "Heavier build compacts soft paddy soil more", "More frequent routine belt & bearing adjustments", "Higher downtime risk during tight harvest windows"] }
        ]
    },
    "Fieldking Track Combine (FKCH-2200)": {
        customerVerdict: "FKCH-2200 delivers ≤20 kPa ultra-low ground pressure, 500–550 mm wide tracks, and 350 mm arched ground clearance so you keep harvesting smoothly in deep wet mud.",
        ownerVerdict: "Competitive 88–102 HP track harvester priced well below imported brands. Compare honestly against Shaktiman Paddy Master & Mahindra multi-crop harvesters on local spares & service turnaround.",
        rivals: [
            { brand: "Mahindra", model: "Multi-Crop Combine", hp: "57–75 HP", width: "Tractor-Mounted", build: "Multi-Crop Drum", weight: "Tractor Dependent",
              ownerPros: ["Easy Mahindra financing & dealer reach", "Good multi-crop grain cleaning", "Accessible servicing network"],
              ownerCons: ["Less flotation in deep waterlogged fields", "Lower throughput than dedicated FKCH-2200"],
              customerPros: ["Wide Mahindra dealer footprint"],
              customerCons: ["Cannot match FKCH-2200’s ≤20 kPa wide-track mud flotation", "Lower hourly acreage than a 2.2 m track combine", "Requires a dedicated high-HP tractor attached", "More grain loss in heavily lodged wet paddy"] },
            { brand: "Shaktiman", model: "Paddy Master 3776", hp: "76–88 HP", width: "2.0–2.2 m Cutter", build: "Crawler Track", weight: "Track Type",
              ownerPros: ["Strong paddy performance & reliability", "Trusted national implement brand", "Well-designed mud traction"],
              ownerCons: ["Limited multi-crop flexibility on base trim", "Spares can be pricier"],
              customerPros: ["Good wet-field crawler traction"],
              customerCons: ["Less power ceiling than FKCH-2200’s 88–102 HP range", "Higher ownership & spare-parts cost", "Tighter crop versatility outside paddy", "Lower arched ground clearance on bund crossings"] },
            { brand: "Dasmesh / Sonalika", model: "Multi-Crop Track Combine", hp: "80–100 HP", width: "2.0–2.2 m Cutter", build: "Heavy Steel Track", weight: "Track Type",
              ownerPros: ["Competitive pricing & rugged frame", "Good local Punjab/Central India spares", "Proven harvesting output"],
              ownerCons: ["Bulkier chassis & higher fuel consumption", "Less polished operator ergonomics"],
              customerPros: ["Rugged traditional sheet-metal frame"],
              customerCons: ["Higher ground pressure sinks more in deep mud", "Slightly thirstier fuel burn per acre harvested", "More operator vibration over 10-hour shifts", "Less modern compact maneuverability than FKCH-2200"] }
        ]
    },
    "Fieldking Termivator Gold Rotary Tiller": {
        customerVerdict: "Termivator Gold combines Boron Steel blades (36–54), a semi-automatic dual-speed gearbox with lever shift, and heavy oil-bath gear drive for longer life and finer seedbeds.",
        ownerVerdict: "Top-tier rival to Shaktiman Champion & Mahindra Gyrovator ZLX+. Shaktiman holds stronger brand recall in Maharashtra, so demo Fieldking’s lever-shift gearbox & heavy 465–555 kg build side by side.",
        rivals: [
            { brand: "Mahindra", model: "Gyrovator ZLX+ (5–7 ft)", hp: "40–65 HP", width: "150–205 cm", build: "36–54 Blades", weight: "380–430 kg",
              ownerPros: ["Strong Mahindra warranty & finance tie-ups", "Lighter weight eases tractor load", "Popular resale with Mahindra owners"],
              ownerCons: ["Lighter 380–430 kg vs Termivator 465–555 kg", "Higher brand markup on some variants"],
              customerPros: ["Widely sold at Mahindra tractor outlets"],
              customerCons: ["Lighter body (380–430 kg) skips more on hard black soil", "Lacks Fieldking’s heavy 465–555 kg soil penetration", "Fewer heavy-duty dual-speed lever-shift features", "Higher sticker price on comparable ZLX+ sizes"] },
            { brand: "Shaktiman", model: "Champion / U-Series", hp: "45–70 HP", width: "150–210 cm", build: "36–54 Boron Blades", weight: "440–540 kg",
              ownerPros: ["Market leader with huge resale demand", "Excellent boron blade & oil-bath durability", "Parts available in almost every town"],
              ownerCons: ["Usually ₹10k–₹20k pricier than Fieldking", "Longer waiting periods in peak season"],
              customerPros: ["Established national rotavator name"],
              customerCons: ["Higher purchase price than Termivator Gold", "Peak-season delivery waitlists in Gondia region", "No decisive tillage depth advantage over Fieldking", "Brand premium increases replacement part prices"] },
            { brand: "Field Gem / GeM-Spec", model: "Heavy Multi-Speed Rotavator", hp: "40–65 HP", width: "150–210 cm", build: "36–54 Blades", weight: "400–480 kg",
              ownerPros: ["Competitive tender/subsidy pricing on GeM", "Standard FMTTI-tested build options", "Good budget choice for institutional buyers"],
              ownerCons: ["Weaker private dealership service network", "Lower resale & gearbox refinement vs Fieldking"],
              customerPros: ["Low tender-focused entry pricing"],
              customerCons: ["Limited local dealer after-sales support & warranty speed", "Lighter steel & seal quality in wet puddling conditions", "Weaker resale value compared to Fieldking Gold", "Less refined gearbox noise and oil-bath sealing"] }
        ]
    },
    "Fieldking Maxx Gold Rotary Tiller": {
        customerVerdict: "Maxx Gold is engineered for fuel efficiency — helical Boron Steel blade layout cuts tractor load while delivering crisp 7-inch deep pulverization with a multi-speed gear drive.",
        ownerVerdict: "Direct head-to-head with Mahindra Gyrovator ZLX & Shaktiman Regular/Semi Champion. Emphasize Fieldking’s helical blade spacing, oil-bath gears, and competitive dealership pricing.",
        rivals: [
            { brand: "Mahindra", model: "Gyrovator ZLX (4–6.5 ft)", hp: "35–60 HP", width: "125–205 cm", build: "30–54 Blades", weight: "320–420 kg",
              ownerPros: ["Lightweight & very frugal on diesel", "Backed by Mahindra’s dealer footprint", "Easy bundled tractor+implement loans"],
              ownerCons: ["Lighter 320–420 kg vs Maxx Gold 375–465 kg", "Less aggressive in tough dry stubble"],
              customerPros: ["Easy financing with Mahindra tractors"],
              customerCons: ["Lighter frame bounces more in tough hard-pan soil", "Lower soil weight penetration vs Maxx Gold", "Higher branded spare-part costs", "Standard blade layout puts slightly more kickback on hard soil"] },
            { brand: "Shaktiman", model: "Regular / Semi Champion", hp: "35–60 HP", width: "125–200 cm", build: "30–48 Boron Blades", weight: "365–455 kg",
              ownerPros: ["Best-in-class rural resale & recognition", "Proven multi-speed reliability", "Universal blade/seal availability"],
              ownerCons: ["Noticeably higher price vs Maxx Gold", "Higher OEM parts cost"],
              customerPros: ["Well-known rotavator brand"],
              customerCons: ["Costs more upfront without deeper 7\" tillage gain", "Costlier branded replacement blades & gears", "Higher peak-season stock wait times", "Little real-world diesel savings vs Maxx Gold helical rotor"] },
            { brand: "Field Gem / GeM-Spec", model: "Standard Rotary Tiller", hp: "35–55 HP", width: "125–180 cm", build: "30–42 Blades", weight: "330–400 kg",
              ownerPros: ["Budget-friendly subsidy/GeM compliance", "Meets basic BIS/Q-ID specifications", "Simple parts for light soil"],
              ownerCons: ["Shorter seal/bearing life in heavy mud", "Minimal after-sales network locally"],
              customerPros: ["Low initial price tag"],
              customerCons: ["Higher risk of side-gear oil leaks in wet paddy fields", "Shorter blade & bearing life on stony terrain", "Poor resale value & limited local spare stock", "Higher vibration stresses tractor PTO shaft"] }
        ]
    },
    "Fieldking Rotary Disc Harrow (7 Disc)": {
        customerVerdict: "Fieldking’s PTO-driven Rotary Disc Harrow uses 7 heavy-duty 24\" boron steel discs in an oil-bath gear drive — crushing stubborn clods and puddling wet paddy far faster than pulled harrows.",
        ownerVerdict: "Few rivals match a true PTO-driven 7-disc rotary harrow locally. Compare honestly against Shaktiman Power Harrow & Mahindra standard trailed disc harrows.",
        rivals: [
            { brand: "Mahindra", model: "Mounted / Trailed Disc Harrow", hp: "45–70 HP", width: "12–16 Disc (Pulled)", build: "Non-PTO Passive Discs", weight: "400–550 kg",
              ownerPros: ["Simple no-gearbox design with low upkeep", "Good for large open dry fields", "Strong Mahindra dealer availability"],
              ownerCons: ["Requires more tractor drawbar pull & extra passes", "Cannot match active PTO clod-chopping or puddling"],
              customerPros: ["Simple pulled frame with no PTO shaft"],
              customerCons: ["Needs 2–3 extra passes on stubborn clods vs PTO Fieldking", "Burns more diesel via wheel-slip drag in wet fields", "Weaker paddy puddling & residue mixing", "Less compact turning at field corners"] },
            { brand: "Shaktiman", model: "Power Harrow", hp: "45–65 HP", width: "1.5–2.0 m", build: "Vertical Counter-Tines", weight: "500–650 kg",
              ownerPros: ["Preserves deep soil moisture without inverting", "Excellent fine seedbed finish", "Strong engineering & warranty"],
              ownerCons: ["Costs significantly more than rotary disc harrow", "Slower in heavy paddy mud & root trash"],
              customerPros: ["Fine dry seedbed leveling finish"],
              customerCons: ["Much higher purchase & blade-set price", "Less effective at slicing tough wet stubble & mud", "Higher PTO power demand on rocky soil", "Specialized vertical-gearbox spares cost more"] },
            { brand: "Local / GeM-Spec", model: "Passive Disc Harrow", hp: "45–65 HP", width: "6–14 Disc", build: "Standard Carbon Discs", weight: "380–520 kg",
              ownerPros: ["Lower upfront cost for simple dry farms", "Easy local welding/repairs", "Widely available under subsidy schemes"],
              ownerCons: ["No PTO-powered active rotation", "Softer discs wear out faster than boron steel"],
              customerPros: ["Lower initial purchase cost"],
              customerCons: ["Lacks active PTO cutting & puddling efficiency", "Standard steel discs dull & chip faster than boron steel", "Weak bearing sealing causes rapid wear in wet mud", "Poor resale value & zero factory precision balancing"] }
        ]
    },
    "Fieldking Hydraulic Reversible MB Plough": {
        customerVerdict: "Fieldking’s 2-Bottom Hydraulic Reversible MB Plough flips smoothly via a double-acting hydraulic cylinder, cutting hard black soil cleanly with wear-resistant share points and high trash clearance.",
        ownerVerdict: "Strong rival to Mahindra Dharti Mitra & Shaktiman 2-Bottom Reversible MB Plough. Emphasize Fieldking’s heavy 415–590 kg frame, turnover axle strength, and competitive Gondia pricing.",
        rivals: [
            { brand: "Mahindra", model: "Dharti Mitra 2-Bottom MB Plough", hp: "42–60 HP", width: "600–1000 mm", build: "2 Furrow Reversible", weight: "350–450 kg",
              ownerPros: ["Lighter 42+ HP compatibility", "Easy bundled finance & dealer support", "Reliable wear-resistant mouldboards"],
              ownerCons: ["Lighter frame than Fieldking Maxx heavy variant", "Narrower maximum working width"],
              customerPros: ["Works well on 42–50 HP tractors"],
              customerCons: ["Lighter frame penetrates less in baked black cotton soil", "Narrower furrow coverage slows acres-per-day output", "Smaller hydraulic turnover clearance for heavy trash", "Higher branded spare share-point costs"] },
            { brand: "Shaktiman", model: "2-Bottom Reversible MB Plough", hp: "50–75 HP", width: "700–1200 mm", build: "2 Furrow Hydraulic", weight: "430–560 kg",
              ownerPros: ["Very strong structural frame & resale", "Smooth hydraulic flip mechanism", "Trusted nationwide parts supply"],
              ownerCons: ["Higher price tag than Fieldking", "Needs minimum 50+ HP for peak performance"],
              customerPros: ["Heavy-duty hydraulic flip frame"],
              customerCons: ["Higher purchase price than Fieldking MB Plough", "Requires pricier shares & replacement wear plates", "Slightly heavier on 45 HP tractors during turns", "Longer delivery wait during pre-monsoon season"] },
            { brand: "Field Gem / GeM-Spec", model: "2-Bottom Hydraulic Plough", hp: "45–65 HP", width: "650–1000 mm", build: "2 Furrow Mild/Carbon", weight: "360–460 kg",
              ownerPros: ["Lower tender/subsidy entry price", "Simple standard reversible mechanism", "Adequate for light-to-medium soils"],
              ownerCons: ["Lower weld & steel quality on tough black soil", "Higher risk of cylinder seal leaks & bending"],
              customerPros: ["Low initial price under basic budgets"],
              customerCons: ["Thinner frame risks bending on buried roots & hard soil", "Cheaper hydraulic hoses/seals leak more often", "Lower-grade share points wear down twice as fast", "Weak warranty & local parts availability"] }
        ]
    },
    "Fieldking Rigid Cultivator (9 Tyne)": {
        customerVerdict: "Fieldking’s 9-Tyne Rigid Cultivator is built with a rigid box-section frame and EN-45 forged reversible shovels — delivering straight-line tracking and durability in tough hard soil.",
        ownerVerdict: "Cultivators are price-sensitive against local fabricators. Lean on Fieldking’s EN-45 steel, uniform bolt-on geometry, brand warranty, and easy subsidy/GeM compliance.",
        rivals: [
            { brand: "Mahindra", model: "9-Tyne Rigid Cultivator", hp: "35–50 HP", width: "~1800 mm", build: "9 Rigid Tynes", weight: "190–230 kg",
              ownerPros: ["Easy Mahindra dealership availability", "Good brand trust & resale", "Works smoothly with 35–50 HP tractors"],
              ownerCons: ["Branded price markup vs Fieldking", "Similar core specs with fewer heavy frame trims"],
              customerPros: ["Backed by Mahindra showroom network"],
              customerCons: ["Higher branded price for matching 9-tyne specs", "Less heavy-duty frame option for rocky soil", "Higher OEM replacement shovel pricing", "Limited specialized heavy-duty Dabangg-style variants"] },
            { brand: "Shaktiman / Landforce", model: "9-Tyne Rigid / Spring", hp: "35–55 HP", width: "1800–1900 mm", build: "9 Forged Tynes", weight: "200–250 kg",
              ownerPros: ["Strong build quality & steel grade", "Widely available spring & rigid options", "Trusted agricultural implement brand"],
              ownerCons: ["Slightly costlier than local/Fieldking base trims", "Stock varies across small towns"],
              customerPros: ["Good steel quality and finish"],
              customerCons: ["Higher purchase price than Fieldking 9-Tyne", "Longer lead time for exact shovel replacements", "Heavier spring trims add unnecessary cost for clear soil", "Minimal real-world depth edge over Fieldking"] },
            { brand: "Local / GeM-Spec", model: "Standard 9-Tyne Cultivator", hp: "35–50 HP", width: "~1750–1820 mm", build: "9 Mild Steel Tynes", weight: "160–200 kg",
              ownerPros: ["Cheapest upfront cost from local welders", "Instant nearby welding repairs", "Quick delivery"],
              ownerCons: ["Inconsistent steel hardness & uneven tyne angles", "Often misses FMTTI/subsidy certification"],
              customerPros: ["Lowest upfront purchase price"],
              customerCons: ["Mild steel tynes bend easily in hard Gondia black soil", "Uneven welds cause tractor pull-drift & extra diesel burn", "Rapidly wearing shovels need frequent replacement", "No brand warranty, weak resale & often non-subsidy eligible"] }
        ]
    },
    "Fieldking Duckfoot Cultivator (9 Tyne)": {
        customerVerdict: "Fieldking’s Duckfoot Cultivator pairs heavy-duty rigid tynes with wide forged duckfoot sweeps — slicing deep-rooted weeds cleanly in a single pass across hard dry fields.",
        ownerVerdict: "Strong niche implement for Vidarbha black-soil weed control. Competes mainly with Mahindra & local fabricators; emphasize precision-cut EN-45 sweeps and zero-flex frame.",
        rivals: [
            { brand: "Mahindra", model: "9-Tyne Sweep / Cultivator", hp: "35–55 HP", width: "~1800 mm", build: "9 Tynes (Sweep Option)", weight: "195–235 kg",
              ownerPros: ["Strong brand reliability & finance ease", "Wide rural service reach", "Good overall steel finish"],
              ownerCons: ["Duckfoot sweeps often sold as extra addon", "Higher cost than Fieldking standard kit"],
              customerPros: ["Familiar Mahindra build quality"],
              customerCons: ["Duckfoot sweeps often require extra addon purchase", "Higher total cost than factory-fitted Fieldking", "Replacement sweeps pricier via OEM channels", "Fewer heavy-duty black-soil frame configurations"] },
            { brand: "Shaktiman / Landforce", model: "Heavy Duckfoot Cultivator", hp: "40–55 HP", width: "1800–1950 mm", build: "9 Broad Sweeps", weight: "210–255 kg",
              ownerPros: ["Robust structural welding & paint", "Clean broad-share weed cutting", "Good longevity"],
              ownerCons: ["Pricier than Fieldking in most districts", "Less stocked in Gondia vs standard tynes"],
              customerPros: ["Strong heavy-duty frame welds"],
              customerCons: ["Higher price than Fieldking Duckfoot Cultivator", "Replacement broad sweeps harder to source urgently", "Slightly heavier fuel draw on 40 HP tractors", "No meaningful weed-cutting edge over Fieldking"] },
            { brand: "Local / GeM-Spec", model: "Fabricated Duckfoot", hp: "35–50 HP", width: "~1750 mm", build: "9 Welded Sweeps", weight: "165–205 kg",
              ownerPros: ["Low initial price from small workshops", "Customizable tyne spacing on order", "Easy local repair"],
              ownerCons: ["Poor sweep alignment leaves uncut weed strips", "Faster bending and blunt edges on dry soil"],
              customerPros: ["Lowest initial sticker price"],
              customerCons: ["Uneven sweep angles miss weeds & increase extra passes", "Softer steel blades blunt quickly in dry black soil", "Zero factory heat-treatment or structural warranty", "Poor resale value and frequent bolt-shearing downtime"] }
        ]
    },
    "Fieldking Square Baler (FKSB-511)": {
        customerVerdict: "Fieldking FKSB-511 delivers a wide 1850 mm pickup, dual automatic knotters, and clean 460×360 mm stackable rectangular bales (adjustable up to 1300 mm) for easy truck transport & high fodder value.",
        ownerVerdict: "Strong commercial baler vs Shaktiman SBM-150/165 Plus & Maschio/Dasmesh. Highlight 35–50 HP efficiency (saving fuel vs 50–60+ HP rivals) and crisp stackable square bales.",
        rivals: [
            { brand: "Mahindra", model: "Round Baler (Fodder)", hp: "35–50 HP", width: "Compact Pickup", build: "Round Bale Chamber", weight: "450–600 kg",
              ownerPros: ["Lower upfront cost & lighter weight", "Backed by Mahindra service & finance", "Simple fewer-knotter maintenance"],
              ownerCons: ["Round bales waste ~30% truck space vs square", "Lower output per day for commercial contractors"],
              customerPros: ["Simpler compact round-bale option"],
              customerCons: ["Round bales stack poorly & waste costly transport space", "Lower commercial output than FKSB-511’s 1850 mm pickup", "Harder for dairy/biomass buyers to handle & stack", "Lower resale rate per ton vs tight rectangular bales"] },
            { brand: "Shaktiman", model: "SBM-150 / 165 Plus Square", hp: "50–60+ HP", width: "1650–1850 mm", build: "Dual Knotter Square", weight: "1350–1500 kg",
              ownerPros: ["Market leader with high contractor trust", "Strong 100–150 bales/hr capacity", "Good nationwide knotter spares"],
              ownerCons: ["Requires 50–60+ HP tractor (higher fuel use)", "Significantly higher purchase price"],
              customerPros: ["Popular commercial square baler"],
              customerCons: ["Needs a bigger 50–60+ HP tractor (higher diesel bills)", "Costs substantially more upfront than FKSB-511", "Expensive knotter & pickup replacement assemblies", "Heavier machine strains smaller farm plots"] },
            { brand: "Dasmesh / GeM-Spec", model: "Straw Square Baler", hp: "45–60 HP", width: "1650–1800 mm", build: "Standard Twine Knotter", weight: "1250–1450 kg",
              ownerPros: ["Competitive subsidy pricing on GeM", "Widely adopted in Punjab/Haryana", "Good heavy-straw compression"],
              ownerCons: ["Knotter mis-ties more common on uneven straw", "Slower local parts support in Vidarbha"],
              customerPros: ["Subsidy-eligible commercial pricing"],
              customerCons: ["Higher knotter mis-tie downtime in humid paddy straw", "Slower local spare-part availability in Gondia", "Narrower pickup misses loose edge windrows", "Higher vibration & noisier plunger assembly"] }
        ]
    },
    "Fieldking Mini Round Baler (FKMRB-0850)": {
        customerVerdict: "FKMRB-0850 runs smoothly on any 30+ HP tractor, produces easy-to-carry 15–25 kg jute-twine bales at 60–100 bales/hr, and weighs just 450 kg — turning wasted paddy straw into profit.",
        ownerVerdict: "Ideal entry-level baler for Gondia paddy farmers & small contractors. Competes with Mahindra Round Baler & Shaktiman SRB-60; Fieldking wins on low 30+ HP requirement & eco-friendly jute twine.",
        rivals: [
            { brand: "Mahindra", model: "Mini / Standard Round Baler", hp: "35–50 HP", width: "Compact Pickup", build: "Twine / Net Round", weight: "500–650 kg",
              ownerPros: ["Easy Mahindra showroom & loan support", "Solid national warranty network", "Good fodder density"],
              ownerCons: ["Needs 35–50 HP vs Fieldking’s 30+ HP", "Higher sticker price & heavier chassis"],
              customerPros: ["Trusted Mahindra dealer backing"],
              customerCons: ["Needs higher 35–50 HP tractor (won’t fit 30 HP tractors)", "Heavier body compacts soft paddy fields more", "Higher purchase price & maintenance cost", "Net-wrap consumables cost more than simple jute twine"] },
            { brand: "Shaktiman", model: "SRB-60 Round Baler", hp: "40–50 HP", width: "60 cm Chamber", build: "Heavy Round Baler", weight: "650–800 kg",
              ownerPros: ["Very strong build & dense commercial bales", "Popular contractor resale value", "High-durability bearings & rollers"],
              ownerCons: ["Needs 40–50 HP (cannot run on compact tractors)", "Much pricier & heavier than FKMRB-0850"],
              customerPros: ["Heavy-duty contractor frame"],
              customerCons: ["Requires 40–50 HP tractor & burns more diesel", "Much higher price than Fieldking Mini Round Baler", "Heavier bales & machine harder to maneuver in small plots", "Costlier replacement belts/chains & OEM spares"] },
            { brand: "Field Gem / GeM-Spec", model: "Compact Mini Round Baler", hp: "30–40 HP", width: "65–70 cm Pickup", build: "Basic Pickup Rollers", weight: "420–480 kg",
              ownerPros: ["Affordable subsidy entry pricing", "Lightweight for small plots", "Meets basic paddy baling norms"],
              ownerCons: ["Higher twine jamming & roller wear", "Limited local service & warranty support"],
              customerPros: ["Low initial price tag"],
              customerCons: ["More frequent twine jams slow harvest output", "Weaker pickup tine springs bend on dense wet straw", "Minimal factory parts & technician support locally", "Shorter resale & roller-bearing lifespan"] }
        ]
    }
};

function renderFieldkingCompetitorAnalysis(item) {
    var container = document.getElementById('modal-competitor-content');
    if (!container) return;

    var isOwner = competitorViewMode === 'owner';
    var group = FIELDKING_COMPETITORS[item.name];
    if (!group) {
        container.innerHTML = '<div class="comp-verdict">No competitor profile configured for ' + escapeAnalyticsHtml(item.name) + ' yet.</div>';
        return;
    }

    var rowsHtml = '<tr class="comp-row-swaraj">' +
        '<td><div class="comp-model-cell"><span class="comp-brand-pill" style="background:#EA580C;">Fieldking &bull; Yours</span><strong>' + escapeAnalyticsHtml(item.name) + '</strong></div></td>' +
        '<td>' + escapeAnalyticsHtml(item.hp) + '</td>' +
        '<td>' + escapeAnalyticsHtml(item.width) + '</td>' +
        '<td>' + escapeAnalyticsHtml(item.elements) + '</td>' +
        '<td>' + escapeAnalyticsHtml(item.weight) + '</td>' +
    '</tr>';

    group.rivals.forEach(function(r) {
        rowsHtml += '<tr>' +
            '<td><div class="comp-model-cell"><span class="comp-brand-pill">' + escapeAnalyticsHtml(r.brand) + '</span><strong>' + escapeAnalyticsHtml(r.model) + '</strong></div></td>' +
            '<td>' + escapeAnalyticsHtml(r.hp) + '</td>' +
            '<td>' + escapeAnalyticsHtml(r.width) + '</td>' +
            '<td>' + escapeAnalyticsHtml(r.build) + '</td>' +
            '<td>' + escapeAnalyticsHtml(r.weight) + '</td>' +
        '</tr>';
    });

    var cardsHtml = group.rivals.map(function(r) {
        var prosList = isOwner ? r.ownerPros : r.customerPros;
        var consList = isOwner ? r.ownerCons : r.customerCons;
        var proHeading = isOwner ? 'Pros' : 'Key Highlight';
        var conHeading = isOwner ? 'Cons' : 'Points to Consider';
        return '<div class="comp-rival-card">' +
            '<div class="comp-rival-head">' +
                '<span class="comp-brand-pill">' + escapeAnalyticsHtml(r.brand) + '</span>' +
                '<div class="comp-rival-name">' + escapeAnalyticsHtml(r.model) + '</div>' +
                '<div class="comp-rival-sub">' + escapeAnalyticsHtml(r.hp) + ' &bull; ' + escapeAnalyticsHtml(r.width) + '</div>' +
            '</div>' +
            '<div><div class="comp-pc-label pro">' + proHeading + '</div><ul class="comp-pc-list">' + prosList.map(function(p) { return '<li>' + escapeAnalyticsHtml(p) + '</li>'; }).join('') + '</ul></div>' +
            '<div><div class="comp-pc-label con">' + conHeading + '</div><ul class="comp-pc-list">' + consList.map(function(c) { return '<li>' + escapeAnalyticsHtml(c) + '</li>'; }).join('') + '</ul></div>' +
        '</div>';
    }).join('');

    var verdictPrefix = isOwner ? 'Honest Benchmark:' : 'Why Fieldking stands out:';
    var verdictText = isOwner ? group.ownerVerdict : group.customerVerdict;
    var badgeHtml = isOwner
        ? '<span class="comp-mode-badge owner">Internal Balanced View</span>'
        : '<span class="comp-mode-badge customer">Showroom Comparison</span>';

    container.innerHTML =
        '<div class="comp-mode-bar">' +
            '<div class="comp-mode-toggle" role="group" aria-label="Comparison View Mode">' +
                '<button type="button" class="comp-mode-btn' + (!isOwner ? ' active' : '') + '" data-comp-mode="customer" onclick="setCompetitorViewMode(\'customer\')">Customer Preview</button>' +
                '<button type="button" class="comp-mode-btn' + (isOwner ? ' active' : '') + '" data-comp-mode="owner" onclick="setCompetitorViewMode(\'owner\')">Owner Preview</button>' +
            '</div>' +
            badgeHtml +
        '</div>' +
        '<div class="comp-verdict"><strong>' + verdictPrefix + '</strong> ' + escapeAnalyticsHtml(verdictText) + '</div>' +
        '<div class="comp-table-wrap"><table class="comp-table">' +
            '<thead><tr><th>Model</th><th>Power</th><th>Width / Size</th><th>Key Build</th><th>Weight</th></tr></thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
        '</table></div>' +
        '<div class="comp-cards-grid">' + cardsHtml + '</div>' +
        '<p class="comp-disclaimer">Indicative Indian market specs vs Mahindra, Shaktiman, Field Gem/GeM-spec, and regional rivals. (Note: GeM is the Govt. e-Marketplace portal &amp; TractorSeva is a service network.) Verify exact variant details on official spec sheets.</p>';
}

function openImplementModalByData(item) {
    bindTractorModalTabs();
    currentModalTractor = Object.assign({ _isImplement: true }, item);
    competitorViewMode = 'customer';

    var imgEl = document.getElementById('modal-tractor-img');
    if (imgEl) { imgEl.src = item.img; imgEl.alt = item.name; }
    document.getElementById('modal-tractor-name').textContent = item.name;
    var badge = document.getElementById('modal-hp-badge');
    if (badge) { badge.textContent = 'FIELDKING • ' + item.category.toUpperCase(); badge.style.background = '#EA580C'; }
    var driveBadge = document.getElementById('modal-drive-badge');
    if (driveBadge) { driveBadge.textContent = item.hp; driveBadge.className = 'tractor-drive-badge'; }

    var labels = ['Power Requirement', 'Working Width / Size', 'Key Components', 'Drive / Mechanism', 'Approx. Weight', 'Ideal Application'];
    ['spec-lbl-1', 'spec-lbl-2', 'spec-lbl-3', 'spec-lbl-4', 'spec-lbl-5', 'spec-lbl-6'].forEach(function(id, i) {
        var el = document.getElementById(id);
        if (el) el.textContent = labels[i];
    });
    document.getElementById('modal-hp').textContent = item.hp;
    document.getElementById('modal-cc').textContent = item.width;
    document.getElementById('modal-cylinders').textContent = item.elements;
    document.getElementById('modal-rpm').textContent = item.drive;
    document.getElementById('modal-lifting').textContent = item.weight;
    document.getElementById('modal-weight').textContent = item.bestFor;

    var tabBar = document.querySelector('.tractor-modal-tabs');
    if (tabBar) tabBar.style.display = 'inline-flex';
    renderFieldkingCompetitorAnalysis(item);
    setTractorModalTab('specs');

    document.getElementById('tractor-modal').style.display = 'flex';
    document.getElementById('tractor-modal').classList.add('active');
}

const COMPETITOR_BY_HP = {
    65: {
        customerVerdict: 'Swaraj 969 FE delivers 3478 cc big-bore torque and 2200 kgf lifting in a rugged, low-upkeep 3-cylinder package — built for years of trouble-free work without complex electronics.',
        ownerVerdict: 'Swaraj 969 FE wins on service simplicity and lower operating cost, but Mahindra Novo 655 DI genuinely leads in lift (2700 kgf) & shuttle gears, and Sonalika Tiger DI 65 brings massive 4712 cc torque.',
        rivals: [
            { brand: 'Mahindra', model: 'Novo 655 DI', hp: '65–68 HP', cc: '3822 cc', cyl: '4', lift: '2700 kgf',
              ownerPros: ['Highest lift (2700 kgf) & 4-cyl CRDe torque', '15F+15R shuttle gearbox with 3 drive modes', 'Refined cabin & Smart Balancer smoothness'],
              ownerCons: ['Complex CRDe electronics need specialist service', 'Higher purchase price & maintenance cost'],
              customerPros: ['4-cylinder engine with shuttle gear option'],
              customerCons: ['Higher upfront purchase price', 'Complex CRDe electronics increase repair downtime & cost', 'Expensive service & spare parts outside metro hubs', '4-cylinder overhaul & injector servicing cost more than 3-cyl Swaraj'] },
            { brand: 'John Deere', model: '5405 GearPro', hp: '63 HP', cc: '2900 cc', cyl: '3', lift: '2000 kgf',
              ownerPros: ['Refined turbo PowerTech engine & comfort', 'Strong resale & smooth hydraulics', 'Modern GearPro speed selection'],
              ownerCons: ['Smaller 2900 cc displacement vs Swaraj 969 (3478 cc)', 'Lower 2000 kgf standard lift & costly spares'],
              customerPros: ['Comfortable operator platform'],
              customerCons: ['Smaller 2900 cc engine (-578 cc vs Swaraj 969 FE)', 'Lower 2000 kgf standard lifting capacity (-200 kgf)', 'Premium purchase price with higher spare-part costs', 'Fewer local roadside mechanics comfortable servicing it'] },
            { brand: 'Sonalika', model: 'Tiger DI 65', hp: '65 HP', cc: '4712 cc', cyl: '4', lift: '2200 kgf',
              ownerPros: ['Huge 4712 cc 4-cyl heavy-haulage torque', 'Equal 2200 kgf lifting capacity', 'Competitive pricing for the engine size'],
              ownerCons: ['Higher fuel burn on light farm tasks', 'Heavy chassis reduces tight-turn agility'],
              customerPros: ['Equal 2200 kgf lifting capacity'],
              customerCons: ['Oversized 4712 cc 4-cyl burns noticeably more diesel on light work', 'Bulkier chassis makes tight field turns harder', 'Higher 4-cylinder servicing & oil-change cost', 'Long-term resale generally trails Swaraj in Vidarbha'] }
        ]
    },
    60: {
        customerVerdict: 'Swaraj 963 FE combines a commanding 3478 cc block and 2200 kgf lift with famously low upkeep — saving money every season compared to costlier 4-cylinder alternatives.',
        ownerVerdict: 'Swaraj 963 FE is strong on displacement and upkeep. Honest watch-outs: Mahindra Novo 605 PP lifts 2700 kgf (+500) and Sonalika Worldtrac 60 DI offers 3707 cc / 2500 kgf lift.',
        rivals: [
            { brand: 'Mahindra', model: 'Novo 605 PP', hp: '60 HP', cc: '3023 cc', cyl: '4', lift: '2700 kgf',
              ownerPros: ['Strong 2700 kgf lift with mBoost modes', '4-cylinder low-vibration operation', 'Wide Mahindra dealer reach'],
              ownerCons: ['Smaller 3023 cc displacement than Swaraj 963', 'Costlier spares & higher entry price'],
              customerPros: ['High 2700 kgf hydraulic lift option'],
              customerCons: ['Smaller 3023 cc engine (-455 cc vs Swaraj 963 FE)', 'Higher entry price & expensive service bills', '4-cylinder repairs cost more over tractor lifetime', 'Electronic drive modes add repair complexity'] },
            { brand: 'John Deere', model: '5405 PowerTech', hp: '63 HP', cc: '2900 cc', cyl: '3', lift: '2000 kgf',
              ownerPros: ['Slightly higher 63 HP peak output', 'Premium operator station & GearPro speeds', 'Smooth hydraulics & resale'],
              ownerCons: ['Lower 2000 kgf lift & smaller 2900 cc engine', 'Higher parts & service costs locally'],
              customerPros: ['Smooth steering and operator comfort'],
              customerCons: ['Much smaller 2900 cc engine (-578 cc vs Swaraj 963 FE)', 'Lower 2000 kgf lift capacity (-200 kgf)', 'Significantly higher purchase & spare-parts cost', 'Service dependence on authorized city workshops'] },
            { brand: 'Sonalika', model: 'Worldtrac 60 DI', hp: '60 HP', cc: '3707 cc', cyl: '4', lift: '2500 kgf',
              ownerPros: ['Bigger 3707 cc 4-cyl engine & 2500 kgf lift', 'Proven heavy-implement pulling ability', 'Good value for haulage buyers'],
              ownerCons: ['Higher diesel consumption under light load', 'Bulkier turning circle in smaller fields'],
              customerPros: ['Heavy-duty chassis for trolley haulage'],
              customerCons: ['Higher diesel consumption during everyday farm tasks', 'Larger turning radius in smaller plots', 'More expensive 4-cyl maintenance & oil capacity', 'Weaker regional resale demand than Swaraj'] }
        ]
    },
    55: {
        customerVerdict: 'Swaraj 855 FE is India’s benchmark 55 HP workhorse — trusted 3478 cc engine, effortless low-RPM torque, easy local mechanic support, and top-tier resale value.',
        ownerVerdict: 'Swaraj 855 FE dominates on brand trust and Gondia resale. Keep an eye on Mahindra Arjun 605 / John Deere 5310 / Sonalika DI 750 which all boast 2000–2200 kgf lift vs Swaraj’s 1500 kgf.',
        rivals: [
            { brand: 'Mahindra', model: 'Arjun 605 DI-i', hp: '57 HP', cc: '3531 cc', cyl: '4', lift: '2200 kgf',
              ownerPros: ['Higher 2200 kgf lift & 15F+3R gear options', 'Smoother 4-cylinder refinement', 'Strong brand network'],
              ownerCons: ['Higher price & 4-cyl maintenance cost', 'Slightly thirstier during steady haulage'],
              customerPros: ['Available with 15F+3R gearbox options'],
              customerCons: ['Higher upfront price than Swaraj 855 FE', '4-cylinder engine increases servicing & overhaul bills', 'Slightly higher fuel burn in regular haulage', 'Less iconic resale demand than Swaraj 855 FE'] },
            { brand: 'John Deere', model: '5310 PowerTech', hp: '55 HP', cc: '2900 cc', cyl: '3', lift: '2000 kgf',
              ownerPros: ['Strong 2000 kgf lift & smooth hydraulics', 'Great comfort & planetary gear axle', 'Reliable turbo performance'],
              ownerCons: ['Noticeably smaller 2900 cc displacement', 'Expensive spares & higher upfront cost'],
              customerPros: ['Comfortable ride with smooth hydraulics'],
              customerCons: ['Smaller 2900 cc engine (-578 cc vs Swaraj 855 FE)', 'Significantly higher purchase price', 'Costly genuine spare parts & service visits', 'Fewer local mechanics outside main towns'] },
            { brand: 'Sonalika', model: 'DI 750 III Sikander', hp: '55 HP', cc: '3707 cc', cyl: '4', lift: '2000 kgf',
              ownerPros: ['Large 3707 cc 4-cyl HDM engine torque', '2000 kgf lift suited for heavy rotavators', 'Good heavy-load pull'],
              ownerCons: ['Heavier fuel use in light field tasks', 'Resale value lower than Swaraj in Gondia'],
              customerPros: ['Good heavy-implement pulling ability'],
              customerCons: ['Higher diesel use on light tillage & transport', '4-cylinder servicing costs more over time', 'Weaker resale value in Gondia vs Swaraj 855 FE', 'Heavier feel during frequent maneuvering'] }
        ]
    },
    50: {
        customerVerdict: 'Swaraj 744 XT / 744 FE 4WD brings huge 3136–3478 cc displacement, proven durability, and strong parts availability at a smarter ownership cost.',
        ownerVerdict: 'Swaraj 744 XT matches rivals on real pulling torque. All three rivals currently quote 2000 kgf lift (vs 1500–1700 kgf on 744), so emphasize Swaraj’s bigger cc block, uptime, and resale.',
        rivals: [
            { brand: 'Mahindra', model: 'Yuvo Tech+ 585', hp: '49.3 HP', cc: '2980 cc', cyl: '4', lift: '2000 kgf',
              ownerPros: ['Smooth 4-cyl engine & 2000 kgf lift', '12F+3R constant-mesh gearbox', 'Comfortable ergonomics'],
              ownerCons: ['Slightly smaller 2980 cc displacement', 'Higher 4-cylinder servicing bills'],
              customerPros: ['Smooth 12F+3R gearbox'],
              customerCons: ['Smaller engine cc compared to Swaraj 744 XT (3478 cc)', 'Higher 4-cylinder maintenance & parts expenses', 'More expensive to overhaul after heavy years', 'Lower heavy-puddling nostalgia than Swaraj 744'] },
            { brand: 'John Deere', model: '5210 GearPro', hp: '50 HP', cc: '2900 cc', cyl: '3', lift: '2000 kgf',
              ownerPros: ['2000 kgf lift & modern GearPro speeds', 'High operator comfort & turbo power', 'Strong build quality'],
              ownerCons: ['Smaller 2900 cc engine vs Swaraj 744 XT', 'Costlier parts & service network outside hubs'],
              customerPros: ['Refined modern cabin ergonomics'],
              customerCons: ['Noticeably smaller 2900 cc engine displacement', 'High initial cost compared to Swaraj 744', 'Expensive spares & workshop service charges', 'Limited independent mechanic support locally'] },
            { brand: 'Sonalika', model: 'DI 745 III / DI 50', hp: '50 HP', cc: '3065 cc', cyl: '3', lift: '2000 kgf',
              ownerPros: ['Strong 2000 kgf lift & competitive pricing', 'Solid torque for trolley haulage', 'Simple 3-cyl maintenance'],
              ownerCons: ['Slightly lower resale vs Swaraj 744 series', 'Less refined clutch/braking feel'],
              customerPros: ['Competitive price in 50 HP class'],
              customerCons: ['Smaller displacement than Swaraj 744 XT (3478 cc)', 'Lower resale value compared to Swaraj 744 series', 'Stiffer clutch & braking feel on longer shifts', 'Less established local demand in Gondia'] }
        ]
    },
    48: {
        customerVerdict: 'Swaraj 744 FE (48 HP) gives you a bigger 3136 cc engine, simple field-proven mechanics, and unbeatable local mechanic familiarity across Vidarbha.',
        ownerVerdict: 'Swaraj 744 FE excels on cc size and reliability. Sonalika DI 47 RX offers higher lift (1800 kgf) and Mahindra 575 DI XP Plus brings 4-cyl smoothness and strong resale.',
        rivals: [
            { brand: 'Mahindra', model: '575 DI XP Plus', hp: '47 HP', cc: '2979 cc', cyl: '4', lift: '1500 kgf',
              ownerPros: ['4-cylinder smoothness & crisp fuel economy', 'Strong Mahindra dealer coverage', 'Very solid resale'],
              ownerCons: ['Smaller 2979 cc vs Swaraj’s 3136 cc block', '1500 kgf lift matches but doesn’t beat Swaraj'],
              customerPros: ['Good fuel economy on light road work'],
              customerCons: ['Smaller 2979 cc engine (-157 cc vs Swaraj 744 FE)', 'Slightly lower 47 HP rating', 'Higher 4-cylinder servicing & parts cost', 'No lifting capacity edge over Swaraj (both 1500 kgf)'] },
            { brand: 'John Deere', model: '5050D', hp: '50 HP', cc: '2900 cc', cyl: '3', lift: '1600 kgf',
              ownerPros: ['Higher 50 HP rating & 1600 kgf lift', 'Clean oil-immersed braking feel', 'Good operator comfort'],
              ownerCons: ['Smaller 2900 cc displacement', 'Higher purchase & genuine parts cost'],
              customerPros: ['Smooth oil-immersed braking'],
              customerCons: ['Smaller 2900 cc engine (-236 cc vs Swaraj 744 FE)', 'Costs noticeably more to buy upfront', 'Higher spare-part prices & workshop bills', 'Fewer rural mechanics stock parts locally'] },
            { brand: 'Sonalika', model: 'DI 47 RX Sikander', hp: '47–50 HP', cc: '3065 cc', cyl: '3', lift: '1800 kgf',
              ownerPros: ['Higher 1800 kgf lifting capacity', 'Good value for heavy implement use', 'Competitive pricing'],
              ownerCons: ['Lower resale demand than Swaraj 744 FE', 'Slightly higher vibration at rated RPM'],
              customerPros: ['Competitive heavy-implement pricing'],
              customerCons: ['Slightly smaller 3065 cc engine vs Swaraj 744 FE', 'Lower resale demand than Swaraj 744 FE locally', 'More vibration at higher rated RPM', 'Softer long-term brand trust among repeat buyers'] }
        ]
    },
    45: {
        customerVerdict: 'Swaraj’s 45 HP lineup (742 XT, 843 XT, 843 XM) delivers rugged heavy-duty engineering, simple upkeep, and standout lift (up to 1700 kgf on 742 XT).',
        ownerVerdict: '742 XT beats Mahindra 575 DI (1500 kgf) and John Deere 5045D (1600 kgf) on lift and displacement. Sonalika DI 42/DLX lifts 1800 kgf at aggressive pricing, so highlight Swaraj durability & resale.',
        rivals: [
            { brand: 'Mahindra', model: '575 DI', hp: '45 HP', cc: '2979 cc', cyl: '4', lift: '1500 kgf',
              ownerPros: ['Smooth 4-cyl engine & good mileage', 'Very popular brand with wide resale', 'Strong dealership footprint'],
              ownerCons: ['1500 kgf lift trails Swaraj 742 XT (1700 kgf)', 'Higher 4-cylinder overhaul costs'],
              customerPros: ['Good mileage on light transport'],
              customerCons: ['Lower 1500 kgf lift vs Swaraj 742 XT (1700 kgf)', 'Higher 4-cylinder overhaul & servicing cost', 'Smaller cc block than Swaraj 742 XT (3136 cc)', 'Extra complexity vs simple 3-cyl Swaraj upkeep'] },
            { brand: 'John Deere', model: '5045D', hp: '45 HP', cc: '2900 cc', cyl: '3', lift: '1600 kgf',
              ownerPros: ['Reliable 2900 cc PowerTech feel & 1600 kgf lift', 'Comfortable seating & low vibration', 'Good build finish'],
              ownerCons: ['Costs more upfront than Swaraj 45 HP models', 'Spare parts pricier in smaller towns'],
              customerPros: ['Comfortable operator seating'],
              customerCons: ['Higher upfront purchase price', 'Expensive genuine spare parts & service visits', 'Smaller 2900 cc engine vs Swaraj 742 XT (3136 cc)', 'Lower lifting capacity than Swaraj 742 XT'] },
            { brand: 'Sonalika', model: 'DI 42 / DLX', hp: '45 HP', cc: '2893 cc', cyl: '3', lift: '1800 kgf',
              ownerPros: ['1800 kgf strong lift & HDM torque', 'Aggressive pricing & multi-speed options', 'Good value proposition'],
              ownerCons: ['Slightly smaller 2893 cc engine block', 'Resale lower than Swaraj 742/843 series'],
              customerPros: ['Aggressive entry pricing'],
              customerCons: ['Smaller 2893 cc engine block', 'Lower resale value vs Swaraj 742/843 series', 'Less refined clutch & gear engagement feel', 'Fewer loyal repeat buyers in the region'] }
        ]
    },
    40: {
        customerVerdict: 'Swaraj 735 FE & 735 XT are Gondia’s legendary 40 HP tractors — bulletproof 2734 cc engine, ultra-low maintenance, and unmatched resale demand.',
        ownerVerdict: 'Swaraj 735 leads on trust and resale. Watch out honestly: Mahindra 415 offers 42 HP/4-cyl and both John Deere 5105 & Sonalika DI 42 offer 1600 kgf lift vs Swaraj’s 1000–1200 kgf.',
        rivals: [
            { brand: 'Mahindra', model: '415 DI XP Plus', hp: '42 HP', cc: '2730 cc', cyl: '4', lift: '1500 kgf',
              ownerPros: ['Higher 42 HP, 4 cylinders & 1500 kgf lift', 'Smooth power delivery on road haulage', 'Strong Mahindra service network'],
              ownerCons: ['Slightly higher maintenance (4-cyl)', 'Costs more than standard 735 FE'],
              customerPros: ['Smooth road-haulage power delivery'],
              customerCons: ['Higher purchase price than Swaraj 735 FE', '4-cylinder servicing costs more over time', 'Slightly higher fuel use in light field jobs', 'Resale demand trails the iconic Swaraj 735'] },
            { brand: 'John Deere', model: '5105', hp: '40 HP', cc: '2900 cc', cyl: '3', lift: '1600 kgf',
              ownerPros: ['Bigger 2900 cc engine & 1600 kgf lift', 'Modern styling & smooth steering', 'Refined ergonomics'],
              ownerCons: ['Higher purchase & spare-parts cost', 'Smaller rural mechanic familiarity'],
              customerPros: ['Modern styling & light steering'],
              customerCons: ['Significantly higher buying price', 'Costlier genuine parts & maintenance', 'Fewer village mechanics familiar with servicing it', 'Slower local resale turnover than Swaraj 735'] },
            { brand: 'Sonalika', model: 'DI 42 / Tiger 40', hp: '40 HP', cc: '2780 cc', cyl: '3', lift: '1600 kgf',
              ownerPros: ['Competitive 1600 kgf lift & 2780 cc torque', 'Value-for-money pricing', 'Good implement compatibility'],
              ownerCons: ['Resale trails Swaraj 735 in regional market', 'Slightly stiffer clutch on base trims'],
              customerPros: ['Value-for-money sticker price'],
              customerCons: ['Weaker resale value than Swaraj 735 in Gondia', 'Stiffer clutch feel on standard variants', 'Less iconic durability reputation over 10+ years', 'Slightly heavier steering without optional upgrade'] }
        ]
    },
    35: {
        customerVerdict: 'Swaraj 733 FE, 735 FEe & 834 FE pack class-leading 2592–2734 cc big-bore engines — up to 686 cc larger than 2048 cc rivals for stronger pulling power.',
        ownerVerdict: 'Big-bore cc is Swaraj’s killer edge here. Be aware Mahindra 265 XP Plus (1500 kgf) and Sonalika DI 35 (1600 kgf) advertise higher lift capacity.',
        rivals: [
            { brand: 'Mahindra', model: '265 DI XP Plus', hp: '33–35 HP', cc: '2048 cc', cyl: '3', lift: '1500 kgf',
              ownerPros: ['Strong 1500 kgf lift & frugal mileage', 'Compact & easy to maneuver', 'Popular brand name'],
              ownerCons: ['Much smaller 2048 cc vs Swaraj 2734 cc', 'Lower raw torque in heavy puddling'],
              customerPros: ['Compact body for tight plots'],
              customerCons: ['Much smaller 2048 cc engine (-686 cc vs 733 FE / 735 FEe)', 'Noticeably less raw lugging torque in heavy puddling', 'Works harder under loaded trolley haulage', 'Less heavy-duty feel than Swaraj’s big-bore chassis'] },
            { brand: 'Mahindra', model: '275 DI TU', hp: '39 HP', cc: '2048 cc', cyl: '3', lift: '1200 kgf',
              ownerPros: ['Higher 39 HP rating & great fuel efficiency', 'Strong resale reputation', 'Proven engine longevity'],
              ownerCons: ['Smaller 2048 cc engine displacement', '1200 kgf lift trails Swaraj 733 FE (1300 kgf)'],
              customerPros: ['Efficient fuel use on light jobs'],
              customerCons: ['Much smaller 2048 cc engine (-686 cc vs Swaraj 733 FE)', 'Lower 1200 kgf lift vs Swaraj 733 FE (1300 kgf)', 'Less low-RPM grunt in deep soil work', 'Higher price on newer TU variants'] },
            { brand: 'Sonalika', model: 'DI 35 / DI 734', hp: '35–39 HP', cc: '2780 cc', cyl: '3', lift: '1600 kgf',
              ownerPros: ['Big 2780 cc block & 1600 kgf lift', 'Good option for trolley haulage', 'Affordable entry price'],
              ownerCons: ['Heavier upfront feel in compact farms', 'Lower resale value vs Swaraj 735 family'],
              customerPros: ['Decent trolley haulage power'],
              customerCons: ['Lower resale demand than Swaraj 735 family', 'Heavier handling feel on smaller plots', 'More basic finish & clutch feel on base trims', 'Smaller rural mechanic preference vs Swaraj'] }
        ]
    },
    29: {
        customerVerdict: 'Swaraj Target 630 brings modern orchard-ready styling, punchy 2800 RPM 3-cylinder performance, and strong 980 kgf lift at a practical Indian ownership cost.',
        ownerVerdict: 'Target 630 beats Kubota B2741 and John Deere 3028 EN on lift (980 kgf) and price/parts. Sonalika DI 30 Baagban has bigger cc (2044 cc) & lift (1250 kgf) but uses a rougher 2-cyl layout.',
        rivals: [
            { brand: 'John Deere', model: '3028 EN', hp: '28 HP', cc: '1331 cc', cyl: '3', lift: '910 kgf',
              ownerPros: ['Proven Yanmar 3-cyl reliability & 4WD grip', 'Ultra-narrow turning for dense orchards', 'Premium brand quality'],
              ownerCons: ['Lower 910 kgf lift vs Target 630 (980 kgf)', 'Significantly higher price & parts cost'],
              customerPros: ['Narrow profile for tight orchard rows'],
              customerCons: ['Lower 910 kgf lift vs Target 630 (980 kgf)', 'Significantly higher purchase price', 'Imported Yanmar-series spares are expensive', 'Authorized servicing often far from villages'] },
            { brand: 'Sonalika', model: 'DI 30 Baagban', hp: '30 HP', cc: '2044 cc', cyl: '2', lift: '1250 kgf',
              ownerPros: ['Big 2044 cc displacement & 1250 kgf lift', 'Strong low-end pulling for implements', 'Simple tough build'],
              ownerCons: ['2-cylinder vibration vs Swaraj’s smooth 3-cyl', 'Less agile at tight orchard turns'],
              customerPros: ['Good pulling capacity for heavy implements'],
              customerCons: ['Rougher 2-cylinder vibration vs Target 630’s smooth 3-cyl', 'Older design & wider turning feel', 'More operator fatigue over long spraying days', 'Lower brand appeal in modern compact segment'] },
            { brand: 'Kubota', model: 'NeoStar B2741', hp: '27 HP', cc: '1261 cc', cyl: '3', lift: '750 kgf',
              ownerPros: ['Ultra-refined Japanese build & light weight', 'Low noise & tight turning radius', 'Great orchard ergonomics'],
              ownerCons: ['Lower 750 kgf lift & 1261 cc engine', 'High purchase & servicing cost'],
              customerPros: ['Quiet, smooth Japanese engine'],
              customerCons: ['Much lower 750 kgf lift (-230 kgf vs Target 630)', 'Smaller 1261 cc engine & lower 27 HP rating', 'Premium purchase price with expensive parts', 'Smaller local service footprint in rural areas'] }
        ]
    },
    25: {
        customerVerdict: 'Swaraj’s 25 HP family (724 XM/FE, 825 XM & Target 625) delivers class-leading 980–1000 kgf lifting — 230–250 kgf stronger than rival 24 HP compact tractors.',
        ownerVerdict: 'Lift capacity (980–1000 kgf vs rivals’ 750 kgf) is Swaraj’s strongest selling point here. Acknowledge honestly that Kubota B2441 is smoother/quieter and Mahindra Jivo has strong compact 4WD marketing.',
        rivals: [
            { brand: 'Mahindra', model: 'Jivo 245 DI', hp: '24 HP', cc: '1366 cc', cyl: '2', lift: '750 kgf',
              ownerPros: ['Compact 4WD design & strong brand reach', 'Good fuel economy in spraying/tilling', 'Solid service network'],
              ownerCons: ['Lower 750 kgf lift vs Swaraj (980–1000 kgf)', '2-cylinder roughness vs Target 625 3-cyl'],
              customerPros: ['Compact footprint for narrow rows'],
              customerCons: ['Much lower 750 kgf lift (-230 to -250 kgf vs Swaraj)', '2-cylinder engine vibrates more than Target 625 3-cyl', 'Lower 24 HP output on heavy sprayers/rotavators', 'More expensive spare parts on compact 4WD trims'] },
            { brand: 'Kubota', model: 'NeoStar B2441', hp: '24 HP', cc: '1123 cc', cyl: '3', lift: '750 kgf',
              ownerPros: ['Very smooth 3-cyl Japanese engine', 'Lightweight for soft/orchard soils', 'Great build finish'],
              ownerCons: ['Lower 750 kgf lift & smaller 1123 cc block', 'Premium price & costly spare parts'],
              customerPros: ['Smooth, low-noise Japanese engineering'],
              customerCons: ['Much lower 750 kgf lift vs Swaraj (980–1000 kgf)', 'Smaller 1123 cc engine displacement', 'High purchase price for a 24 HP tractor', 'Costly genuine parts & fewer village mechanics'] },
            { brand: 'Sonalika', model: 'DI 22 / GT 22', hp: '22–24 HP', cc: '979 cc', cyl: '3', lift: '750 kgf',
              ownerPros: ['Budget-friendly compact 3-cyl package', 'Easy for narrow inter-cultivation', 'Low initial cost'],
              ownerCons: ['Much smaller 979 cc engine & 750 kgf lift', 'Lower pulling strength on heavy implements'],
              customerPros: ['Budget-friendly entry price'],
              customerCons: ['Much smaller 979 cc engine displacement', 'Lower 750 kgf lift vs Swaraj (980–1000 kgf)', 'Less power headroom for loaded trolleys & rotavators', 'Lower resale value than Swaraj compact models'] }
        ]
    },
    15: {
        customerVerdict: 'Swaraj 717 is India’s toughest 15 HP mini tractor — 870 cc power, 780 kgf lift, and dead-simple mechanics anyone can maintain affordably for years.',
        ownerVerdict: 'Swaraj 717 edges Yuvraj 215 NXT slightly on cc (870 vs 863.5) and lift (780 vs 778). Be honest that Sonalika GT 20 & Kubota A211S are pricier 3-cyl tractors offering 20–21 HP smoothness.',
        rivals: [
            { brand: 'Mahindra', model: 'Yuvraj 215 NXT', hp: '15 HP', cc: '863.5 cc', cyl: '1', lift: '778 kgf',
              ownerPros: ['Direct rival with solid Mahindra network', 'Great mileage for spraying & inter-row work', 'Strong brand trust'],
              ownerCons: ['Slightly smaller 863.5 cc vs Swaraj 870 cc', 'Slightly narrower heavy-implement feel'],
              customerPros: ['Compact size for narrow inter-row work'],
              customerCons: ['Slightly smaller 863.5 cc engine vs Swaraj 717 (870 cc)', 'Slightly lower lift rating (778 vs 780 kgf)', 'Less rugged rear-end feel on tougher farm soil', 'Service costs slightly higher on newer NXT parts'] },
            { brand: 'Sonalika', model: 'GT 20 Rx', hp: '20 HP', cc: '959 cc', cyl: '3', lift: '750 kgf',
              ownerPros: ['Smoother 3-cylinder 20 HP Mitsubishi engine', 'Extra speed & power headroom', 'Compact modern feel'],
              ownerCons: ['Costs more upfront than Swaraj 717', 'Slightly lower 750 kgf lift rating'],
              customerPros: ['Smooth 3-cylinder engine layout'],
              customerCons: ['Higher upfront price than Swaraj 717', 'Lower 750 kgf lift vs Swaraj 717 (780 kgf)', '3-cylinder servicing costs more than simple 1-cyl', 'Parts less universally stocked in rural shops'] },
            { brand: 'Kubota', model: 'NeoStar A211S', hp: '21 HP', cc: '1001 cc', cyl: '3', lift: '750 kgf',
              ownerPros: ['Refined 3-cyl Japanese build quality', 'Excellent turning & comfort', 'Low noise'],
              ownerCons: ['Much higher price for a mini tractor', 'Lower 750 kgf lift & expensive parts'],
              customerPros: ['Refined build & tight turning'],
              customerCons: ['Much higher purchase price for a mini tractor', 'Lower 750 kgf lift vs Swaraj 717 (780 kgf)', 'Expensive Japanese-series spare parts & servicing', 'Limited rural mechanic availability'] }
        ]
    }
};

function getCompetitorGroup(hpNum) {
    var keys = Object.keys(COMPETITOR_BY_HP).map(Number).sort(function(a, b) { return Math.abs(a - hpNum) - Math.abs(b - hpNum); });
    return COMPETITOR_BY_HP[keys[0]];
}

var modalTabsBound = false;
var currentModalTractor = null;
var competitorViewMode = 'customer'; // 'customer' | 'owner'

function setTractorModalTab(tabName) {
    var specsBtn = document.getElementById('modal-tab-specs');
    var compBtn = document.getElementById('modal-tab-compare');
    var specsPanel = document.getElementById('modal-panel-specs');
    var compPanel = document.getElementById('modal-panel-compare');
    var card = document.getElementById('tractor-modal-card');
    var isCompare = tabName === 'compare';

    if (specsBtn) specsBtn.classList.toggle('active', !isCompare);
    if (compBtn) compBtn.classList.toggle('active', isCompare);
    if (specsPanel) specsPanel.style.display = isCompare ? 'none' : 'block';
    if (compPanel) compPanel.style.display = isCompare ? 'block' : 'none';
    if (card) card.classList.toggle('compare-wide', isCompare);
}

function setCompetitorViewMode(mode) {
    competitorViewMode = mode === 'owner' ? 'owner' : 'customer';
    if (currentModalTractor) {
        if (currentModalTractor._isImplement) {
            renderFieldkingCompetitorAnalysis(currentModalTractor);
        } else {
            renderCompetitorAnalysis(currentModalTractor);
        }
    }
}

function bindTractorModalTabs() {
    if (modalTabsBound) return;
    modalTabsBound = true;
    var specsBtn = document.getElementById('modal-tab-specs');
    var compBtn = document.getElementById('modal-tab-compare');
    if (specsBtn) specsBtn.addEventListener('click', function() { setTractorModalTab('specs'); });
    if (compBtn) compBtn.addEventListener('click', function() { setTractorModalTab('compare'); });
}

function renderCompetitorAnalysis(tractor) {
    var container = document.getElementById('modal-competitor-content');
    if (!container) return;

    var isOwner = competitorViewMode === 'owner';
    var hpNum = parseInt(tractor.hp, 10) || 40;
    var swCc = parseInt(tractor.cc, 10) || 0;
    var swLift = parseInt(tractor.lift, 10) || 0;
    var group = getCompetitorGroup(hpNum);

    function deltaBadge(rivalVal, baseVal) {
        if (!rivalVal || !baseVal) return '';
        var diff = rivalVal - baseVal;
        if (Math.abs(diff) < 30) return '';
        if (diff > 0) return '<span class="comp-delta better">+' + diff + '</span>';
        return '<span class="comp-delta lower">' + diff + '</span>';
    }

    var rowsHtml = '<tr class="comp-row-swaraj">' +
        '<td><div class="comp-model-cell"><span class="comp-brand-pill">Swaraj &bull; Yours</span><strong>' + tractor.name + '</strong></div></td>' +
        '<td>' + tractor.hp + '</td>' +
        '<td>' + tractor.cc + '</td>' +
        '<td>' + tractor.cyl + ' Cyl</td>' +
        '<td>' + tractor.lift + '</td>' +
    '</tr>';

    group.rivals.forEach(function(r) {
        var rCc = parseInt(r.cc, 10) || 0;
        var rLift = parseInt(r.lift, 10) || 0;
        rowsHtml += '<tr>' +
            '<td><div class="comp-model-cell"><span class="comp-brand-pill">' + r.brand + '</span><strong>' + r.model + '</strong></div></td>' +
            '<td>' + r.hp + '</td>' +
            '<td>' + r.cc + deltaBadge(rCc, swCc) + '</td>' +
            '<td>' + r.cyl + ' Cyl</td>' +
            '<td>' + r.lift + deltaBadge(rLift, swLift) + '</td>' +
        '</tr>';
    });

    var cardsHtml = group.rivals.map(function(r) {
        var prosList = isOwner ? r.ownerPros : r.customerPros;
        var consList = isOwner ? r.ownerCons : r.customerCons;
        var proHeading = isOwner ? 'Pros' : 'Key Highlight';
        var conHeading = isOwner ? 'Cons' : 'Points to Consider';
        return '<div class="comp-rival-card">' +
            '<div class="comp-rival-head">' +
                '<span class="comp-brand-pill">' + r.brand + '</span>' +
                '<div class="comp-rival-name">' + r.model + '</div>' +
                '<div class="comp-rival-sub">' + r.hp + ' &bull; ' + r.cc + ' &bull; ' + r.cyl + ' Cyl</div>' +
            '</div>' +
            '<div><div class="comp-pc-label pro">' + proHeading + '</div><ul class="comp-pc-list">' + prosList.map(function(p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div>' +
            '<div><div class="comp-pc-label con">' + conHeading + '</div><ul class="comp-pc-list">' + consList.map(function(c) { return '<li>' + c + '</li>'; }).join('') + '</ul></div>' +
        '</div>';
    }).join('');

    var verdictPrefix = isOwner ? 'Honest Benchmark:' : 'Why Swaraj stands out:';
    var verdictText = isOwner ? group.ownerVerdict : group.customerVerdict;
    var badgeHtml = isOwner
        ? '<span class="comp-mode-badge owner">Internal Balanced View</span>'
        : '<span class="comp-mode-badge customer">Showroom Comparison</span>';

    container.innerHTML =
        '<div class="comp-mode-bar">' +
            '<div class="comp-mode-toggle" role="group" aria-label="Comparison View Mode">' +
                '<button type="button" class="comp-mode-btn' + (!isOwner ? ' active' : '') + '" data-comp-mode="customer" onclick="setCompetitorViewMode(\'customer\')">Customer Preview</button>' +
                '<button type="button" class="comp-mode-btn' + (isOwner ? ' active' : '') + '" data-comp-mode="owner" onclick="setCompetitorViewMode(\'owner\')">Owner Preview</button>' +
            '</div>' +
            badgeHtml +
        '</div>' +
        '<div class="comp-verdict"><strong>' + verdictPrefix + '</strong> ' + verdictText + '</div>' +
        '<div class="comp-table-wrap"><table class="comp-table">' +
            '<thead><tr><th>Model</th><th>Power</th><th>Engine CC</th><th>Cylinders</th><th>Lift</th></tr></thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
        '</table></div>' +
        '<div class="comp-cards-grid">' + cardsHtml + '</div>' +
        '<p class="comp-disclaimer">Indicative Indian market specs vs nearest HP-class rivals (deltas relative to ' + tractor.name + '). Verify exact variant details on official spec sheets.</p>';
}

function openTractorModalByData(tractor) {
    bindTractorModalTabs();
    currentModalTractor = tractor;
    competitorViewMode = 'customer';
    var drive = getTractorDrive(tractor);
    var imgEl = document.getElementById('modal-tractor-img');
    if (imgEl) {
        imgEl.src = tractor.img;
        imgEl.alt = tractor.name;
    }
    var tabBar = document.querySelector('.tractor-modal-tabs');
    if (tabBar) tabBar.style.display = 'inline-flex';
    var trLabels = ['HP Category', 'Engine Capacity', 'Cylinders', 'Rated RPM', 'Lifting Capacity', 'Weight'];
    ['spec-lbl-1', 'spec-lbl-2', 'spec-lbl-3', 'spec-lbl-4', 'spec-lbl-5', 'spec-lbl-6'].forEach(function(id, i) {
        var el = document.getElementById(id);
        if (el) el.textContent = trLabels[i];
    });
    document.getElementById('modal-tractor-name').textContent = tractor.name;
    var badge = document.getElementById('modal-hp-badge');
    if (badge) { badge.textContent = tractor.hp.toUpperCase() + ' CATEGORY'; badge.style.background = ''; }
    var driveBadge = document.getElementById('modal-drive-badge');
    if (driveBadge) {
        driveBadge.textContent = drive;
        driveBadge.className = 'tractor-drive-badge' + (drive === '4WD' ? ' is-4wd' : '');
    }
    document.getElementById('modal-hp').textContent = tractor.hp;
    document.getElementById('modal-cc').textContent = tractor.cc;
    document.getElementById('modal-cylinders').textContent = tractor.cyl;
    document.getElementById('modal-rpm').textContent = tractor.rpm;
    document.getElementById('modal-lifting').textContent = tractor.lift;
    document.getElementById('modal-weight').textContent = tractor.weight;

    renderCompetitorAnalysis(tractor);
    setTractorModalTab('specs');

    document.getElementById('tractor-modal').style.display = 'flex';
    document.getElementById('tractor-modal').classList.add('active');
}

// Support older function signature if still called anywhere
function openTractorModal(index) {
    openTractorModalByData(tractorModels[index]);
}

function closeTractorModal() {
    document.getElementById('tractor-modal').style.display = 'none';
    document.getElementById('tractor-modal').classList.remove('active');
}

async function renderOwnerDashboard() {
    renderTractors();
    var result = await db.from('users').select('*').order('created_at', { ascending: true });
    var users = result.data || [];
    
    var uBody = document.getElementById('users-table-body');
    var html = '';
    for (var i = 0; i < users.length; i++) {
        var u = users[i];
        html += '<tr>';
        html += '<td>' + u.name + '</td>';
        html += '<td>' + u.phone + '</td>';
        html += '<td>' + u.role + '</td>';
        html += '<td>';
        html += '<button class="action-btn btn-edit" onclick="openUserEdit(\'' + u.id + '\')">Edit</button>';
        if (u.role !== 'Owner') {
            html += ' <button class="action-btn btn-delete" onclick="deleteUser(\'' + u.id + '\')">Remove</button>';
        }
        html += '</td>';
        html += '</tr>';
    }
    uBody.innerHTML = html;

    var mBody = document.getElementById('master-data-body');
    var masterHtml = '';
    
    var results = await Promise.all([
        db.from('visits').select('*').order('created_at', { ascending: false }),
        db.from('leads').select('*').order('created_at', { ascending: false }),
        db.from('finances').select('*').order('created_at', { ascending: false })
    ]);
    
    var visits = results[0].data || [];
    var leads = results[1].data || [];
    var finances = results[2].data || [];
    
    for (var i = 0; i < visits.length; i++) {
        var v = visits[i];
        masterHtml += '<tr><td>Visit</td><td>By ' + v.salesman_name + ' | ' + v.village + ' | ' + v.customer + ' (' + v.convinced + ')</td><td>';
        masterHtml += '<button class="action-btn btn-delete" onclick="deleteEntry(\'visits\', \'' + v.id + '\')">Delete</button>';
        masterHtml += '</td></tr>';
    }
    for (var i = 0; i < leads.length; i++) {
        var l = leads[i];
        masterHtml += '<tr><td>Lead</td><td>By ' + l.telecaller_name + ' | ' + l.type + ' | ' + l.customer + ' | ' + l.village + '</td><td>';
        masterHtml += '<button class="action-btn btn-delete" onclick="deleteEntry(\'leads\', \'' + l.id + '\')">Delete</button>';
        masterHtml += '</td></tr>';
    }
    for (var i = 0; i < finances.length; i++) {
        var f = finances[i];
        masterHtml += '<tr><td>Finance</td><td>' + f.financer_name + ' | \u20B9' + f.finance_amount + ' | Reg: ' + (f.registration_no || 'N') + '</td><td>';
        masterHtml += '<button class="action-btn btn-delete" onclick="deleteEntry(\'finances\', \'' + f.id + '\')">Delete</button>';
        masterHtml += '</td></tr>';
    }
    mBody.innerHTML = masterHtml;

    var sBody = document.getElementById('owner-spares-body');
    if (sBody) {
        var spareResults = await Promise.all([
            db.from('spare_orders').select('*').order('created_at', { ascending: false }),
            db.from('spare_countersales').select('*').order('created_at', { ascending: false }),
            db.from('spare_branch_transfers').select('*').order('created_at', { ascending: false })
        ]);
        var sOrders = spareResults[0].data || [];
        var sCountersales = spareResults[1].data || [];
        var sTransfers = spareResults[2].data || [];

        var spareHtml = '';
        for (var i = 0; i < sOrders.length; i++) {
            var o = sOrders[i];
            spareHtml += '<tr><td>Order</td><td>' + o.created_by_name + '</td><td>Amount: \u20B9' + o.amount_ordered + '</td><td>' + formatDateDDMMYYYY(o.created_at || o.timestamp) + '</td></tr>';
        }
        for (var i = 0; i < sCountersales.length; i++) {
            var c = sCountersales[i];
            var displayDate = formatDateOnlyDDMMYYYY(c.sale_date);
            spareHtml += '<tr><td>Countersale</td><td>' + c.created_by_name + '</td><td>Amount: \u20B9' + c.amount + ' (Sale Date: ' + displayDate + ')</td><td>' + formatDateDDMMYYYY(c.created_at) + '</td></tr>';
        }
        for (var i = 0; i < sTransfers.length; i++) {
            var t = sTransfers[i];
            var bName = t.branch_name || 'Unknown';
            var diffColor = t.difference < 0 ? 'var(--primary-red)' : 'green';
            spareHtml += '<tr><td>Branch Transfer (' + bName + ')</td><td>' + t.created_by_name + '</td><td>Parts Sent: \u20B9' + t.amount_sent + ' | Bill: \u20B9' + t.month_bill_amount + ' | <strong style="color: ' + diffColor + '">Diff: \u20B9' + t.difference + '</strong></td><td>' + formatDateDDMMYYYY(t.created_at) + '</td></tr>';
        }
        sBody.innerHTML = spareHtml;
    }
}

async function deleteUser(id) {
    if (!confirm('Are you sure?')) return;
    await db.from('users').delete().eq('id', id);
    await renderOwnerDashboard();
}

async function deleteEntry(table, id) {
    if (!confirm('Are you sure?')) return;
    await db.from(table).delete().eq('id', id);
    await renderOwnerDashboard();
}

// User Edit
var editingUserId = null;
async function openUserEdit(id) {
    editingUserId = id;
    var result = await db.from('users').select('*').eq('id', id).single();
    var u = result.data;
    if (!u) return;
    
    document.getElementById('edit-user-id').value = u.id;
    document.getElementById('edit-user-name').value = u.name;
    document.getElementById('edit-user-phone').value = u.phone;
    document.getElementById('edit-user-password').value = u.password;
    document.getElementById('edit-user-role').value = u.role;
    
    var m = document.getElementById('user-edit-modal');
    m.style.display = 'flex';
    m.classList.add('active');
}

document.getElementById('user-edit-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    var btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = 'Saving...';
    
    await db.from('users').update({
        name: document.getElementById('edit-user-name').value,
        phone: document.getElementById('edit-user-phone').value,
        password: document.getElementById('edit-user-password').value,
        role: document.getElementById('edit-user-role').value
    }).eq('id', editingUserId);
    
    var m = document.getElementById('user-edit-modal');
    m.style.display = 'none';
    m.classList.remove('active');
    btn.disabled = false; btn.textContent = 'Save Updates';
    await renderOwnerDashboard();
});

document.getElementById('cancel-user-edit-btn').addEventListener('click', function() {
    var m = document.getElementById('user-edit-modal');
    m.style.display = 'none';
    m.classList.remove('active');
});

// --- Manager Logic ---
var taskTypeSelect = document.getElementById('task-type');
var taskAssigneeSelect = document.getElementById('task-assignee');

taskTypeSelect.addEventListener('change', async function() {
    var type = taskTypeSelect.value;
    var targetRole = type === 'Sales' ? 'Salesman' : 'Serviceman';
    var result = await db.from('users').select('*').eq('role', targetRole);
    var users = result.data || [];
    
    var opts = '<option value="">-- Select Employee --</option>';
    for (var i = 0; i < users.length; i++) {
        opts += '<option value="' + users[i].id + '">' + users[i].name + '</option>';
    }
    taskAssigneeSelect.innerHTML = opts;
});

document.getElementById('assign-task-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    var assigneeId = taskAssigneeSelect.value;
    var assigneeName = taskAssigneeSelect.options[taskAssigneeSelect.selectedIndex].text;
    
    await db.from('tasks').insert([{
        timestamp: formatDateOnlyDDMMYYYY(new Date()),
        type: taskTypeSelect.value,
        assignee_id: assigneeId,
        assignee_name: assigneeName,
        details: document.getElementById('task-details').value
    }]);
    
    e.target.reset();
    await renderManagerDashboard();
});

async function renderManagerDashboard() {
    var result = await db.from('tasks').select('*').order('created_at', { ascending: false });
    var tasks = result.data || [];
    var html = '';
    for (var i = 0; i < tasks.length; i++) {
        var t = tasks[i];
        html += '<tr><td>' + formatDateOnlyDDMMYYYY(t.created_at || t.timestamp) + '</td><td>' + t.assignee_name + '</td><td>' + t.type + '</td><td>' + t.details + '</td></tr>';
    }
    document.getElementById('active-tasks-body').innerHTML = html;
    taskTypeSelect.dispatchEvent(new Event('change'));
}

// --- Telecaller Logic ---
var leadTypeSelect = document.getElementById('lead-type');
var leadDateLabel = document.getElementById('lead-date-label');

if (leadTypeSelect) {
    leadTypeSelect.addEventListener('change', function() {
        if (leadTypeSelect.value === 'Sales') {
            leadDateLabel.textContent = 'Expected Buying Date';
        } else {
            leadDateLabel.textContent = 'Expected Service Date';
        }
    });
}

document.getElementById('log-lead-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    var segment = leadTypeSelect.value;
    var expectedDate = document.getElementById('lead-date').value;
    var reminderDate = expectedDate;

    if (segment === 'Service' && expectedDate) {
        var d = new Date(expectedDate);
        d.setDate(d.getDate() - 5);
        reminderDate = d.toISOString().split('T')[0];
    }

    await db.from('leads').insert([{
        timestamp: formatDateOnlyDDMMYYYY(new Date()),
        telecaller_id: currentUser.id,
        telecaller_name: currentUser.name,
        type: segment,
        customer: document.getElementById('lead-customer').value,
        mobile: document.getElementById('lead-mobile').value,
        village: document.getElementById('lead-village').value,
        expected_date: expectedDate,
        reminder_date: reminderDate
    }]);
    
    e.target.reset();
    await renderTelecallerDashboard();
});

async function renderTelecallerDashboard() {
    var result = await db.from('leads').select('*').eq('telecaller_id', currentUser.id).order('created_at', { ascending: false });
    var myLeads = result.data || [];
    var today = new Date().toISOString().split('T')[0];
    var html = '';
    
    for (var i = 0; i < myLeads.length; i++) {
        var l = myLeads[i];
        var isDue = l.reminder_date <= today;
        var reminderDisplay = formatDateOnlyDDMMYYYY(l.reminder_date);
        var reminderHtml = isDue ? '<strong style="color: var(--primary-red);">' + reminderDisplay + ' (CALL NOW)</strong>' : reminderDisplay;
        html += '<tr><td>' + formatDateOnlyDDMMYYYY(l.created_at || l.timestamp) + '</td><td>' + l.type + '</td><td>' + l.customer + '</td><td>' + l.mobile + '</td><td>' + l.village + '</td><td>' + formatDateOnlyDDMMYYYY(l.expected_date) + '</td><td>' + reminderHtml + '</td></tr>';
    }
    document.getElementById('telecaller-history-body').innerHTML = html;
}

// --- Salesman Logic ---
document.getElementById('salesman-visit-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    var fileInput = document.getElementById('visit-photo');
    var photoUrl = 'No Photo';
    if (fileInput.files && fileInput.files[0]) {
        photoUrl = 'Photo Uploaded';
    }

    await db.from('visits').insert([{
        timestamp: formatDateOnlyDDMMYYYY(new Date()),
        salesman_id: currentUser.id,
        salesman_name: currentUser.name,
        village: document.getElementById('visit-village').value,
        customer: document.getElementById('visit-customer').value,
        mobile: document.getElementById('visit-mobile').value,
        convinced: document.getElementById('visit-convinced').value,
        photo_url: photoUrl
    }]);
    
    e.target.reset();
    alert('Visit logged successfully!');
});

async function renderSalesmanDashboard() {
    var results = await Promise.all([
        db.from('tasks').select('*').eq('assignee_id', currentUser.id),
        db.from('leads').select('*').eq('type', 'Sales')
    ]);
    var myTasks = results[0].data || [];
    var salesLeads = results[1].data || [];
    
    var tasksHtml = myTasks.length > 0 ? '' : 'No tasks assigned today.';
    for (var i = 0; i < myTasks.length; i++) {
        tasksHtml += '<div style="padding: 8px; border-bottom: 1px solid #eee;"><strong>' + formatDateOnlyDDMMYYYY(myTasks[i].created_at || myTasks[i].timestamp) + ':</strong> ' + myTasks[i].details + '</div>';
    }
    document.getElementById('salesman-tasks-list').innerHTML = tasksHtml;

    var leadsHtml = salesLeads.length > 0 ? '' : 'No sales leads available.';
    for (var i = 0; i < salesLeads.length; i++) {
        leadsHtml += '<div style="padding: 8px; border-bottom: 1px solid #eee;"><strong>' + salesLeads[i].village + ':</strong> ' + salesLeads[i].customer + ' (' + salesLeads[i].mobile + ') <br><small>Logged by ' + salesLeads[i].telecaller_name + '</small></div>';
    }
    document.getElementById('salesman-leads-list').innerHTML = leadsHtml;
}

// --- Serviceman Logic ---
async function renderServicemanDashboard() {
    var results = await Promise.all([
        db.from('tasks').select('*').eq('assignee_id', currentUser.id),
        db.from('leads').select('*').eq('type', 'Service')
    ]);
    var myTasks = results[0].data || [];
    var serviceLeads = results[1].data || [];

    var tasksHtml = myTasks.length > 0 ? '' : 'No tasks assigned today.';
    for (var i = 0; i < myTasks.length; i++) {
        tasksHtml += '<div style="padding: 8px; border-bottom: 1px solid #eee;"><strong>' + formatDateOnlyDDMMYYYY(myTasks[i].created_at || myTasks[i].timestamp) + ':</strong> ' + myTasks[i].details + '</div>';
    }
    document.getElementById('serviceman-tasks-list').innerHTML = tasksHtml;

    var leadsHtml = serviceLeads.length > 0 ? '' : 'No service leads available.';
    for (var i = 0; i < serviceLeads.length; i++) {
        leadsHtml += '<div style="padding: 8px; border-bottom: 1px solid #eee;"><strong>' + serviceLeads[i].village + ':</strong> ' + serviceLeads[i].customer + ' (' + serviceLeads[i].mobile + ') <br><small>Logged by ' + serviceLeads[i].telecaller_name + '</small></div>';
    }
    document.getElementById('serviceman-leads-list').innerHTML = leadsHtml;
}

// --- Finance Logic ---
document.getElementById('finance-entry-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    await db.from('finances').insert([{
        financer_name: document.getElementById('fin-name').value,
        finance_amount: document.getElementById('fin-amount').value,
        registration_yn: document.getElementById('fin-reg-yn').value,
        date_of_registration: document.getElementById('fin-date').value,
        registration_no: document.getElementById('fin-reg-no').value,
        fresh_exchange: document.getElementById('fin-type').value,
        edit_history: [],
        last_edited_at: 'Never'
    }]);
    
    e.target.reset();
    await renderFinanceDashboard();
});

document.getElementById('btn-search-finance').addEventListener('click', renderFinanceDashboard);
document.getElementById('fin-search').addEventListener('keyup', function(e) {
    if (e.key === 'Enter') renderFinanceDashboard();
});

async function renderFinanceDashboard() {
    var searchQuery = document.getElementById('fin-search').value.toLowerCase();
    
    var query = db.from('finances').select('*').order('created_at', { ascending: false });
    if (searchQuery) {
        query = query.ilike('registration_no', '%' + searchQuery + '%');
    }
    
    var result = await query;
    var finances = result.data || [];
    var tbody = document.getElementById('finance-table-body');

    if (finances.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; color: var(--text-light);">No matching records found.</td></tr>';
        return;
    }

    var html = '';
    for (var i = 0; i < finances.length; i++) {
        var f = finances[i];
        html += '<tr>';
        html += '<td>' + f.financer_name + '</td>';
        html += '<td>\u20B9' + f.finance_amount + '</td>';
        html += '<td>' + f.registration_yn + '</td>';
        html += '<td>' + formatDateOnlyDDMMYYYY(f.date_of_registration) + '</td>';
        html += '<td>' + (f.registration_no || '-') + '</td>';
        html += '<td>' + f.fresh_exchange + '</td>';
        html += '<td style="font-size: 0.8rem; color: var(--text-light);">' + formatDateDDMMYYYY(f.last_edited_at) + '</td>';
        html += '<td><button class="action-btn btn-edit" onclick="openFinanceEdit(\'' + f.id + '\')">Edit</button></td>';
        html += '</tr>';
    }
    tbody.innerHTML = html;
}

var editingFinanceId = null;

async function openFinanceEdit(id) {
    editingFinanceId = id;
    var result = await db.from('finances').select('*').eq('id', id).single();
    var record = result.data;
    if (!record) return;
    
    document.getElementById('edit-fin-id').value = record.id;
    document.getElementById('edit-fin-name').value = record.financer_name;
    document.getElementById('edit-fin-amount').value = record.finance_amount;
    document.getElementById('edit-fin-reg-yn').value = record.registration_yn;
    document.getElementById('edit-fin-date').value = record.date_of_registration;
    document.getElementById('edit-fin-reg-no').value = record.registration_no;
    document.getElementById('edit-fin-type').value = record.fresh_exchange;
    
    var modal = document.getElementById('finance-edit-modal');
    modal.style.display = 'flex';
    modal.classList.add('active');
}

document.getElementById('finance-edit-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    var timestamp = formatDateDDMMYYYY(new Date());
    var btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = 'Saving...';
    
    var existingResult = await db.from('finances').select('edit_history').eq('id', editingFinanceId).single();
    var history = existingResult.data ? existingResult.data.edit_history : [];
    history.push({ editedBy: currentUser.name, timestamp: timestamp });

    await db.from('finances').update({
        financer_name: document.getElementById('edit-fin-name').value,
        finance_amount: document.getElementById('edit-fin-amount').value,
        registration_yn: document.getElementById('edit-fin-reg-yn').value,
        date_of_registration: document.getElementById('edit-fin-date').value,
        registration_no: document.getElementById('edit-fin-reg-no').value,
        fresh_exchange: document.getElementById('edit-fin-type').value,
        last_edited_at: timestamp,
        edit_history: history
    }).eq('id', editingFinanceId);
    
    var modal = document.getElementById('finance-edit-modal');
    modal.style.display = 'none';
    modal.classList.remove('active');
    btn.disabled = false; btn.textContent = 'Save Updates';
    
    await renderFinanceDashboard();
    if (currentUser && currentUser.role === 'Owner') await renderOwnerDashboard();
});

document.getElementById('cancel-finance-edit-btn').addEventListener('click', function() {
    var modal = document.getElementById('finance-edit-modal');
    modal.style.display = 'none';
    modal.classList.remove('active');
});

// --- Spare Incharge Logic ---
if (document.getElementById('spare-order-form')) {
    document.getElementById('spare-order-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        var amount = document.getElementById('spare-order-amount').value;
        var { error } = await db.from('spare_orders').insert([{
            amount_ordered: amount,
            created_by_id: currentUser.id,
            created_by_name: currentUser.name,
            timestamp: formatDateDDMMYYYY(new Date())
        }]);
        if (error) { alert("Error logging order: " + error.message); return; }
        e.target.reset();
        await renderSpareInchargeDashboard();
    });

    document.getElementById('spare-countersale-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        var amount = document.getElementById('spare-cs-amount').value;
        var date = document.getElementById('spare-cs-date').value;
        var { error } = await db.from('spare_countersales').insert([{
            amount: amount,
            sale_date: date,
            created_by_id: currentUser.id,
            created_by_name: currentUser.name
        }]);
        if (error) { alert("Error saving sale: " + error.message); return; }
        e.target.reset();
        await renderSpareInchargeDashboard();
    });

    document.getElementById('spare-transfer-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        var branch = document.getElementById('spare-transfer-branch').value;
        var sent = parseFloat(document.getElementById('spare-transfer-sent').value);
        var billed = parseFloat(document.getElementById('spare-transfer-billed').value);
        var difference = billed - sent;
        var { error } = await db.from('spare_branch_transfers').insert([{
            branch_name: branch,
            amount_sent: sent,
            month_bill_amount: billed,
            difference: difference,
            created_by_id: currentUser.id,
            created_by_name: currentUser.name
        }]);
        if (error) { alert("Error recording transfer: " + error.message); return; }
        e.target.reset();
        await renderSpareInchargeDashboard();
    });
}

async function renderSpareInchargeDashboard() {
    var results = await Promise.all([
        db.from('spare_orders').select('*').eq('created_by_id', currentUser.id),
        db.from('spare_countersales').select('*').eq('created_by_id', currentUser.id),
        db.from('spare_branch_transfers').select('*').eq('created_by_id', currentUser.id)
    ]);
    
    var orders = results[0].data || [];
    var countersales = results[1].data || [];
    var transfers = results[2].data || [];
    
    var allLogs = [];
    for (var i = 0; i < orders.length; i++) {
        allLogs.push({ type: 'Order', details: 'Amount: \u20B9' + orders[i].amount_ordered, date: new Date(orders[i].created_at) });
    }
    for (var i = 0; i < countersales.length; i++) {
        var displayDate = formatDateOnlyDDMMYYYY(countersales[i].sale_date);
        allLogs.push({ type: 'Countersale', details: 'Amount: \u20B9' + countersales[i].amount + ' (Sale Date: ' + displayDate + ')', date: new Date(countersales[i].created_at) });
    }
    for (var i = 0; i < transfers.length; i++) {
        var diffColor = transfers[i].difference < 0 ? 'var(--primary-red)' : 'green';
        var bName = transfers[i].branch_name || 'Unknown';
        var details = 'Branch: ' + bName + ' | Sent: \u20B9' + transfers[i].amount_sent + ' | Billed: \u20B9' + transfers[i].month_bill_amount + ' | <strong style="color: ' + diffColor + '">Diff: \u20B9' + transfers[i].difference + '</strong>';
        allLogs.push({ type: 'Branch Transfer', details: details, date: new Date(transfers[i].created_at) });
    }
    
    allLogs.sort(function(a, b) { return b.date - a.date; });
    
    var html = '';
    for (var i = 0; i < allLogs.length; i++) {
        html += '<tr><td>' + allLogs[i].type + '</td><td>' + allLogs[i].details + '</td><td>' + formatDateDDMMYYYY(allLogs[i].date) + '</td></tr>';
    }
    
    document.getElementById('spare-history-body').innerHTML = html;
}

// --- Master Accounts Analytics Dashboard ---
var analyticsRawData = null;
var analyticsCharts = {};
var analyticsState = {
    source: 'live',
    range: 'all',
    pieMode: 'activity',
    trendMode: 'spares',
    tableMode: 'branches'
};
var analyticsControlsBound = false;

function buildSampleAnalyticsData() {
    var now = new Date();
    function isoDaysAgo(yearOffsetMonths, day) {
        var d = new Date(now.getFullYear(), now.getMonth() - yearOffsetMonths, day || 14);
        return d.toISOString();
    }
    function ymdMonthsAgo(mAgo, day) {
        var d = new Date(now.getFullYear(), now.getMonth() - mAgo, day || 14);
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    var sampleUsers = [
        { id: 'u1', name: 'Vihan', role: 'Owner', created_at: isoDaysAgo(11, 1) },
        { id: 'u2', name: 'Mahesh Raut', role: 'Manager', created_at: isoDaysAgo(11, 2) },
        { id: 'u3', name: 'Ritu Deshmukh', role: 'Spare Incharge', created_at: isoDaysAgo(11, 3) },
        { id: 'u4', name: 'Amit Patle', role: 'Salesman', created_at: isoDaysAgo(11, 4) },
        { id: 'u5', name: 'Rajesh Rahangdale', role: 'Salesman', created_at: isoDaysAgo(10, 5) },
        { id: 'u6', name: 'Pooja Meshram', role: 'Telecaller', created_at: isoDaysAgo(10, 6) },
        { id: 'u7', name: 'Sneha Katre', role: 'Telecaller', created_at: isoDaysAgo(9, 7) },
        { id: 'u8', name: 'Sandeep Bisen', role: 'Finance', created_at: isoDaysAgo(9, 8) },
        { id: 'u9', name: 'Nilesh Tembhare', role: 'Serviceman', created_at: isoDaysAgo(8, 9) }
    ];

    var spareOrdersMonthly = [495000, 560000, 680000, 530000, 510000, 390000, 485000, 440000, 510000, 590000, 460000, 420000];
    var spareCsMonthly = [268000, 282000, 348000, 262000, 238000, 192000, 228000, 205000, 245000, 295000, 210000, 185000];
    var leadsMonthly = [10, 12, 16, 11, 9, 7, 9, 8, 10, 13, 8, 7];
    var visitsMonthly = [8, 9, 13, 8, 7, 5, 7, 6, 7, 10, 6, 5];
    var convPctTarget = [75, 67, 77, 75, 71, 60, 57, 67, 57, 70, 67, 60];
    var villages = ['Goregaon', 'Tirora', 'Deori', 'Amgaon', 'Sadak Arjuni', 'Salekasa', 'Saundad', 'Morgaon'];
    var financers = ['Mahindra', 'Sundaram', 'Chola', 'Indus', 'Shriram', 'Kotak'];
    var branches = ['Deori', 'Amgaon', 'Arjuni Moregaon', 'Saundad', 'Tirora'];

    var tasks = [], leads = [], visits = [], finances = [], spareOrders = [], spareCountersales = [], spareTransfers = [];

    for (var m = 0; m < 12; m++) {
        // Spare orders & multiple countersales per month for realistic averages
        spareOrders.push({ amount_ordered: spareOrdersMonthly[m], created_by_name: 'Ritu Deshmukh', created_at: isoDaysAgo(m, 6) });
        var csParts = m % 2 === 0 ? 12 : 14;
        var baseUnit = Math.round(spareCsMonthly[m] / csParts);
        for (var c = 0; c < csParts; c++) {
            var jitter = (c % 3 - 1) * 1800;
            spareCountersales.push({ amount: Math.max(5000, baseUnit + jitter), sale_date: ymdMonthsAgo(m, Math.min(26, 2 + c * 2)), created_by_name: 'Ritu Deshmukh', created_at: isoDaysAgo(m, Math.min(26, 2 + c * 2)) });
        }

        // Branch transfers
        branches.forEach(function(b, bi) {
            var sent = 45000 + bi * 14000 + (m % 3) * 8000;
            var diff = bi === 1 ? 3000 : -(4000 + bi * 2500);
            spareTransfers.push({ branch_name: b, amount_sent: sent, month_bill_amount: sent + diff, difference: diff, created_by_name: 'Ritu Deshmukh', created_at: isoDaysAgo(m, 20) });
        });

        // Tasks
        tasks.push({ type: 'Sales', assignee_name: 'Amit Patle', details: 'Follow up in ' + villages[m % villages.length], created_at: isoDaysAgo(m, 5) });
        tasks.push({ type: 'Sales', assignee_name: 'Rajesh Rahangdale', details: 'Demo visit in ' + villages[(m + 2) % villages.length], created_at: isoDaysAgo(m, 11) });
        tasks.push({ type: 'Service', assignee_name: 'Nilesh Tembhare', details: 'Routine service in ' + villages[(m + 4) % villages.length], created_at: isoDaysAgo(m, 16) });

        // Leads
        for (var l = 0; l < leadsMonthly[m]; l++) {
            leads.push({
                telecaller_name: l % 2 === 0 ? 'Pooja Meshram' : 'Sneha Katre',
                type: l % 4 === 0 ? 'Service' : 'Sales',
                village: villages[(m + l) % villages.length],
                created_at: isoDaysAgo(m, Math.min(27, 2 + l))
            });
        }

        // Visits
        var yesNeeded = Math.round(visitsMonthly[m] * convPctTarget[m] / 100);
        for (var v = 0; v < visitsMonthly[m]; v++) {
            visits.push({
                salesman_name: v % 2 === 0 ? 'Amit Patle' : 'Rajesh Rahangdale',
                village: villages[(m + v + 1) % villages.length],
                convinced: v < yesNeeded ? 'Yes' : 'No',
                created_at: isoDaysAgo(m, Math.min(27, 3 + v * 2))
            });
        }

        // Finance deals
        var dealCount = m === 2 ? 9 : (m % 3 === 0 ? 7 : 5);
        for (var f = 0; f < dealCount; f++) {
            var isFresh = f % 4 !== 0;
            var isReg = !(m === 0 && f === 0) && (f % 7 !== 0);
            finances.push({
                financer_name: financers[(m + f) % financers.length],
                finance_amount: String((isFresh ? 440000 : 285000) + ((f * 35000) % 120000)),
                registration_yn: isReg ? 'Y' : 'N',
                fresh_exchange: isFresh ? 'Fresh' : 'Exchange',
                date_of_registration: ymdMonthsAgo(m, Math.min(26, 4 + f * 2)),
                created_at: isoDaysAgo(m, Math.min(26, 4 + f * 2))
            });
        }
    }

    return { users: sampleUsers, tasks: tasks, leads: leads, visits: visits, finances: finances, spareOrders: spareOrders, spareCountersales: spareCountersales, spareTransfers: spareTransfers };
}

function setAnalyticsSource(source) {
    analyticsState.source = source;
    var liveBtn = document.getElementById('analytics-mode-live');
    var sampleBtn = document.getElementById('analytics-mode-sample');
    var sampleBanner = document.getElementById('analytics-sample-banner');
    var updatedEl = document.getElementById('analytics-last-updated');
    if (liveBtn) liveBtn.classList.toggle('active', source === 'live');
    if (sampleBtn) sampleBtn.classList.toggle('active', source === 'sample');
    if (sampleBanner) sampleBanner.style.display = source === 'sample' ? 'block' : 'none';

    if (source === 'sample') {
        if (updatedEl) updatedEl.textContent = 'Previewing simulated 12-month dataset for Model Automobiles (Gondia)';
        renderMasterAnalytics();
    } else {
        loadMasterAnalytics();
    }
}

function escapeAnalyticsHtml(val) {
    return String(val == null ? '' : val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function parseMoney(val) {
    var num = parseFloat(String(val == null ? '' : val).replace(/[^0-9.-]/g, ''));
    return isNaN(num) ? 0 : num;
}

function formatINR(num) {
    return '\u20B9' + Math.round(num || 0).toLocaleString('en-IN');
}

function formatCompactINR(num) {
    var n = Number(num) || 0;
    var sign = n < 0 ? '-' : '';
    var abs = Math.abs(n);
    if (abs >= 10000000) return sign + '\u20B9' + (abs / 10000000).toFixed(2) + 'Cr';
    if (abs >= 100000) return sign + '\u20B9' + (abs / 100000).toFixed(2) + 'L';
    if (abs >= 1000) return sign + '\u20B9' + (abs / 1000).toFixed(1) + 'k';
    return sign + '\u20B9' + Math.round(abs);
}

function parseRecordDate(str) {
    if (!str) return null;
    if (str instanceof Date) return isNaN(str.getTime()) ? null : str;
    var s = String(str).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
        var d1 = new Date(s);
        return isNaN(d1.getTime()) ? null : d1;
    }
    var slashParts = s.split(/[\/\s]/);
    if (slashParts.length >= 3 && slashParts[0].length <= 2) {
        var d2 = new Date(Number(slashParts[2]), Number(slashParts[1]) - 1, Number(slashParts[0]));
        if (!isNaN(d2.getTime())) return d2;
    }
    var fallback = new Date(s);
    return isNaN(fallback.getTime()) ? null : fallback;
}

function getMonthKey(dateObj) {
    return dateObj.getFullYear() + '-' + String(dateObj.getMonth() + 1).padStart(2, '0');
}

function getTrailingMonths(count) {
    var months = [];
    var now = new Date();
    var shortNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (var i = count - 1; i >= 0; i--) {
        var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({
            key: getMonthKey(d),
            label: shortNames[d.getMonth()],
            fullLabel: shortNames[d.getMonth()] + ' ' + String(d.getFullYear()).slice(-2)
        });
    }
    return months;
}

function filterByRange(rows, dateGetter, range) {
    if (range === 'all') return rows.slice();
    var now = new Date();
    var cutoff = null;
    if (range === 'year') {
        cutoff = new Date(now.getFullYear(), 0, 1);
    } else {
        var days = Number(range) || 30;
        cutoff = new Date(now.getTime() - days * 86400000);
    }
    return rows.filter(function(r) {
        var d = parseRecordDate(dateGetter(r));
        return d && d >= cutoff;
    });
}

function destroyAnalyticsChart(key) {
    if (analyticsCharts[key]) {
        analyticsCharts[key].destroy();
        delete analyticsCharts[key];
    }
}

function bindAnalyticsControls() {
    if (analyticsControlsBound) return;
    analyticsControlsBound = true;

    var rangeEl = document.getElementById('analytics-range-filter');
    if (rangeEl) {
        rangeEl.addEventListener('change', function() {
            analyticsState.range = rangeEl.value;
            renderMasterAnalytics();
        });
    }

    var refreshBtn = document.getElementById('analytics-refresh-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', function() {
            if (analyticsState.source === 'sample') {
                renderMasterAnalytics();
            } else {
                loadMasterAnalytics();
            }
        });
    }

    var liveBtn = document.getElementById('analytics-mode-live');
    if (liveBtn) {
        liveBtn.addEventListener('click', function() { setAnalyticsSource('live'); });
    }
    var sampleBtn = document.getElementById('analytics-mode-sample');
    if (sampleBtn) {
        sampleBtn.addEventListener('click', function() { setAnalyticsSource('sample'); });
    }

    document.querySelectorAll('#pie-mode-tabs .analytics-tab-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            document.querySelectorAll('#pie-mode-tabs .analytics-tab-btn').forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            analyticsState.pieMode = btn.getAttribute('data-pie');
            renderBusinessPie();
        });
    });

    document.querySelectorAll('#trend-mode-tabs .analytics-tab-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            document.querySelectorAll('#trend-mode-tabs .analytics-tab-btn').forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            analyticsState.trendMode = btn.getAttribute('data-trend');
            renderMonthlyTrend();
        });
    });

    document.querySelectorAll('#table-mode-tabs .analytics-tab-btn').forEach(function(btn) {
        btn.addEventListener('click', function() {
            document.querySelectorAll('#table-mode-tabs .analytics-tab-btn').forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            analyticsState.tableMode = btn.getAttribute('data-tbl');
            renderRightRankTable();
        });
    });
}

async function loadMasterAnalytics() {
    bindAnalyticsControls();
    var loadingEl = document.getElementById('analytics-loading');
    var errorEl = document.getElementById('analytics-error');
    if (loadingEl) loadingEl.style.display = 'block';
    if (errorEl) { errorEl.style.display = 'none'; errorEl.textContent = ''; }

    try {
        var results = await Promise.all([
            db.from('users').select('id,name,role,created_at'),
            db.from('tasks').select('*'),
            db.from('leads').select('*'),
            db.from('visits').select('*'),
            db.from('finances').select('*'),
            db.from('spare_orders').select('*'),
            db.from('spare_countersales').select('*'),
            db.from('spare_branch_transfers').select('*')
        ]);

        var firstErr = results.find(function(r) { return r && r.error; });
        if (firstErr) throw firstErr.error;

        analyticsRawData = {
            users: results[0].data || [],
            tasks: results[1].data || [],
            leads: results[2].data || [],
            visits: results[3].data || [],
            finances: results[4].data || [],
            spareOrders: results[5].data || [],
            spareCountersales: results[6].data || [],
            spareTransfers: results[7].data || []
        };

        var updatedEl = document.getElementById('analytics-last-updated');
        if (updatedEl) {
            updatedEl.textContent = 'Live metrics synced from Supabase • Last updated ' + formatDateDDMMYYYY(new Date());
        }

        renderMasterAnalytics();
    } catch (err) {
        if (errorEl) {
            errorEl.textContent = 'Could not load analytics data: ' + (err && err.message ? err.message : 'Database unreachable');
            errorEl.style.display = 'block';
        }
    } finally {
        if (loadingEl) loadingEl.style.display = 'none';
    }
}

function getAnalyticsActiveData() {
    if (analyticsState.source === 'sample') return buildSampleAnalyticsData();
    return analyticsRawData;
}

function getAnalyticsFiltered() {
    var src = getAnalyticsActiveData();
    var r = analyticsState.range;
    return {
        users: src.users,
        tasks: filterByRange(src.tasks, function(x) { return x.created_at || x.timestamp; }, r),
        leads: filterByRange(src.leads, function(x) { return x.created_at || x.timestamp; }, r),
        visits: filterByRange(src.visits, function(x) { return x.created_at || x.timestamp; }, r),
        finances: filterByRange(src.finances, function(x) { return x.date_of_registration || x.created_at; }, r),
        spareOrders: filterByRange(src.spareOrders, function(x) { return x.created_at || x.timestamp; }, r),
        spareCountersales: filterByRange(src.spareCountersales, function(x) { return x.sale_date || x.created_at; }, r),
        spareTransfers: filterByRange(src.spareTransfers, function(x) { return x.created_at; }, r)
    };
}

function getChartTheme() {
    var dark = document.body.classList.contains('dark-mode');
    return {
        text: dark ? '#cbd5e1' : '#475569',
        grid: dark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)',
        blue: '#005a9e',
        teal: '#1f9d6b',
        amber: '#f39c12',
        red: '#e53935',
        purple: '#7c3aed',
        slate: '#64748b',
        cyan: '#0891b2'
    };
}

function refreshAnalyticsTheme() {
    var tab = document.getElementById('owner-master-accounts-tab');
    if (getAnalyticsActiveData() && tab && tab.style.display !== 'none') {
        renderMasterAnalytics();
    }
}

function renderMasterAnalytics() {
    if (!getAnalyticsActiveData()) return;
    var data = getAnalyticsFiltered();
    var theme = getChartTheme();

    // KPI Strip
    var totalFinAmt = data.finances.reduce(function(sum, f) { return sum + parseMoney(f.finance_amount); }, 0);
    var freshCount = data.finances.filter(function(f) { return String(f.fresh_exchange || '').toLowerCase() === 'fresh'; }).length;
    var exchangeCount = data.finances.length - freshCount;
    var totalSpareSales = data.spareCountersales.reduce(function(sum, c) { return sum + parseMoney(c.amount); }, 0);
    var totalSpareOrders = data.spareOrders.reduce(function(sum, o) { return sum + parseMoney(o.amount_ordered); }, 0);
    var totalBranchBills = data.spareTransfers.reduce(function(sum, t) { return sum + parseMoney(t.month_bill_amount); }, 0);

    document.getElementById('kpi-finance-total').textContent = formatCompactINR(totalFinAmt);
    document.getElementById('kpi-finance-sub').textContent = data.finances.length + ' deal(s) • ' + freshCount + ' Fresh';
    document.getElementById('kpi-spare-sales').textContent = formatCompactINR(totalSpareSales);
    document.getElementById('kpi-spare-sales-sub').textContent = data.spareCountersales.length + ' countersale(s)';
    document.getElementById('kpi-spare-orders').textContent = formatCompactINR(totalSpareOrders);
    document.getElementById('kpi-spare-orders-sub').textContent = data.spareOrders.length + ' order(s)';
    document.getElementById('kpi-team-total').textContent = data.users.length + ' Staff';
    document.getElementById('kpi-ops-sub').textContent = data.leads.length + ' leads • ' + data.visits.length + ' visits • ' + data.tasks.length + ' tasks';

    // Card 1: Gauge (Spare Billing Ratio = (Countersales + Branch Bills) / Orders)
    var recovered = totalSpareSales + totalBranchBills;
    var ratio = totalSpareOrders > 0 ? Math.min(100, Math.round((recovered / totalSpareOrders) * 100)) : 0;
    var angle = -90 + (ratio / 100) * 180;
    var needle = document.getElementById('analytics-gauge-needle');
    if (needle) needle.style.transform = 'rotate(' + angle + 'deg)';
    document.getElementById('analytics-gauge-value').textContent = ratio + '%';
    document.getElementById('analytics-gauge-note').textContent = formatCompactINR(recovered) + ' of ' + formatCompactINR(totalSpareOrders) + ' recovered';

    if (typeof Chart === 'undefined') return;

    var months6 = getTrailingMonths(6);
    var prevKey = months6[months6.length - 2].key;
    var currKey = months6[months6.length - 1].key;

    // Card 2: Visit Conversion Rate (Mini Bar)
    var convCounts = months6.map(function(m) {
        var rows = data.visits.filter(function(v) {
            var d = parseRecordDate(v.created_at || v.timestamp);
            return d && getMonthKey(d) === m.key;
        });
        if (!rows.length) return 0;
        var yes = rows.filter(function(v) { return String(v.convinced || '').toLowerCase() === 'yes'; }).length;
        return Math.round((yes / rows.length) * 100);
    });
    var totalYes = data.visits.filter(function(v) { return String(v.convinced || '').toLowerCase() === 'yes'; }).length;
    var overallConv = data.visits.length ? Math.round((totalYes / data.visits.length) * 100) : 0;
    document.getElementById('analytics-conv-pill').textContent = overallConv + '% (' + data.visits.length + ')';
    document.getElementById('analytics-conv-prev').textContent = convCounts[convCounts.length - 2] + '%';
    document.getElementById('analytics-conv-curr').textContent = convCounts[convCounts.length - 1] + '%';

    destroyAnalyticsChart('convBar');
    analyticsCharts.convBar = new Chart(document.getElementById('chart-conversion-bar'), {
        type: 'bar',
        data: {
            labels: months6.map(function(m) { return m.label; }),
            datasets: [{ data: convCounts, backgroundColor: theme.blue, borderRadius: 2, barPercentage: 0.7 }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: function(c) { return c.parsed.y + '% convinced'; } } } },
            scales: {
                y: { min: 0, max: 100, ticks: { stepSize: 50, color: theme.text, font: { size: 9 }, callback: function(v) { return v + '%'; } }, grid: { color: theme.grid } },
                x: { ticks: { color: theme.text, font: { size: 9 } }, grid: { display: false } }
            }
        }
    });

    // Card 3: Finance Registration Rate (Mini Line)
    var regRates = months6.map(function(m) {
        var rows = data.finances.filter(function(f) {
            var d = parseRecordDate(f.date_of_registration || f.created_at);
            return d && getMonthKey(d) === m.key;
        });
        if (!rows.length) return 0;
        var yes = rows.filter(function(f) { return String(f.registration_yn || '').toUpperCase() === 'Y'; }).length;
        return Math.round((yes / rows.length) * 100);
    });
    var totalRegYes = data.finances.filter(function(f) { return String(f.registration_yn || '').toUpperCase() === 'Y'; }).length;
    var overallReg = data.finances.length ? Math.round((totalRegYes / data.finances.length) * 100) : 0;
    document.getElementById('analytics-reg-pill').textContent = overallReg + '% Reg';
    document.getElementById('analytics-fin-fresh').textContent = String(freshCount);
    document.getElementById('analytics-fin-exchange').textContent = String(exchangeCount);

    destroyAnalyticsChart('regLine');
    analyticsCharts.regLine = new Chart(document.getElementById('chart-finance-reg-line'), {
        type: 'line',
        data: {
            labels: months6.map(function(m) { return m.label; }),
            datasets: [{ data: regRates, borderColor: theme.blue, backgroundColor: theme.blue, borderWidth: 2, pointRadius: 3, tension: 0.25 }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: function(c) { return c.parsed.y + '% registered'; } } } },
            scales: {
                y: { min: 0, max: 100, ticks: { stepSize: 50, color: theme.text, font: { size: 9 }, callback: function(v) { return v + '%'; } }, grid: { color: theme.grid } },
                x: { ticks: { color: theme.text, font: { size: 9 } }, grid: { display: false } }
            }
        }
    });

    // Card 4: Avg Countersale Value (Mini Area)
    var avgCsByMonth = months6.map(function(m) {
        var rows = data.spareCountersales.filter(function(c) {
            var d = parseRecordDate(c.sale_date || c.created_at);
            return d && getMonthKey(d) === m.key;
        });
        if (!rows.length) return 0;
        var sum = rows.reduce(function(s, r) { return s + parseMoney(r.amount); }, 0);
        return Math.round(sum / rows.length);
    });
    var overallAvgCs = data.spareCountersales.length ? totalSpareSales / data.spareCountersales.length : 0;
    document.getElementById('analytics-avg-pill').textContent = formatCompactINR(overallAvgCs);
    document.getElementById('analytics-cs-prev').textContent = formatCompactINR(avgCsByMonth[avgCsByMonth.length - 2]);
    document.getElementById('analytics-cs-curr').textContent = formatCompactINR(avgCsByMonth[avgCsByMonth.length - 1]);

    destroyAnalyticsChart('csArea');
    analyticsCharts.csArea = new Chart(document.getElementById('chart-countersale-area'), {
        type: 'line',
        data: {
            labels: months6.map(function(m) { return m.label; }),
            datasets: [{ data: avgCsByMonth, borderColor: theme.blue, backgroundColor: 'rgba(0, 90, 158, 0.25)', fill: true, borderWidth: 2, pointRadius: 2, tension: 0.3 }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: function(c) { return formatINR(c.parsed.y); } } } },
            scales: {
                y: { beginAtZero: true, ticks: { maxTicksLimit: 3, color: theme.text, font: { size: 9 }, callback: function(v) { return formatCompactINR(v); } }, grid: { color: theme.grid } },
                x: { ticks: { color: theme.text, font: { size: 9 } }, grid: { display: false } }
            }
        }
    });

    // Row 2 & Row 3
    renderBusinessPie();
    renderMonthlyTrend();
    renderEmployeeRankTable();
    renderRightRankTable();
}

function renderBusinessPie() {
    if (!getAnalyticsActiveData() || typeof Chart === 'undefined') return;
    var data = getAnalyticsFiltered();
    var theme = getChartTheme();
    var palette = [theme.blue, theme.teal, '#88c057', theme.amber, theme.red, theme.purple, theme.cyan];

    var labels = [];
    var values = [];
    var isMoney = false;

    if (analyticsState.pieMode === 'activity') {
        labels = ['Tasks', 'Leads', 'Visits', 'Finance', 'Spare Orders', 'Countersales', 'Transfers'];
        values = [data.tasks.length, data.leads.length, data.visits.length, data.finances.length, data.spareOrders.length, data.spareCountersales.length, data.spareTransfers.length];
    } else if (analyticsState.pieMode === 'financers') {
        isMoney = true;
        var fMap = {};
        data.finances.forEach(function(f) {
            var k = f.financer_name || 'Unknown';
            fMap[k] = (fMap[k] || 0) + parseMoney(f.finance_amount);
        });
        labels = Object.keys(fMap);
        values = labels.map(function(k) { return fMap[k]; });
    } else {
        var rMap = {};
        data.users.forEach(function(u) {
            var k = u.role || 'Unassigned';
            rMap[k] = (rMap[k] || 0) + 1;
        });
        labels = Object.keys(rMap);
        values = labels.map(function(k) { return rMap[k]; });
    }

    var filteredLabels = [];
    var filteredValues = [];
    for (var i = 0; i < labels.length; i++) {
        if (values[i] > 0) {
            filteredLabels.push(labels[i]);
            filteredValues.push(values[i]);
        }
    }

    var total = filteredValues.reduce(function(a, b) { return a + b; }, 0);
    destroyAnalyticsChart('businessPie');
    var legendEl = document.getElementById('analytics-pie-legend');

    if (total === 0) {
        analyticsCharts.businessPie = new Chart(document.getElementById('chart-business-pie'), {
            type: 'pie',
            data: { labels: ['No Data'], datasets: [{ data: [1], backgroundColor: [theme.grid], borderWidth: 0 }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { enabled: false } } }
        });
        if (legendEl) legendEl.innerHTML = '<div class="pie-legend-item" style="grid-column: span 2; justify-content: center;">No records in this range yet.</div>';
        return;
    }

    analyticsCharts.businessPie = new Chart(document.getElementById('chart-business-pie'), {
        type: 'pie',
        data: {
            labels: filteredLabels,
            datasets: [{
                data: filteredValues,
                backgroundColor: filteredLabels.map(function(_, idx) { return palette[idx % palette.length]; }),
                borderWidth: 2,
                borderColor: document.body.classList.contains('dark-mode') ? '#1e1e1e' : '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(ctx) {
                            var val = ctx.parsed;
                            var pct = Math.round((val / total) * 100);
                            return ctx.label + ': ' + (isMoney ? formatINR(val) : val) + ' (' + pct + '%)';
                        }
                    }
                }
            }
        }
    });

    if (legendEl) {
        legendEl.innerHTML = filteredLabels.map(function(lbl, idx) {
            var val = filteredValues[idx];
            var pct = Math.round((val / total) * 100);
            var col = palette[idx % palette.length];
            return '<div class="pie-legend-item"><span class="pie-legend-swatch" style="background:' + col + '"></span><span>' + escapeAnalyticsHtml(lbl) + ' (' + pct + '%)</span></div>';
        }).join('');
    }
}

function renderMonthlyTrend() {
    if (!getAnalyticsActiveData() || typeof Chart === 'undefined') return;
    var data = getAnalyticsFiltered();
    var theme = getChartTheme();
    var months = getTrailingMonths(12);
    var labels = months.map(function(m) { return m.fullLabel; });
    var datasets = [];
    var isMoney = false;

    if (analyticsState.trendMode === 'spares') {
        isMoney = true;
        datasets = [
            {
                label: 'Spare Orders',
                backgroundColor: theme.blue,
                borderRadius: 2,
                data: months.map(function(m) {
                    return data.spareOrders.reduce(function(s, o) {
                        var d = parseRecordDate(o.created_at || o.timestamp);
                        return d && getMonthKey(d) === m.key ? s + parseMoney(o.amount_ordered) : s;
                    }, 0);
                })
            },
            {
                label: 'Countersales',
                backgroundColor: theme.teal,
                borderRadius: 2,
                data: months.map(function(m) {
                    return data.spareCountersales.reduce(function(s, c) {
                        var d = parseRecordDate(c.sale_date || c.created_at);
                        return d && getMonthKey(d) === m.key ? s + parseMoney(c.amount) : s;
                    }, 0);
                })
            }
        ];
    } else if (analyticsState.trendMode === 'finance') {
        isMoney = true;
        datasets = [
            {
                label: 'Fresh Finance',
                backgroundColor: theme.blue,
                borderRadius: 2,
                data: months.map(function(m) {
                    return data.finances.reduce(function(s, f) {
                        var d = parseRecordDate(f.date_of_registration || f.created_at);
                        var isFresh = String(f.fresh_exchange || '').toLowerCase() === 'fresh';
                        return d && getMonthKey(d) === m.key && isFresh ? s + parseMoney(f.finance_amount) : s;
                    }, 0);
                })
            },
            {
                label: 'Exchange Finance',
                backgroundColor: theme.teal,
                borderRadius: 2,
                data: months.map(function(m) {
                    return data.finances.reduce(function(s, f) {
                        var d = parseRecordDate(f.date_of_registration || f.created_at);
                        var isFresh = String(f.fresh_exchange || '').toLowerCase() === 'fresh';
                        return d && getMonthKey(d) === m.key && !isFresh ? s + parseMoney(f.finance_amount) : s;
                    }, 0);
                })
            }
        ];
    } else {
        datasets = [
            {
                label: 'Leads Logged',
                backgroundColor: theme.blue,
                borderRadius: 2,
                data: months.map(function(m) {
                    return data.leads.filter(function(l) {
                        var d = parseRecordDate(l.created_at || l.timestamp);
                        return d && getMonthKey(d) === m.key;
                    }).length;
                })
            },
            {
                label: 'Field Visits',
                backgroundColor: theme.teal,
                borderRadius: 2,
                data: months.map(function(m) {
                    return data.visits.filter(function(v) {
                        var d = parseRecordDate(v.created_at || v.timestamp);
                        return d && getMonthKey(d) === m.key;
                    }).length;
                })
            }
        ];
    }

    destroyAnalyticsChart('monthlyTrend');
    analyticsCharts.monthlyTrend = new Chart(document.getElementById('chart-monthly-trend'), {
        type: 'bar',
        data: { labels: labels, datasets: datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { position: 'bottom', labels: { color: theme.text, boxWidth: 12, font: { size: 11 } } },
                tooltip: {
                    callbacks: {
                        label: function(ctx) {
                            return ctx.dataset.label + ': ' + (isMoney ? formatINR(ctx.parsed.y) : ctx.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: theme.text,
                        font: { size: 10 },
                        precision: isMoney ? undefined : 0,
                        callback: function(v) { return isMoney ? formatCompactINR(v) : v; }
                    },
                    grid: { color: theme.grid }
                },
                x: { ticks: { color: theme.text, font: { size: 10 } }, grid: { display: false } }
            }
        }
    });
}

function renderEmployeeRankTable() {
    var body = document.getElementById('analytics-employee-body');
    if (!body || !getAnalyticsActiveData()) return;
    var data = getAnalyticsFiltered();
    var map = {};

    function ensure(name, role) {
        var key = String(name || 'Unknown').trim();
        if (!map[key]) map[key] = { name: key, role: role || '', entries: 0, value: 0 };
        else if (!map[key].role && role) map[key].role = role;
        return map[key];
    }

    data.users.forEach(function(u) { ensure(u.name, u.role); });
    data.tasks.forEach(function(t) { ensure(t.assignee_name, 'Assignee').entries += 1; });
    data.leads.forEach(function(l) { ensure(l.telecaller_name, 'Telecaller').entries += 1; });
    data.visits.forEach(function(v) { ensure(v.salesman_name, 'Salesman').entries += 1; });
    data.spareOrders.forEach(function(o) {
        var row = ensure(o.created_by_name, 'Spare Incharge');
        row.entries += 1;
        row.value += parseMoney(o.amount_ordered);
    });
    data.spareCountersales.forEach(function(c) {
        var row = ensure(c.created_by_name, 'Spare Incharge');
        row.entries += 1;
        row.value += parseMoney(c.amount);
    });
    data.spareTransfers.forEach(function(t) {
        var row = ensure(t.created_by_name, 'Spare Incharge');
        row.entries += 1;
        row.value += parseMoney(t.amount_sent);
    });

    var rows = Object.keys(map).map(function(k) { return map[k]; });
    rows.sort(function(a, b) {
        if (b.entries !== a.entries) return b.entries - a.entries;
        if (b.value !== a.value) return b.value - a.value;
        return a.name.localeCompare(b.name);
    });

    if (!rows.length) {
        body.innerHTML = '<tr><td colspan="3" class="rank-empty">No employees found.</td></tr>';
        return;
    }

    body.innerHTML = rows.slice(0, 10).map(function(r) {
        var roleTxt = r.role ? ' <small style="color:var(--text-light);font-weight:400;">(' + escapeAnalyticsHtml(r.role) + ')</small>' : '';
        return '<tr>' +
            '<td>' + escapeAnalyticsHtml(r.name) + roleTxt + '</td>' +
            '<td class="pill-cell"><span class="rank-pill blue">' + r.entries + '</span></td>' +
            '<td class="pill-cell"><span class="rank-pill teal">' + formatCompactINR(r.value) + '</span></td>' +
        '</tr>';
    }).join('');
}

function renderRightRankTable() {
    var thead = document.getElementById('analytics-right-thead');
    var tbody = document.getElementById('analytics-right-tbody');
    if (!thead || !tbody || !getAnalyticsActiveData()) return;
    var data = getAnalyticsFiltered();

    if (analyticsState.tableMode === 'branches') {
        thead.innerHTML = '<tr><th>Branch</th><th class="col-pill-head">Sent</th><th class="col-pill-head">Bill / Diff</th></tr>';
        var bMap = {};
        data.spareTransfers.forEach(function(t) {
            var k = t.branch_name || 'Unknown';
            if (!bMap[k]) bMap[k] = { name: k, sent: 0, billed: 0, diff: 0 };
            bMap[k].sent += parseMoney(t.amount_sent);
            bMap[k].billed += parseMoney(t.month_bill_amount);
            bMap[k].diff += parseMoney(t.difference);
        });
        var bRows = Object.keys(bMap).map(function(k) { return bMap[k]; }).sort(function(a, b) { return b.sent - a.sent; });
        if (!bRows.length) {
            tbody.innerHTML = '<tr><td colspan="3" class="rank-empty">No branch transfers logged yet.</td></tr>';
            return;
        }
        tbody.innerHTML = bRows.map(function(r) {
            var cls = r.diff < 0 ? 'red' : 'teal';
            return '<tr>' +
                '<td>' + escapeAnalyticsHtml(r.name) + '</td>' +
                '<td class="pill-cell"><span class="rank-pill blue">' + formatCompactINR(r.sent) + '</span></td>' +
                '<td class="pill-cell"><span class="rank-pill ' + cls + '">' + formatCompactINR(r.billed) + '</span></td>' +
            '</tr>';
        }).join('');
    } else if (analyticsState.tableMode === 'villages') {
        thead.innerHTML = '<tr><th>Village</th><th class="col-pill-head">Leads</th><th class="col-pill-head">Visits</th></tr>';
        var vMap = {};
        data.leads.forEach(function(l) {
            var k = String(l.village || 'Unknown').trim();
            if (!vMap[k]) vMap[k] = { name: k, leads: 0, visits: 0 };
            vMap[k].leads += 1;
        });
        data.visits.forEach(function(v) {
            var k = String(v.village || 'Unknown').trim();
            if (!vMap[k]) vMap[k] = { name: k, leads: 0, visits: 0 };
            vMap[k].visits += 1;
        });
        var vRows = Object.keys(vMap).map(function(k) { return vMap[k]; }).sort(function(a, b) { return (b.leads + b.visits) - (a.leads + a.visits); });
        if (!vRows.length) {
            tbody.innerHTML = '<tr><td colspan="3" class="rank-empty">No village leads or visits logged yet.</td></tr>';
            return;
        }
        tbody.innerHTML = vRows.slice(0, 10).map(function(r) {
            return '<tr>' +
                '<td>' + escapeAnalyticsHtml(r.name) + '</td>' +
                '<td class="pill-cell"><span class="rank-pill blue">' + r.leads + '</span></td>' +
                '<td class="pill-cell"><span class="rank-pill teal">' + r.visits + '</span></td>' +
            '</tr>';
        }).join('');
    } else {
        thead.innerHTML = '<tr><th>Financer</th><th class="col-pill-head">Deals</th><th class="col-pill-head">Total ₹</th></tr>';
        var fnMap = {};
        data.finances.forEach(function(f) {
            var k = f.financer_name || 'Unknown';
            if (!fnMap[k]) fnMap[k] = { name: k, deals: 0, amount: 0 };
            fnMap[k].deals += 1;
            fnMap[k].amount += parseMoney(f.finance_amount);
        });
        var fnRows = Object.keys(fnMap).map(function(k) { return fnMap[k]; }).sort(function(a, b) { return b.amount - a.amount; });
        if (!fnRows.length) {
            tbody.innerHTML = '<tr><td colspan="3" class="rank-empty">No finance records logged yet.</td></tr>';
            return;
        }
        tbody.innerHTML = fnRows.map(function(r) {
            return '<tr>' +
                '<td>' + escapeAnalyticsHtml(r.name) + '</td>' +
                '<td class="pill-cell"><span class="rank-pill blue">' + r.deals + '</span></td>' +
                '<td class="pill-cell"><span class="rank-pill teal">' + formatCompactINR(r.amount) + '</span></td>' +
            '</tr>';
        }).join('');
    }
}

// ============================================================
// ACCOUNTANT MODULE (BUSY Replacement — Double-Entry & GST)
// ============================================================
var acctData = { ledgers: [], vouchers: [], lines: [] };
var acctState = {
    tab: 'overview',
    vtype: 'Payment',
    reportTab: 'trial',
    branch: 'all',
    dateFrom: '',
    dateTo: '',
    bound: false,
    modalLedgerId: null,
    lastReportRows: [],
    lastReportHeaders: [],
    lastReportName: 'report'
};

var ACCT_PREFIX = {
    Payment: 'PMT', Receipt: 'RCT', Contra: 'CTR',
    Sales: 'SLS', Purchase: 'PUR', Journal: 'JRN'
};

var ACCT_GROUP_NATURE = {
    'Cash-in-Hand': 'Asset', 'Bank Accounts': 'Asset', 'Sundry Debtors': 'Asset', 'Fixed Assets': 'Asset',
    'Sundry Creditors': 'Liability', 'Loans & Liabilities': 'Liability', 'Capital Account': 'Liability', 'Duties & Taxes': 'Liability',
    'Direct Incomes': 'Income', 'Indirect Incomes': 'Income',
    'Direct Expenses': 'Expense', 'Indirect Expenses': 'Expense'
};

function fmtAcctINR(val) {
    var n = Number(val) || 0;
    return '\u20B9' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function showAcctToast(msg) {
    var el = document.getElementById('acct-toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
    setTimeout(function() { el.style.display = 'none'; }, 3500);
}

function showAcctError(msg) {
    var el = document.getElementById('acct-error');
    if (!el) return;
    if (!msg) { el.style.display = 'none'; el.textContent = ''; return; }
    el.textContent = msg;
    el.style.display = 'block';
}

function downloadCSV(filename, headers, rows) {
    function esc(v) {
        var s = String(v == null ? '' : v);
        if (s.includes(',') || s.includes('"') || s.includes('\n')) return '"' + s.replace(/"/g, '""') + '"';
        return s;
    }
    var csv = [headers.map(esc).join(',')].concat(rows.map(function(r) { return r.map(esc).join(','); })).join('\r\n');
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function getLedgerById(id) {
    return acctData.ledgers.find(function(l) { return l.id === id; }) || null;
}

function getLedgerByName(name) {
    var target = String(name || '').toLowerCase();
    return acctData.ledgers.find(function(l) { return String(l.name || '').toLowerCase() === target; }) || null;
}

function getFilteredAcctVouchers() {
    return acctData.vouchers.filter(function(v) {
        if (acctState.branch !== 'all' && v.branch !== acctState.branch) return false;
        if (acctState.dateFrom && v.voucher_date < acctState.dateFrom) return false;
        if (acctState.dateTo && v.voucher_date > acctState.dateTo) return false;
        return true;
    });
}

function computeLedgerBalances(filteredVouchers) {
    var vSet = {};
    filteredVouchers.forEach(function(v) { vSet[v.id] = v; });

    var map = {};
    acctData.ledgers.forEach(function(l) {
        var opDr = l.opening_type === 'Dr' ? Number(l.opening_balance || 0) : 0;
        var opCr = l.opening_type === 'Cr' ? Number(l.opening_balance || 0) : 0;
        map[l.id] = { ledger: l, opDr: opDr, opCr: opCr, dr: 0, cr: 0, netDr: opDr - opCr };
    });

    acctData.lines.forEach(function(ln) {
        if (!vSet[ln.voucher_id] || !map[ln.ledger_id]) return;
        var d = Number(ln.dr_amount || 0);
        var c = Number(ln.cr_amount || 0);
        map[ln.ledger_id].dr += d;
        map[ln.ledger_id].cr += c;
        map[ln.ledger_id].netDr += (d - c);
    });
    return map;
}

function formatBalanceDrCr(netDr) {
    var abs = Math.abs(netDr || 0);
    if (abs < 0.005) return fmtAcctINR(0);
    return fmtAcctINR(abs) + (netDr > 0 ? ' Dr' : ' Cr');
}

function nextVoucherNumber(vtype) {
    var prefix = ACCT_PREFIX[vtype] || 'VCH';
    var maxNum = 0;
    acctData.vouchers.forEach(function(v) {
        if (v.voucher_no && v.voucher_no.indexOf(prefix + '-') === 0) {
            var n = parseInt(v.voucher_no.slice(prefix.length + 1), 10);
            if (!isNaN(n) && n > maxNum) maxNum = n;
        }
    });
    return prefix + '-' + String(maxNum + 1).padStart(4, '0');
}

function switchAcctTab(tabName) {
    acctState.tab = tabName;
    document.querySelectorAll('.acct-tab').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-acct-tab') === tabName);
    });
    document.querySelectorAll('.acct-panel').forEach(function(p) {
        p.style.display = 'none';
    });
    var target = document.getElementById('acct-panel-' + tabName);
    if (target) target.style.display = 'block';

    if (tabName === 'voucher') prepareAcctVoucherForm();
    if (tabName === 'daybook') renderAcctDayBook();
    if (tabName === 'cashbank') renderAcctCashBank();
    if (tabName === 'ledgers') renderAcctLedgers();
    if (tabName === 'reports') renderAcctReports();
    if (tabName === 'overview') renderAcctOverview();
}

function openAcctVoucherType(vtype) {
    acctState.vtype = vtype;
    switchAcctTab('voucher');
    setAcctVoucherType(vtype);
}

function setAcctVoucherType(vtype) {
    acctState.vtype = vtype;
    document.querySelectorAll('.acct-vtype-btn').forEach(function(b) {
        b.classList.toggle('active', b.getAttribute('data-vtype') === vtype);
    });
    var noEl = document.getElementById('acct-v-no');
    if (noEl) noEl.value = nextVoucherNumber(vtype);

    var simple = document.getElementById('acct-simple-fields');
    var gst = document.getElementById('acct-gst-fields');
    var jrn = document.getElementById('acct-journal-fields');
    var fromLbl = document.getElementById('acct-from-label');
    var toLbl = document.getElementById('acct-to-label');
    var partyLbl = document.getElementById('acct-party-label');
    var headLbl = document.getElementById('acct-head-label');

    if (vtype === 'Payment' || vtype === 'Receipt' || vtype === 'Contra') {
        simple.style.display = 'block'; gst.style.display = 'none'; jrn.style.display = 'none';
        if (vtype === 'Payment') {
            fromLbl.textContent = 'Paid From (Cash / Bank)';
            toLbl.textContent = 'Paid To (Expense / Supplier / Party)';
        } else if (vtype === 'Receipt') {
            fromLbl.textContent = 'Received From (Customer / Income / Party)';
            toLbl.textContent = 'Deposited Into (Cash / Bank)';
        } else {
            fromLbl.textContent = 'Transfer From (Cash / Bank)';
            toLbl.textContent = 'Transfer To (Bank / Cash)';
        }
        populateSimpleVoucherDropdowns(vtype);
    } else if (vtype === 'Sales' || vtype === 'Purchase') {
        simple.style.display = 'none'; gst.style.display = 'block'; jrn.style.display = 'none';
        partyLbl.textContent = vtype === 'Sales' ? 'Customer / Cash / Bank (Dr)' : 'Supplier / Cash / Bank (Cr)';
        headLbl.textContent = vtype === 'Sales' ? 'Sales / Income Ledger (Cr)' : 'Purchase / Expense Ledger (Dr)';
        populateGstVoucherDropdowns(vtype);
        updateGstPreview();
    } else {
        simple.style.display = 'none'; gst.style.display = 'none'; jrn.style.display = 'block';
        var jBody = document.getElementById('acct-jrn-lines');
        if (jBody && jBody.children.length === 0) {
            addAcctJournalRow();
            addAcctJournalRow();
        }
        updateJournalTotals();
    }
}

function ledgerOptionsHtml(filterFn, selectedName) {
    var list = acctData.ledgers.filter(filterFn || function() { return true; });
    return list.map(function(l) {
        var sel = selectedName && l.name === selectedName ? ' selected' : '';
        return '<option value="' + l.id + '"' + sel + '>' + escapeAnalyticsHtml(l.name) + ' (' + escapeAnalyticsHtml(l.group_name) + ')</option>';
    }).join('');
}

function populateSimpleVoucherDropdowns(vtype) {
    var fromEl = document.getElementById('acct-v-from');
    var toEl = document.getElementById('acct-v-to');
    if (!fromEl || !toEl) return;
    var isCashBank = function(l) { return l.group_name === 'Cash-in-Hand' || l.group_name === 'Bank Accounts'; };
    if (vtype === 'Payment') {
        fromEl.innerHTML = ledgerOptionsHtml(isCashBank, 'Cash A/c');
        toEl.innerHTML = ledgerOptionsHtml(function(l) { return !isCashBank(l); });
    } else if (vtype === 'Receipt') {
        fromEl.innerHTML = ledgerOptionsHtml(function(l) { return !isCashBank(l); });
        toEl.innerHTML = ledgerOptionsHtml(isCashBank, 'Cash A/c');
    } else {
        fromEl.innerHTML = ledgerOptionsHtml(isCashBank, 'Cash A/c');
        toEl.innerHTML = ledgerOptionsHtml(isCashBank, 'Main Bank A/c');
    }
}

function populateGstVoucherDropdowns(vtype) {
    var partyEl = document.getElementById('acct-g-party');
    var headEl = document.getElementById('acct-g-head');
    if (!partyEl || !headEl) return;
    if (vtype === 'Sales') {
        partyEl.innerHTML = ledgerOptionsHtml(function(l) { return l.group_name === 'Cash-in-Hand' || l.group_name === 'Bank Accounts' || l.group_name === 'Sundry Debtors'; }, 'Cash A/c');
        headEl.innerHTML = ledgerOptionsHtml(function(l) { return l.nature === 'Income'; }, 'Tractor Sales A/c');
    } else {
        partyEl.innerHTML = ledgerOptionsHtml(function(l) { return l.group_name === 'Cash-in-Hand' || l.group_name === 'Bank Accounts' || l.group_name === 'Sundry Creditors'; }, 'Cash A/c');
        headEl.innerHTML = ledgerOptionsHtml(function(l) { return l.nature === 'Expense'; }, 'Spare Parts Purchase A/c');
    }
}

function updateGstPreview() {
    var taxable = parseFloat(document.getElementById('acct-g-taxable').value) || 0;
    var rate = parseFloat(document.getElementById('acct-g-rate').value) || 0;
    var gtype = document.getElementById('acct-g-type').value;
    var cgst = 0, sgst = 0, igst = 0;
    if (gtype === 'Intra' && rate > 0) {
        cgst = +(taxable * (rate / 2) / 100).toFixed(2);
        sgst = +(taxable * (rate / 2) / 100).toFixed(2);
    } else if (gtype === 'Inter' && rate > 0) {
        igst = +(taxable * rate / 100).toFixed(2);
    }
    var total = +(taxable + cgst + sgst + igst).toFixed(2);
    var box = document.getElementById('acct-gst-calc-preview');
    if (box) {
        box.innerHTML =
            '<span>Taxable: <strong>' + fmtAcctINR(taxable) + '</strong></span>' +
            '<span>CGST: <strong>' + fmtAcctINR(cgst) + '</strong></span>' +
            '<span>SGST: <strong>' + fmtAcctINR(sgst) + '</strong></span>' +
            '<span>IGST: <strong>' + fmtAcctINR(igst) + '</strong></span>' +
            '<span class="acct-grand">Grand Total: <strong id="acct-g-total-display">' + fmtAcctINR(total) + '</strong></span>';
    }
    return { taxable: taxable, rate: rate, gtype: gtype, cgst: cgst, sgst: sgst, igst: igst, total: total };
}

function addAcctJournalRow() {
    var tbody = document.getElementById('acct-jrn-lines');
    if (!tbody) return;
    var tr = document.createElement('tr');
    tr.innerHTML =
        '<td><select class="jrn-ledger" style="width:100%;height:36px;border-radius:7px;border:1px solid var(--border-color);background:var(--input-bg);color:var(--text-dark);">' + ledgerOptionsHtml() + '</select></td>' +
        '<td><input type="number" step="0.01" min="0" class="jrn-dr" placeholder="0.00" style="width:100%;height:36px;padding:0 8px;border-radius:7px;border:1px solid var(--border-color);background:var(--input-bg);color:var(--text-dark);"></td>' +
        '<td><input type="number" step="0.01" min="0" class="jrn-cr" placeholder="0.00" style="width:100%;height:36px;padding:0 8px;border-radius:7px;border:1px solid var(--border-color);background:var(--input-bg);color:var(--text-dark);"></td>' +
        '<td><input type="text" class="jrn-note" placeholder="Optional note" style="width:100%;height:36px;padding:0 8px;border-radius:7px;border:1px solid var(--border-color);background:var(--input-bg);color:var(--text-dark);"></td>' +
        '<td style="text-align:center;"><button type="button" class="action-btn btn-delete" onclick="this.closest(\'tr\').remove();updateJournalTotals();">&times;</button></td>';
    tr.querySelector('.jrn-dr').addEventListener('input', updateJournalTotals);
    tr.querySelector('.jrn-cr').addEventListener('input', updateJournalTotals);
    tbody.appendChild(tr);
}

function updateJournalTotals() {
    var dr = 0, cr = 0;
    document.querySelectorAll('#acct-jrn-lines tr').forEach(function(tr) {
        dr += parseFloat(tr.querySelector('.jrn-dr').value) || 0;
        cr += parseFloat(tr.querySelector('.jrn-cr').value) || 0;
    });
    var diff = +(dr - cr).toFixed(2);
    var el = document.getElementById('acct-jrn-totals');
    if (el) {
        var bal = Math.abs(diff) < 0.01 && dr > 0;
        el.textContent = 'Dr: ' + fmtAcctINR(dr) + ' | Cr: ' + fmtAcctINR(cr) + ' | Diff: ' + fmtAcctINR(Math.abs(diff)) + (bal ? ' (Balanced)' : '');
        el.className = 'acct-jrn-totals ' + (bal ? 'balanced' : 'unbalanced');
    }
    return { dr: dr, cr: cr, diff: diff };
}

function prepareAcctVoucherForm() {
    var dEl = document.getElementById('acct-v-date');
    if (dEl && !dEl.value) dEl.value = new Date().toISOString().split('T')[0];
    setAcctVoucherType(acctState.vtype);
}

function resetAcctVoucherForm() {
    var form = document.getElementById('acct-voucher-form');
    if (form) form.reset();
    var jBody = document.getElementById('acct-jrn-lines');
    if (jBody) jBody.innerHTML = '';
    prepareAcctVoucherForm();
}

function bindAccountantControls() {
    if (acctState.bound) return;
    acctState.bound = true;

    document.querySelectorAll('.acct-tab').forEach(function(btn) {
        btn.addEventListener('click', function() { switchAcctTab(btn.getAttribute('data-acct-tab')); });
    });
    document.querySelectorAll('.acct-vtype-btn').forEach(function(btn) {
        btn.addEventListener('click', function() { setAcctVoucherType(btn.getAttribute('data-vtype')); });
    });
    document.querySelectorAll('.acct-rtab').forEach(function(btn) {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.acct-rtab').forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            acctState.reportTab = btn.getAttribute('data-rtab');
            renderAcctReports();
        });
    });

    ['acct-branch-filter', 'acct-date-from', 'acct-date-to'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener('change', function() {
            acctState.branch = document.getElementById('acct-branch-filter').value;
            acctState.dateFrom = document.getElementById('acct-date-from').value;
            acctState.dateTo = document.getElementById('acct-date-to').value;
            renderAcctActiveTab();
        });
    });

    var refBtn = document.getElementById('acct-refresh-btn');
    if (refBtn) refBtn.addEventListener('click', renderAccountantDashboard);

    ['acct-g-taxable', 'acct-g-rate', 'acct-g-type'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener('input', updateGstPreview);
        if (el) el.addEventListener('change', updateGstPreview);
    });

    var addJrnBtn = document.getElementById('acct-add-jrn-line');
    if (addJrnBtn) addJrnBtn.addEventListener('click', addAcctJournalRow);

    var dbType = document.getElementById('acct-db-type');
    var dbSearch = document.getElementById('acct-db-search');
    if (dbType) dbType.addEventListener('change', renderAcctDayBook);
    if (dbSearch) dbSearch.addEventListener('input', renderAcctDayBook);

    var cbSel = document.getElementById('acct-cb-ledger');
    if (cbSel) cbSel.addEventListener('change', renderAcctCashBank);

    var lgFilter = document.getElementById('acct-ledger-group-filter');
    var lgSearch = document.getElementById('acct-ledger-search');
    if (lgFilter) lgFilter.addEventListener('change', renderAcctLedgers);
    if (lgSearch) lgSearch.addEventListener('input', renderAcctLedgers);

    var vForm = document.getElementById('acct-voucher-form');
    if (vForm) vForm.addEventListener('submit', handleAcctVoucherSubmit);

    var lForm = document.getElementById('acct-ledger-form');
    if (lForm) lForm.addEventListener('submit', handleAcctLedgerSubmit);
}

async function renderAccountantDashboard() {
    bindAccountantControls();
    showAcctError('');
    try {
        var res = await Promise.all([
            db.from('acct_ledgers').select('*').order('group_name', { ascending: true }).order('name', { ascending: true }),
            db.from('acct_vouchers').select('*').order('voucher_date', { ascending: false }).order('created_at', { ascending: false }),
            db.from('acct_voucher_lines').select('*')
        ]);
        var err = res.find(function(r) { return r && r.error; });
        if (err) throw err.error;

        acctData.ledgers = res[0].data || [];
        acctData.vouchers = res[1].data || [];
        acctData.lines = res[2].data || [];

        var statusEl = document.getElementById('acct-sync-status');
        if (statusEl) {
            statusEl.textContent = acctData.ledgers.length + ' ledgers • ' + acctData.vouchers.length + ' vouchers • Synced ' + formatDateDDMMYYYY(new Date());
        }

        renderAcctActiveTab();
    } catch (e) {
        showAcctError('Could not load accounting data: ' + (e && e.message ? e.message : 'Database error'));
    }
}

function renderAcctActiveTab() {
    switchAcctTab(acctState.tab || 'overview');
}

function voucherActionBtns(v) {
    return '<button type="button" class="action-btn btn-edit" onclick="printAcctVoucher(\'' + v.id + '\')">Print</button>' +
           '<button type="button" class="action-btn btn-delete" onclick="deleteAcctVoucher(\'' + v.id + '\')">Delete</button>';
}

function renderAcctOverview() {
    var vList = getFilteredAcctVouchers();
    var balMap = computeLedgerBalances(vList);

    var cashBal = 0, bankBal = 0, income = 0, expense = 0;
    Object.keys(balMap).forEach(function(id) {
        var b = balMap[id];
        if (b.ledger.group_name === 'Cash-in-Hand') cashBal += b.netDr;
        if (b.ledger.group_name === 'Bank Accounts') bankBal += b.netDr;
        if (b.ledger.nature === 'Income') income += (-b.netDr);
        if (b.ledger.nature === 'Expense') expense += b.netDr;
    });

    var moneyIn = 0, inCnt = 0, moneyOut = 0, outCnt = 0, outGst = 0, inGst = 0;
    vList.forEach(function(v) {
        var amt = Number(v.total_amount || 0);
        if (v.voucher_type === 'Receipt' || v.voucher_type === 'Sales') { moneyIn += amt; inCnt++; }
        if (v.voucher_type === 'Payment' || v.voucher_type === 'Purchase') { moneyOut += amt; outCnt++; }
        var tax = Number(v.cgst_amount || 0) + Number(v.sgst_amount || 0) + Number(v.igst_amount || 0);
        if (v.voucher_type === 'Sales') outGst += tax;
        if (v.voucher_type === 'Purchase') inGst += tax;
    });

    var pnl = income - expense;
    var netGst = outGst - inGst;

    document.getElementById('acct-kpi-cash').textContent = formatBalanceDrCr(cashBal);
    document.getElementById('acct-kpi-bank').textContent = formatBalanceDrCr(bankBal);
    document.getElementById('acct-kpi-in').textContent = fmtAcctINR(moneyIn);
    document.getElementById('acct-kpi-in-sub').textContent = inCnt + ' receipt / sales entries';
    document.getElementById('acct-kpi-out').textContent = fmtAcctINR(moneyOut);
    document.getElementById('acct-kpi-out-sub').textContent = outCnt + ' payment / purchase entries';
    document.getElementById('acct-kpi-pnl').textContent = (pnl >= 0 ? '' : '−') + fmtAcctINR(Math.abs(pnl));
    document.getElementById('acct-kpi-pnl-sub').textContent = pnl >= 0 ? 'Net Profit (Income − Expense)' : 'Net Loss (Income − Expense)';
    document.getElementById('acct-kpi-gst').textContent = fmtAcctINR(Math.max(0, netGst));
    document.getElementById('acct-kpi-gst-sub').textContent = netGst < 0 ? ('ITC Credit: ' + fmtAcctINR(Math.abs(netGst))) : ('Output ' + fmtAcctINR(outGst) + ' − ITC ' + fmtAcctINR(inGst));

    var tbody = document.getElementById('acct-recent-body');
    if (!tbody) return;
    if (!vList.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="rank-empty">No vouchers recorded yet. Use Quick Voucher Entry above to post your first entry.</td></tr>';
        return;
    }
    tbody.innerHTML = vList.slice(0, 12).map(function(v) {
        return '<tr>' +
            '<td>' + formatDateOnlyDDMMYYYY(v.voucher_date) + '</td>' +
            '<td><strong>' + escapeAnalyticsHtml(v.voucher_no) + '</strong></td>' +
            '<td><span class="acct-badge ' + v.voucher_type + '">' + v.voucher_type + '</span></td>' +
            '<td>' + escapeAnalyticsHtml(v.party_name || v.narration || '—') + '</td>' +
            '<td>' + escapeAnalyticsHtml(v.branch || 'Gondia HQ') + '</td>' +
            '<td><strong>' + fmtAcctINR(v.total_amount) + '</strong></td>' +
            '<td>' + voucherActionBtns(v) + '</td>' +
        '</tr>';
    }).join('');
}

async function handleAcctVoucherSubmit(e) {
    e.preventDefault();
    showAcctError('');
    var btn = document.getElementById('acct-v-submit-btn');
    var vtype = acctState.vtype;
    var vdate = document.getElementById('acct-v-date').value;
    var branch = document.getElementById('acct-v-branch').value;
    var mode = document.getElementById('acct-v-mode').value;
    var refNo = document.getElementById('acct-v-ref').value.trim();
    var narration = document.getElementById('acct-v-narration').value.trim();
    var voucherNo = nextVoucherNumber(vtype);

    var header = {
        voucher_no: voucherNo,
        voucher_type: vtype,
        voucher_date: vdate,
        branch: branch,
        payment_mode: mode,
        reference_no: refNo || null,
        narration: narration || null,
        created_by_id: currentUser && currentUser.id ? currentUser.id : null,
        created_by_name: currentUser ? currentUser.name : 'Accountant'
    };
    var lines = [];

    if (vtype === 'Payment' || vtype === 'Receipt' || vtype === 'Contra') {
        var fromId = document.getElementById('acct-v-from').value;
        var toId = document.getElementById('acct-v-to').value;
        var amount = parseFloat(document.getElementById('acct-v-amount').value);
        if (!fromId || !toId || !(amount > 0)) { showAcctError('Please select both accounts and enter a valid amount.'); return; }
        if (fromId === toId) { showAcctError('From account and To account cannot be the same.'); return; }
        var fromL = getLedgerById(fromId);
        var toL = getLedgerById(toId);
        header.party_name = vtype === 'Payment' ? (toL ? toL.name : '') : (fromL ? fromL.name : '');
        header.taxable_amount = amount;
        header.total_amount = amount;
        header.gst_type = 'None';
        lines.push({ ledger_id: toId, dr_amount: amount, cr_amount: 0, line_note: narration || null });
        lines.push({ ledger_id: fromId, dr_amount: 0, cr_amount: amount, line_note: narration || null });
    } else if (vtype === 'Sales' || vtype === 'Purchase') {
        var calc = updateGstPreview();
        var partyId = document.getElementById('acct-g-party').value;
        var headId = document.getElementById('acct-g-head').value;
        if (!partyId || !headId || !(calc.taxable > 0)) { showAcctError('Select party, account head, and enter taxable amount.'); return; }
        var partyL = getLedgerById(partyId);
        header.party_name = partyL ? partyL.name : '';
        header.party_gstin = document.getElementById('acct-g-gstin').value.trim() || null;
        header.hsn_sac = document.getElementById('acct-g-hsn').value.trim() || null;
        header.taxable_amount = calc.taxable;
        header.gst_rate = calc.gtype === 'None' ? 0 : calc.rate;
        header.gst_type = calc.gtype;
        header.cgst_amount = calc.cgst;
        header.sgst_amount = calc.sgst;
        header.igst_amount = calc.igst;
        header.total_amount = calc.total;

        var cgstL = getLedgerByName('CGST Payable / Input A/c');
        var sgstL = getLedgerByName('SGST Payable / Input A/c');
        var igstL = getLedgerByName('IGST Payable / Input A/c');

        if (vtype === 'Sales') {
            lines.push({ ledger_id: partyId, dr_amount: calc.total, cr_amount: 0, line_note: 'Sales invoice' });
            lines.push({ ledger_id: headId, dr_amount: 0, cr_amount: calc.taxable, line_note: 'Taxable sales' });
            if (calc.cgst > 0 && cgstL) lines.push({ ledger_id: cgstL.id, dr_amount: 0, cr_amount: calc.cgst, line_note: 'Output CGST' });
            if (calc.sgst > 0 && sgstL) lines.push({ ledger_id: sgstL.id, dr_amount: 0, cr_amount: calc.sgst, line_note: 'Output SGST' });
            if (calc.igst > 0 && igstL) lines.push({ ledger_id: igstL.id, dr_amount: 0, cr_amount: calc.igst, line_note: 'Output IGST' });
        } else {
            lines.push({ ledger_id: headId, dr_amount: calc.taxable, cr_amount: 0, line_note: 'Taxable purchase' });
            if (calc.cgst > 0 && cgstL) lines.push({ ledger_id: cgstL.id, dr_amount: calc.cgst, cr_amount: 0, line_note: 'Input CGST' });
            if (calc.sgst > 0 && sgstL) lines.push({ ledger_id: sgstL.id, dr_amount: calc.sgst, cr_amount: 0, line_note: 'Input SGST' });
            if (calc.igst > 0 && igstL) lines.push({ ledger_id: igstL.id, dr_amount: calc.igst, cr_amount: 0, line_note: 'Input IGST' });
            lines.push({ ledger_id: partyId, dr_amount: 0, cr_amount: calc.total, line_note: 'Supplier bill' });
        }
    } else {
        var totals = updateJournalTotals();
        if (totals.dr <= 0 || Math.abs(totals.diff) >= 0.01) {
            showAcctError('Journal entry must be balanced (Total Debit must equal Total Credit and be > 0).');
            return;
        }
        document.querySelectorAll('#acct-jrn-lines tr').forEach(function(tr) {
            var lid = tr.querySelector('.jrn-ledger').value;
            var d = parseFloat(tr.querySelector('.jrn-dr').value) || 0;
            var c = parseFloat(tr.querySelector('.jrn-cr').value) || 0;
            var note = tr.querySelector('.jrn-note').value.trim() || null;
            if (lid && (d > 0 || c > 0)) lines.push({ ledger_id: lid, dr_amount: d, cr_amount: c, line_note: note });
        });
        header.party_name = 'Journal Adjustment';
        header.taxable_amount = totals.dr;
        header.total_amount = totals.dr;
        header.gst_type = 'None';
    }

    btn.disabled = true; btn.textContent = 'Saving...';
    try {
        var ins = await db.from('acct_vouchers').insert([header]).select().single();
        if (ins.error) throw ins.error;
        var voucherId = ins.data.id;
        var linePayload = lines.map(function(ln) { return Object.assign({ voucher_id: voucherId }, ln); });
        var lIns = await db.from('acct_voucher_lines').insert(linePayload);
        if (lIns.error) {
            await db.from('acct_vouchers').delete().eq('id', voucherId);
            throw lIns.error;
        }
        showAcctToast(vtype + ' voucher ' + voucherNo + ' saved (' + fmtAcctINR(header.total_amount) + ').');
        resetAcctVoucherForm();
        await renderAccountantDashboard();
    } catch (err) {
        showAcctError('Failed to save voucher: ' + (err && err.message ? err.message : 'Unknown error'));
    } finally {
        btn.disabled = false; btn.textContent = 'Save Voucher';
    }
}

async function deleteAcctVoucher(id) {
    if (!confirm('Delete this voucher permanently? This updates all ledgers and reports.')) return;
    var res = await db.from('acct_vouchers').delete().eq('id', id);
    if (res.error) { showAcctError('Delete failed: ' + res.error.message); return; }
    showAcctToast('Voucher deleted.');
    await renderAccountantDashboard();
}

function renderAcctDayBook() {
    var typeFilter = document.getElementById('acct-db-type').value;
    var search = (document.getElementById('acct-db-search').value || '').trim().toLowerCase();
    var list = getFilteredAcctVouchers().filter(function(v) {
        if (typeFilter !== 'all' && v.voucher_type !== typeFilter) return false;
        if (search) {
            var hay = (v.voucher_no + ' ' + (v.party_name || '') + ' ' + (v.reference_no || '') + ' ' + (v.narration || '')).toLowerCase();
            if (!hay.includes(search)) return false;
        }
        return true;
    });
    var tbody = document.getElementById('acct-daybook-body');
    if (!tbody) return;
    if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="rank-empty">No vouchers match your current filter.</td></tr>';
        return;
    }
    tbody.innerHTML = list.map(function(v) {
        return '<tr>' +
            '<td>' + formatDateOnlyDDMMYYYY(v.voucher_date) + '</td>' +
            '<td><strong>' + escapeAnalyticsHtml(v.voucher_no) + '</strong></td>' +
            '<td><span class="acct-badge ' + v.voucher_type + '">' + v.voucher_type + '</span></td>' +
            '<td>' + escapeAnalyticsHtml(v.party_name || '—') + (v.narration ? '<br><small style="color:var(--text-light);">' + escapeAnalyticsHtml(v.narration) + '</small>' : '') + '</td>' +
            '<td>' + escapeAnalyticsHtml(v.payment_mode || '—') + (v.reference_no ? '<br><small>' + escapeAnalyticsHtml(v.reference_no) + '</small>' : '') + '</td>' +
            '<td>' + escapeAnalyticsHtml(v.branch || 'Gondia HQ') + '</td>' +
            '<td><strong>' + fmtAcctINR(v.total_amount) + '</strong></td>' +
            '<td>' + voucherActionBtns(v) + '</td>' +
        '</tr>';
    }).join('');
}

function buildLedgerStatement(ledgerId) {
    var ledger = getLedgerById(ledgerId);
    if (!ledger) return null;
    var opDr = ledger.opening_type === 'Dr' ? Number(ledger.opening_balance || 0) : 0;
    var opCr = ledger.opening_type === 'Cr' ? Number(ledger.opening_balance || 0) : 0;
    var running = opDr - opCr;
    var vMap = {};
    getFilteredAcctVouchers().forEach(function(v) { vMap[v.id] = v; });

    var rows = acctData.lines.filter(function(ln) {
        return ln.ledger_id === ledgerId && vMap[ln.voucher_id];
    }).map(function(ln) {
        var v = vMap[ln.voucher_id];
        return {
            date: v.voucher_date,
            created: v.created_at,
            voucherNo: v.voucher_no,
            type: v.voucher_type,
            particulars: v.party_name || v.narration || ln.line_note || v.voucher_type,
            dr: Number(ln.dr_amount || 0),
            cr: Number(ln.cr_amount || 0)
        };
    }).sort(function(a, b) {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return String(a.created).localeCompare(String(b.created));
    });

    var totDr = 0, totCr = 0;
    rows.forEach(function(r) {
        running += (r.dr - r.cr);
        totDr += r.dr;
        totCr += r.cr;
        r.balance = running;
    });

    return { ledger: ledger, openingNet: opDr - opCr, totDr: totDr, totCr: totCr, closingNet: running, rows: rows };
}

function renderAcctCashBank() {
    var sel = document.getElementById('acct-cb-ledger');
    if (!sel) return;
    var prevVal = sel.value;
    var cbLedgers = acctData.ledgers.filter(function(l) { return l.group_name === 'Cash-in-Hand' || l.group_name === 'Bank Accounts'; });
    sel.innerHTML = cbLedgers.map(function(l) {
        return '<option value="' + l.id + '">' + escapeAnalyticsHtml(l.name) + ' (' + l.group_name + ')</option>';
    }).join('');
    if (prevVal && cbLedgers.some(function(l) { return l.id === prevVal; })) sel.value = prevVal;

    var st = buildLedgerStatement(sel.value);
    var sumEl = document.getElementById('acct-cb-summary');
    var tbody = document.getElementById('acct-cb-body');
    if (!st || !tbody) return;
    sumEl.innerHTML =
        '<div class="acct-cb-pill">Opening:<strong>' + formatBalanceDrCr(st.openingNet) + '</strong></div>' +
        '<div class="acct-cb-pill">Total In (Dr):<strong>' + fmtAcctINR(st.totDr) + '</strong></div>' +
        '<div class="acct-cb-pill">Total Out (Cr):<strong>' + fmtAcctINR(st.totCr) + '</strong></div>' +
        '<div class="acct-cb-pill">Closing Balance:<strong>' + formatBalanceDrCr(st.closingNet) + '</strong></div>';

    if (!st.rows.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="rank-empty">No transactions in this account for the selected period.</td></tr>';
        return;
    }
    tbody.innerHTML = st.rows.map(function(r) {
        return '<tr>' +
            '<td>' + formatDateOnlyDDMMYYYY(r.date) + '</td>' +
            '<td><strong>' + escapeAnalyticsHtml(r.voucherNo) + '</strong></td>' +
            '<td><span class="acct-badge ' + r.type + '">' + r.type + '</span></td>' +
            '<td>' + escapeAnalyticsHtml(r.particulars) + '</td>' +
            '<td class="acct-amt-dr">' + (r.dr > 0 ? fmtAcctINR(r.dr) : '—') + '</td>' +
            '<td class="acct-amt-cr">' + (r.cr > 0 ? fmtAcctINR(r.cr) : '—') + '</td>' +
            '<td><strong>' + formatBalanceDrCr(r.balance) + '</strong></td>' +
        '</tr>';
    }).join('');
}

function renderAcctLedgers() {
    var gf = document.getElementById('acct-ledger-group-filter').value;
    var q = (document.getElementById('acct-ledger-search').value || '').trim().toLowerCase();
    var balMap = computeLedgerBalances(getFilteredAcctVouchers());
    var list = acctData.ledgers.filter(function(l) {
        if (gf !== 'all' && l.group_name !== gf) return false;
        if (q) {
            var hay = (l.name + ' ' + (l.phone || '') + ' ' + (l.gstin || '') + ' ' + l.group_name).toLowerCase();
            if (!hay.includes(q)) return false;
        }
        return true;
    });

    var tbody = document.getElementById('acct-ledgers-body');
    if (!tbody) return;
    tbody.innerHTML = list.map(function(l) {
        var b = balMap[l.id] || { netDr: 0 };
        var opTxt = fmtAcctINR(l.opening_balance) + ' ' + l.opening_type;
        var contact = [l.gstin, l.phone].filter(Boolean).join(' • ') || '—';
        return '<tr>' +
            '<td><strong>' + escapeAnalyticsHtml(l.name) + '</strong></td>' +
            '<td>' + escapeAnalyticsHtml(l.group_name) + '</td>' +
            '<td>' + opTxt + '</td>' +
            '<td>' + escapeAnalyticsHtml(contact) + '</td>' +
            '<td><strong>' + formatBalanceDrCr(b.netDr) + '</strong></td>' +
            '<td>' +
                '<button type="button" class="action-btn btn-edit" onclick="openAcctStmtModal(\'' + l.id + '\')">Statement</button>' +
                '<button type="button" class="action-btn" style="background:var(--surface-subtle);color:var(--text-dark);" onclick="openAcctLedgerModal(\'' + l.id + '\')">Edit</button>' +
            '</td>' +
        '</tr>';
    }).join('');
}

function openAcctLedgerModal(ledgerId) {
    var l = ledgerId ? getLedgerById(ledgerId) : null;
    document.getElementById('acct-ledger-modal-title').textContent = l ? 'Edit Ledger' : 'New Ledger / Party';
    document.getElementById('acct-l-id').value = l ? l.id : '';
    document.getElementById('acct-l-name').value = l ? l.name : '';
    document.getElementById('acct-l-group').value = l ? l.group_name : 'Sundry Debtors';
    document.getElementById('acct-l-branch').value = l ? (l.branch || 'Gondia HQ') : 'Gondia HQ';
    document.getElementById('acct-l-opening').value = l ? l.opening_balance : 0;
    document.getElementById('acct-l-optype').value = l ? l.opening_type : 'Dr';
    document.getElementById('acct-l-gstin').value = l ? (l.gstin || '') : '';
    document.getElementById('acct-l-phone').value = l ? (l.phone || '') : '';
    document.getElementById('acct-l-address').value = l ? (l.address || '') : '';
    var m = document.getElementById('acct-ledger-modal');
    m.style.display = 'flex';
    m.classList.add('active');
}

function closeAcctLedgerModal() {
    var m = document.getElementById('acct-ledger-modal');
    m.style.display = 'none';
    m.classList.remove('active');
}

async function handleAcctLedgerSubmit(e) {
    e.preventDefault();
    var id = document.getElementById('acct-l-id').value;
    var gname = document.getElementById('acct-l-group').value;
    var payload = {
        name: document.getElementById('acct-l-name').value.trim(),
        group_name: gname,
        nature: ACCT_GROUP_NATURE[gname] || 'Asset',
        branch: document.getElementById('acct-l-branch').value,
        opening_balance: parseFloat(document.getElementById('acct-l-opening').value) || 0,
        opening_type: document.getElementById('acct-l-optype').value,
        gstin: document.getElementById('acct-l-gstin').value.trim() || null,
        phone: document.getElementById('acct-l-phone').value.trim() || null,
        address: document.getElementById('acct-l-address').value.trim() || null
    };
    var res = id
        ? await db.from('acct_ledgers').update(payload).eq('id', id)
        : await db.from('acct_ledgers').insert([payload]);
    if (res.error) { showAcctError('Ledger save failed: ' + res.error.message); return; }
    closeAcctLedgerModal();
    showAcctToast('Ledger "' + payload.name + '" saved.');
    await renderAccountantDashboard();
}

function openAcctStmtModal(ledgerId) {
    acctState.modalLedgerId = ledgerId;
    var st = buildLedgerStatement(ledgerId);
    if (!st) return;
    document.getElementById('acct-stmt-title').textContent = st.ledger.name + ' (' + st.ledger.group_name + ')';
    document.getElementById('acct-stmt-summary').innerHTML =
        '<div class="acct-cb-pill">Opening:<strong>' + formatBalanceDrCr(st.openingNet) + '</strong></div>' +
        '<div class="acct-cb-pill">Total Dr:<strong>' + fmtAcctINR(st.totDr) + '</strong></div>' +
        '<div class="acct-cb-pill">Total Cr:<strong>' + fmtAcctINR(st.totCr) + '</strong></div>' +
        '<div class="acct-cb-pill">Closing:<strong>' + formatBalanceDrCr(st.closingNet) + '</strong></div>';
    document.getElementById('acct-stmt-body').innerHTML = st.rows.length
        ? st.rows.map(function(r) {
            return '<tr><td>' + formatDateOnlyDDMMYYYY(r.date) + '</td><td><strong>' + escapeAnalyticsHtml(r.voucherNo) + '</strong></td><td><span class="acct-badge ' + r.type + '">' + r.type + '</span></td><td>' + escapeAnalyticsHtml(r.particulars) + '</td><td class="acct-amt-dr">' + (r.dr > 0 ? fmtAcctINR(r.dr) : '—') + '</td><td class="acct-amt-cr">' + (r.cr > 0 ? fmtAcctINR(r.cr) : '—') + '</td><td><strong>' + formatBalanceDrCr(r.balance) + '</strong></td></tr>';
        }).join('')
        : '<tr><td colspan="7" class="rank-empty">No transactions found for this ledger.</td></tr>';
    var m = document.getElementById('acct-stmt-modal');
    m.style.display = 'flex';
    m.classList.add('active');
}

function closeAcctStmtModal() {
    var m = document.getElementById('acct-stmt-modal');
    m.style.display = 'none';
    m.classList.remove('active');
}

function renderAcctReports() {
    var out = document.getElementById('acct-report-output');
    if (!out) return;
    var vList = getFilteredAcctVouchers();
    var balMap = computeLedgerBalances(vList);

    if (acctState.reportTab === 'trial') {
        var totDr = 0, totCr = 0;
        var csvRows = [];
        var rowsHtml = Object.keys(balMap).map(function(id) {
            var b = balMap[id];
            var cDr = b.netDr > 0 ? b.netDr : 0;
            var cCr = b.netDr < 0 ? -b.netDr : 0;
            if (b.opDr === 0 && b.opCr === 0 && b.dr === 0 && b.cr === 0) return '';
            totDr += cDr; totCr += cCr;
            csvRows.push([b.ledger.name, b.ledger.group_name, cDr.toFixed(2), cCr.toFixed(2)]);
            return '<tr><td><strong>' + escapeAnalyticsHtml(b.ledger.name) + '</strong></td><td>' + escapeAnalyticsHtml(b.ledger.group_name) + '</td><td>' + (cDr > 0 ? fmtAcctINR(cDr) : '—') + '</td><td>' + (cCr > 0 ? fmtAcctINR(cCr) : '—') + '</td></tr>';
        }).join('');
        acctState.lastReportName = 'trial_balance.csv';
        acctState.lastReportHeaders = ['Ledger', 'Group', 'Closing Dr', 'Closing Cr'];
        acctState.lastReportRows = csvRows;
        var balanced = Math.abs(totDr - totCr) < 0.05;
        out.innerHTML = '<div class="table-container"><table><thead><tr><th>Ledger</th><th>Group</th><th>Debit (₹)</th><th>Credit (₹)</th></tr></thead><tbody>' +
            (rowsHtml || '<tr><td colspan="4" class="rank-empty">No balances yet.</td></tr>') +
            '<tr style="font-weight:800;background:var(--table-header);"><td colspan="2">Total (' + (balanced ? 'Balanced' : 'Diff: ' + fmtAcctINR(Math.abs(totDr - totCr))) + ')</td><td>' + fmtAcctINR(totDr) + '</td><td>' + fmtAcctINR(totCr) + '</td></tr></tbody></table></div>';
    } else if (acctState.reportTab === 'pnl') {
        var expRows = [], incRows = [], totExp = 0, totInc = 0, csv = [];
        Object.keys(balMap).forEach(function(id) {
            var b = balMap[id];
            if (b.ledger.nature === 'Expense' && b.netDr !== 0) {
                totExp += b.netDr;
                expRows.push('<tr><td>' + escapeAnalyticsHtml(b.ledger.name) + '</td><td><strong>' + fmtAcctINR(b.netDr) + '</strong></td></tr>');
                csv.push(['Expense', b.ledger.name, b.netDr.toFixed(2)]);
            }
            if (b.ledger.nature === 'Income' && b.netDr !== 0) {
                var amt = -b.netDr;
                totInc += amt;
                incRows.push('<tr><td>' + escapeAnalyticsHtml(b.ledger.name) + '</td><td><strong>' + fmtAcctINR(amt) + '</strong></td></tr>');
                csv.push(['Income', b.ledger.name, amt.toFixed(2)]);
            }
        });
        var netProfit = totInc - totExp;
        acctState.lastReportName = 'profit_and_loss.csv';
        acctState.lastReportHeaders = ['Type', 'Ledger', 'Amount'];
        acctState.lastReportRows = csv;
        out.innerHTML = '<div class="acct-split-reports">' +
            '<div class="table-container"><table><thead><tr><th>Expenses</th><th>Amount (₹)</th></tr></thead><tbody>' + (expRows.join('') || '<tr><td colspan="2" class="rank-empty">No expenses yet.</td></tr>') + (netProfit > 0 ? '<tr><td><strong>Net Profit</strong></td><td class="acct-amt-dr">' + fmtAcctINR(netProfit) + '</td></tr>' : '') + '<tr style="font-weight:800;"><td>Total</td><td>' + fmtAcctINR(Math.max(totExp, totInc)) + '</td></tr></tbody></table></div>' +
            '<div class="table-container"><table><thead><tr><th>Incomes</th><th>Amount (₹)</th></tr></thead><tbody>' + (incRows.join('') || '<tr><td colspan="2" class="rank-empty">No income yet.</td></tr>') + (netProfit < 0 ? '<tr><td><strong>Net Loss</strong></td><td class="acct-amt-cr">' + fmtAcctINR(Math.abs(netProfit)) + '</td></tr>' : '') + '<tr style="font-weight:800;"><td>Total</td><td>' + fmtAcctINR(Math.max(totExp, totInc)) + '</td></tr></tbody></table></div>' +
        '</div>';
    } else if (acctState.reportTab === 'bs') {
        var liabRows = [], assetRows = [], totLiab = 0, totAsset = 0, incSum = 0, expSum = 0, bsCsv = [];
        Object.keys(balMap).forEach(function(id) {
            var b = balMap[id];
            if (b.ledger.nature === 'Income') incSum += (-b.netDr);
            if (b.ledger.nature === 'Expense') expSum += b.netDr;
            if (b.ledger.nature === 'Asset' && Math.abs(b.netDr) > 0.005) {
                totAsset += b.netDr;
                assetRows.push('<tr><td>' + escapeAnalyticsHtml(b.ledger.name) + '</td><td><strong>' + fmtAcctINR(b.netDr) + '</strong></td></tr>');
                bsCsv.push(['Asset', b.ledger.name, b.netDr.toFixed(2)]);
            }
            if (b.ledger.nature === 'Liability' && Math.abs(b.netDr) > 0.005) {
                var lv = -b.netDr;
                totLiab += lv;
                liabRows.push('<tr><td>' + escapeAnalyticsHtml(b.ledger.name) + '</td><td><strong>' + fmtAcctINR(lv) + '</strong></td></tr>');
                bsCsv.push(['Liability', b.ledger.name, lv.toFixed(2)]);
            }
        });
        var np = incSum - expSum;
        if (Math.abs(np) > 0.005) {
            totLiab += np;
            liabRows.push('<tr><td><strong>Current Period ' + (np >= 0 ? 'Net Profit' : 'Net Loss') + '</strong></td><td><strong>' + fmtAcctINR(np) + '</strong></td></tr>');
        }
        acctState.lastReportName = 'balance_sheet.csv';
        acctState.lastReportHeaders = ['Section', 'Ledger', 'Amount'];
        acctState.lastReportRows = bsCsv;
        out.innerHTML = '<div class="acct-split-reports">' +
            '<div class="table-container"><table><thead><tr><th>Liabilities &amp; Capital</th><th>Amount (₹)</th></tr></thead><tbody>' + (liabRows.join('') || '<tr><td colspan="2" class="rank-empty">No liabilities yet.</td></tr>') + '<tr style="font-weight:800;"><td>Total</td><td>' + fmtAcctINR(totLiab) + '</td></tr></tbody></table></div>' +
            '<div class="table-container"><table><thead><tr><th>Assets</th><th>Amount (₹)</th></tr></thead><tbody>' + (assetRows.join('') || '<tr><td colspan="2" class="rank-empty">No assets yet.</td></tr>') + '<tr style="font-weight:800;"><td>Total</td><td>' + fmtAcctINR(totAsset) + '</td></tr></tbody></table></div>' +
        '</div>';
    } else {
        var gstList = vList.filter(function(v) { return v.voucher_type === 'Sales' || v.voucher_type === 'Purchase'; });
        var oC = 0, oS = 0, oI = 0, iC = 0, iS = 0, iI = 0, gCsv = [];
        var gRows = gstList.map(function(v) {
            var cg = Number(v.cgst_amount || 0), sg = Number(v.sgst_amount || 0), ig = Number(v.igst_amount || 0);
            if (v.voucher_type === 'Sales') { oC += cg; oS += sg; oI += ig; }
            else { iC += cg; iS += sg; iI += ig; }
            gCsv.push([formatDateOnlyDDMMYYYY(v.voucher_date), v.voucher_no, v.voucher_type, v.party_name || '', v.party_gstin || 'B2C', v.hsn_sac || '', v.taxable_amount, v.gst_rate + '%', cg, sg, ig, v.total_amount]);
            return '<tr><td>' + formatDateOnlyDDMMYYYY(v.voucher_date) + '</td><td><strong>' + escapeAnalyticsHtml(v.voucher_no) + '</strong></td><td><span class="acct-badge ' + v.voucher_type + '">' + v.voucher_type + '</span></td><td>' + escapeAnalyticsHtml(v.party_name || '—') + '<br><small>' + escapeAnalyticsHtml(v.party_gstin || 'B2C') + '</small></td><td>' + fmtAcctINR(v.taxable_amount) + '</td><td>' + v.gst_rate + '%</td><td>' + fmtAcctINR(cg + sg + ig) + '</td><td><strong>' + fmtAcctINR(v.total_amount) + '</strong></td></tr>';
        }).join('');
        acctState.lastReportName = 'gst_summary.csv';
        acctState.lastReportHeaders = ['Date', 'Voucher No', 'Type', 'Party', 'GSTIN', 'HSN/SAC', 'Taxable', 'Rate', 'CGST', 'SGST', 'IGST', 'Total'];
        acctState.lastReportRows = gCsv;
        out.innerHTML =
            '<div class="acct-cb-summary">' +
                '<div class="acct-cb-pill">Output GST (Sales):<strong>' + fmtAcctINR(oC + oS + oI) + '</strong></div>' +
                '<div class="acct-cb-pill">Input GST (ITC):<strong>' + fmtAcctINR(iC + iS + iI) + '</strong></div>' +
                '<div class="acct-cb-pill">Net CGST:<strong>' + fmtAcctINR(oC - iC) + '</strong></div>' +
                '<div class="acct-cb-pill">Net SGST:<strong>' + fmtAcctINR(oS - iS) + '</strong></div>' +
                '<div class="acct-cb-pill">Net IGST:<strong>' + fmtAcctINR(oI - iI) + '</strong></div>' +
            '</div>' +
            '<div class="table-container"><table><thead><tr><th>Date</th><th>Bill No</th><th>Type</th><th>Party / GSTIN</th><th>Taxable</th><th>Rate</th><th>GST</th><th>Total</th></tr></thead><tbody>' + (gRows || '<tr><td colspan="8" class="rank-empty">No GST Sales or Purchase bills recorded yet.</td></tr>') + '</tbody></table></div>';
    }
}

function exportAcctDayBookCSV() {
    var rows = getFilteredAcctVouchers().map(function(v) {
        return [formatDateOnlyDDMMYYYY(v.voucher_date), v.voucher_no, v.voucher_type, v.party_name || '', v.payment_mode || '', v.reference_no || '', v.branch || '', v.taxable_amount, v.cgst_amount, v.sgst_amount, v.igst_amount, v.total_amount, v.narration || ''];
    });
    downloadCSV('day_book.csv', ['Date', 'Voucher No', 'Type', 'Party', 'Mode', 'Ref No', 'Branch', 'Taxable', 'CGST', 'SGST', 'IGST', 'Total', 'Narration'], rows);
}

function exportCurrentStatementCSV(source) {
    var lid = source === 'modal' ? acctState.modalLedgerId : document.getElementById('acct-cb-ledger').value;
    var st = buildLedgerStatement(lid);
    if (!st) return;
    var rows = st.rows.map(function(r) {
        return [formatDateOnlyDDMMYYYY(r.date), r.voucherNo, r.type, r.particulars, r.dr, r.cr, r.balance.toFixed(2)];
    });
    downloadCSV(st.ledger.name.replace(/[^a-z0-9]/gi, '_') + '_statement.csv', ['Date', 'Voucher No', 'Type', 'Particulars', 'Debit', 'Credit', 'Running Balance (Net Dr)'], rows);
}

function exportAcctReportCSV() {
    downloadCSV(acctState.lastReportName, acctState.lastReportHeaders, acctState.lastReportRows);
}

function printAcctVoucher(voucherId) {
    var v = acctData.vouchers.find(function(x) { return x.id === voucherId; });
    if (!v) return;
    var vLines = acctData.lines.filter(function(ln) { return ln.voucher_id === voucherId; });
    var linesHtml = vLines.map(function(ln) {
        var l = getLedgerById(ln.ledger_id);
        return '<tr><td>' + escapeAnalyticsHtml(l ? l.name : 'Account') + '</td><td>' + (Number(ln.dr_amount) > 0 ? fmtAcctINR(ln.dr_amount) : '—') + '</td><td>' + (Number(ln.cr_amount) > 0 ? fmtAcctINR(ln.cr_amount) : '—') + '</td></tr>';
    }).join('');
    document.getElementById('acct-print-body').innerHTML =
        '<div class="acct-slip">' +
            '<div class="acct-slip-head"><div><h2 style="margin:0;color:var(--primary-red);">MODEL AUTOMOBILES</h2><small>Gondia &bull; Authorized Swaraj Dealership &bull; Ph: 8830207498</small></div><div style="text-align:right;"><strong>' + v.voucher_type.toUpperCase() + ' VOUCHER</strong><br><small>' + escapeAnalyticsHtml(v.voucher_no) + '</small></div></div>' +
            '<div class="acct-slip-meta">' +
                '<div><strong>Date:</strong> ' + formatDateOnlyDDMMYYYY(v.voucher_date) + '</div>' +
                '<div><strong>Branch:</strong> ' + escapeAnalyticsHtml(v.branch || 'Gondia HQ') + '</div>' +
                '<div><strong>Party:</strong> ' + escapeAnalyticsHtml(v.party_name || '—') + '</div>' +
                '<div><strong>Payment Mode:</strong> ' + escapeAnalyticsHtml(v.payment_mode || '—') + '</div>' +
                (v.party_gstin ? '<div><strong>Party GSTIN:</strong> ' + escapeAnalyticsHtml(v.party_gstin) + '</div>' : '') +
                (v.reference_no ? '<div><strong>Ref / Bill No:</strong> ' + escapeAnalyticsHtml(v.reference_no) + '</div>' : '') +
            '</div>' +
            '<table style="width:100%;min-width:0;border-collapse:collapse;"><thead><tr><th>Account</th><th>Debit (₹)</th><th>Credit (₹)</th></tr></thead><tbody>' + linesHtml + '</tbody></table>' +
            (v.narration ? '<p style="margin-top:12px;font-size:0.84rem;"><strong>Narration:</strong> ' + escapeAnalyticsHtml(v.narration) + '</p>' : '') +
            '<div style="display:flex;justify-content:space-between;margin-top:28px;font-size:0.8rem;color:var(--text-light);"><span>Prepared By: ' + escapeAnalyticsHtml(v.created_by_name || 'Accountant') + '</span><span>Authorized Signatory</span></div>' +
        '</div>';
    var m = document.getElementById('acct-print-modal');
    m.style.display = 'flex';
    m.classList.add('active');
}

// Init
initLogin();
// Force Vercel deployment (v26)
