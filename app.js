
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

const page = document.body.dataset.page;

const SUPABASE_URL = 'https://jfeuqafkplaupfblvybn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_IAGb-4w89Tldj8jopn0OFQ_e0YYdZpj';

// NAVIGASI
const nav = `
<header class="topbar">
  <div class="wrap nav">
    <a class="brand" href="index.html">NUSA <b>PROXY</b></a>
    <button class="menu" id="menuBtn">☰</button>
    <nav class="links" id="navLinks">
      <a href="index.html" data-nav="home">Beranda</a>
      <a href="services.html" data-nav="services">Layanan</a>
      <a href="checkout.html" data-nav="checkout">Pembayaran</a>
      <a href="dashboard.html" data-nav="dashboard">Dashboard</a>
      <a href="help.html" data-nav="help">Bantuan & Profil</a>
    </nav>
  </div>
</header>`;

const foot = `
<footer class="footer">
  <div class="wrap">
    <b>NUSA PROXY</b> · All Protocols, One Service
    <br>
    <span>Website terhubung ke Supabase. Layanan proxy dan pembayaran nyata masih dalam tahap pembangunan.</span>
  </div>
</footer>`;

document.body.insertAdjacentHTML('afterbegin', nav);
document.body.insertAdjacentHTML('beforeend', foot);

$$('[data-nav]').forEach(a => {
  if (a.dataset.nav === page) a.classList.add('active');
});

$('#menuBtn')?.addEventListener('click', () => {
  $('#navLinks')?.classList.toggle('open');
});

// UTILITAS
function money(n) {
  return Number(n) === 0
    ? 'GRATIS'
    : 'Rp' + Number(n).toLocaleString('id-ID');
}

function durationText(minutes) {
  if (minutes === 20) return '20 menit';
  if (minutes === 1440) return '1 hari';
  if (minutes === 10080) return '1 minggu';
  if (minutes === 43200) return '1 bulan';
  return `${minutes} menit`;
}

function showNotice(element, message, success = false) {
  if (!element) return;
  element.hidden = false;
  element.textContent = message;
  element.classList.toggle('success', success);
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
}

// MEMUAT SUPABASE
function loadSupabase() {
  return new Promise((resolve, reject) => {
    if (window.supabase?.createClient) {
      resolve(window.supabase);
      return;
    }

    const script = document.createElement('script');
    script.src =
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';

    script.onload = () => {
      if (window.supabase?.createClient) {
        resolve(window.supabase);
      } else {
        reject(new Error('Library Supabase gagal dimuat.'));
      }
    };

    script.onerror = () => {
      reject(new Error('Tidak bisa memuat library Supabase.'));
    };

    document.head.appendChild(script);
  });
}

async function startApp() {
  const library = await loadSupabase();

  const db = library.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  window.nusaSupabase = db;

  // MEMBACA PAKET
  async function getPlans() {
    const { data, error } = await db
      .from('plans')
      .select('id,name,price,duration_minutes')
      .order('price', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  // HALAMAN LAYANAN
  if (page === 'services') {
    const box = $('#planGrid');

    try {
      const plans = await getPlans();

      if (!box) return;

      if (!plans.length) {
        box.textContent = 'Belum ada paket tersedia.';
        return;
      }

      box.innerHTML = plans.map(p => `
        <article class="card price-card">
          <span class="pill">
            ${Number(p.price) === 0 ? 'COBA GRATIS' : 'SEMUA PROTOKOL'}
          </span>

          <h3>${escapeHTML(p.name)}</h3>

          <div class="price">
            ${money(p.price)}
            <small> / ${durationText(p.duration_minutes)}</small>
          </div>

          <p class="muted">
            Akses seluruh protokol NUSA PROXY dalam satu layanan.
          </p>

          <ul class="list">
            <li>SOCKS5</li>
            <li>HTTP / HTTPS</li>
            <li>SSH Tunnel</li>
            <li>WireGuard & OpenVPN</li>
          </ul>

          <button class="choosePlan" data-plan="${escapeHTML(p.id)}">
            ${Number(p.price) === 0 ? 'Mulai trial' : 'Pilih durasi'}
          </button>
        </article>
      `).join('');

      $$('.choosePlan').forEach(button => {
        button.addEventListener('click', () => {
          localStorage.setItem('np_plan', button.dataset.plan);
          location.href = 'checkout.html';
        });
      });

    } catch (error) {
      if (box) {
        box.textContent = 'Gagal membaca paket: ' + error.message;
      }
    }
  }

  // HALAMAN AKUN: DAFTAR DAN LOGIN
  if (page === 'help') {
    const section = document.createElement('section');
    section.className = 'section';

    section.innerHTML = `
      <div class="card">
        <h2>Akun NUSA PROXY</h2>

        <p class="muted">
          Daftar akun baru atau masuk menggunakan akun kamu.
        </p>

        <div id="accountStatus" class="notice">
          Memeriksa koneksi akun...
        </div>

        <div id="authForms">

          <form id="registerForm" class="form">
            <h3>Daftar akun baru</h3>

            <div class="field">
              <label>Nama lengkap</label>
              <input id="regName" required maxlength="100"
                placeholder="Nama kamu">
            </div>

            <div class="field">
              <label>Email</label>
              <input id="regEmail" type="email" required
                placeholder="nama@email.com">
            </div>

            <div class="field">
              <label>Password (minimal 8 karakter)</label>
              <input id="regPassword" type="password"
                minlength="8" required placeholder="Buat password">
            </div>

            <button type="submit">Daftar sekarang</button>
          </form>

          <hr style="border-color:var(--line);margin:24px 0">

          <form id="loginForm" class="form">
            <h3>Login pelanggan</h3>

            <div class="field">
              <label>Email</label>
              <input id="loginEmail" type="email" required
                placeholder="nama@email.com">
            </div>

            <div class="field">
              <label>Password</label>
              <input id="loginPassword" type="password"
                required placeholder="Password akun">
            </div>

            <button type="submit">Login</button>
          </form>

          <p class="small muted" id="authMessage"></p>
        </div>

        <button id="logoutBtn" class="secondary" hidden>
          Logout
        </button>
      </div>
    `;

    $('main')?.appendChild(section);

    const status = $('#accountStatus');
    const message = $('#authMessage');

    async function updateAccount(user) {
      if (user) {
        status.className = 'notice success';
        status.textContent = 'Login sebagai ' + user.email;
        $('#authForms').hidden = true;
        $('#logoutBtn').hidden = false;
      } else {
        status.className = 'notice';
        status.textContent = 'Belum login. Silakan daftar atau login.';
        $('#authForms').hidden = false;
        $('#logoutBtn').hidden = true;
      }
    }

    const { data: sessionData, error: sessionError } =
      await db.auth.getSession();

    if (sessionError) throw sessionError;

    await updateAccount(sessionData.session?.user || null);

    db.auth.onAuthStateChange((_event, session) => {
      updateAccount(session?.user || null);
    });

    // DAFTAR
    $('#registerForm').addEventListener('submit', async e => {
      e.preventDefault();

      const button = e.currentTarget.querySelector('button');
      button.disabled = true;
      message.textContent = 'Sedang membuat akun...';

      try {
        const { data, error } = await db.auth.signUp({
          email: $('#regEmail').value.trim(),
          password: $('#regPassword').value,
          options: {
            data: {
              full_name: $('#regName').value.trim()
            }
          }
        });

        if (error) throw error;

        message.textContent = data.session
          ? 'Pendaftaran berhasil. Kamu sudah login.'
          : 'Pendaftaran berhasil. Periksa email untuk konfirmasi sebelum login.';

      } catch (error) {
        message.textContent = 'Pendaftaran gagal: ' + error.message;
      } finally {
        button.disabled = false;
      }
    });

    // LOGIN
    $('#loginForm').addEventListener('submit', async e => {
      e.preventDefault();

      const button = e.currentTarget.querySelector('button');
      button.disabled = true;
      message.textContent = 'Sedang login...';

      try {
        const { error } = await db.auth.signInWithPassword({
          email: $('#loginEmail').value.trim(),
          password: $('#loginPassword').value
        });

        if (error) throw error;

        location.href = 'dashboard.html';

      } catch (error) {
        message.textContent = 'Login gagal: ' + error.message;
      } finally {
        button.disabled = false;
      }
    });

    // LOGOUT
    $('#logoutBtn').addEventListener('click', async () => {
      const { error } = await db.auth.signOut();

      if (error) {
        message.textContent = error.message;
      } else {
        location.reload();
      }
    });
  }

  // HALAMAN DASHBOARD
  if (page === 'dashboard') {
    const { data: sessionData, error: sessionError } =
      await db.auth.getSession();

    if (sessionError) throw sessionError;

    const user = sessionData.session?.user;

    if (!user) {
      const notice = document.createElement('div');
      notice.className = 'notice';
      notice.innerHTML =
        'Kamu belum login. Silakan <a href="help.html"><u>login terlebih dahulu</u></a>.';

      $('main')?.prepend(notice);

      const trialButton = $('#trialBtn');
      if (trialButton) trialButton.disabled = true;

    } else {
      const account = document.createElement('section');
      account.className = 'section';

      account.innerHTML = `
        <div class="card">
          <div class="eyebrow">AKUN PELANGGAN</div>
          <h3>${escapeHTML(user.email)}</h3>

          <p class="muted small">
            ID pelanggan: ${escapeHTML(user.id)}
          </p>

          <a class="btn secondary" href="help.html">Kelola akun</a>

          <button id="dashLogout" class="secondary">Logout</button>

          <div id="subscriptionStatus" class="notice">
            Memuat data langganan...
          </div>
        </div>
      `;

      $('main')?.prepend(account);

      $('#dashLogout').addEventListener('click', async () => {
        await db.auth.signOut();
        location.href = 'index.html';
      });

      // BACA LANGGANAN
      try {
        const { data, error } = await db
          .from('subscriptions')
          .select('status,started_at,expires_at,plans(name,price,duration_minutes)')
          .eq('user_id', user.id)
          .order('started_at', { ascending: false })
          .limit(1);

        if (error) throw error;

        const subscription = data?.[0];
        const target = $('#subscriptionStatus');

        if (subscription) {
          $('#dashPlan').textContent =
            subscription.plans?.name || 'Langganan';

          $('#dashPrice').textContent =
            money(subscription.plans?.price || 0);

          $('#dashDuration').textContent =
            durationText(subscription.plans?.duration_minutes || 0);

          const expired =
            subscription.expires_at &&
            new Date(subscription.expires_at) <= new Date();

          target.textContent = expired
            ? 'Trial atau langganan sudah kedaluwarsa.'
            : 'Status langganan: ' + subscription.status;

        } else {
          target.textContent =
            'Belum ada langganan. Silakan mulai trial atau pilih paket.';
        }

      } catch (error) {
        $('#subscriptionStatus').textContent =
          'Gagal membaca langganan: ' + error.message;
      }
    }

    // AKTIVASI TRIAL
    $('#trialBtn')?.addEventListener('click', async () => {
      const button = $('#trialBtn');
      const notice = $('#trialNotice');

      if (!user) {
        showNotice(notice, 'Silakan login terlebih dahulu.');
        return;
      }

      button.disabled = true;
      button.textContent = 'Mengaktifkan trial...';

      try {
        const { data, error } =
          await db.functions.invoke('start-trial');

        if (error) {
          let message = error.message;

          try {
            const details = await error.context.json();
            message = details.error || message;
          } catch (_) {}

          throw new Error(message);
        }

        if (!data?.success) {
          throw new Error(data?.error || 'Trial gagal diaktifkan.');
        }

        showNotice(
          notice,
          'Trial berhasil diaktifkan! Masa aktif 20 menit dimulai sekarang.',
          true
        );

        button.textContent = 'Trial berhasil diaktifkan';

        setTimeout(() => location.reload(), 1500);

      } catch (error) {
        showNotice(notice, error.message);
        button.disabled = false;
        button.textContent = 'Mulai trial';
      }
    });
  }

  // HALAMAN CHECKOUT
  if (page === 'checkout') {
    const { data: sessionData, error: sessionError } =
      await db.auth.getSession();

    if (sessionError) throw sessionError;

    const user = sessionData.session?.user;
    const form = $('#checkoutForm');
    const notice = $('#checkoutNotice');

    if (!user) {
      showNotice(
        notice,
        'Silakan login terlebih dahulu melalui halaman Bantuan & Profil.'
      );

      const link = document.createElement('a');
      link.href = 'help.html';
      link.className = 'btn secondary';
      link.textContent = 'Login / Daftar';

      form?.appendChild(link);

      const submitButton =
        form?.querySelector('button[type="submit"]');

      if (submitButton) submitButton.disabled = true;

    } else {
      const emailInput =
        form?.querySelector('input[type="email"]');

      if (emailInput) {
        emailInput.value = user.email || '';
        emailInput.readOnly = true;
      }

      const selectedPlanId = localStorage.getItem('np_plan');

      const { data: plan, error: planError } = await db
        .from('plans')
        .select('id,name,price,duration_minutes')
        .eq('id', selectedPlanId)
        .maybeSingle();

      if (planError) {
        showNotice(notice, 'Gagal membaca paket: ' + planError.message);

      } else if (plan) {
        $('#orderName').textContent = plan.name;
        $('#orderDuration').textContent =
          durationText(plan.duration_minutes);
        $('#orderPrice').textContent = money(plan.price);

      } else {
        showNotice(
          notice,
          'Paket tidak ditemukan. Silakan pilih paket lagi.'
        );
      }

      form?.addEventListener('submit', e => {
        e.preventDefault();

        showNotice(
          notice,
          'Pembayaran belum dapat diproses karena payment gateway belum dipasang.'
        );
      });
    }
  }

  // HALAMAN ADMIN: DATA DEMO
  if (page === 'admin' && $('#riskRows')) {
    const rows = [
      ['NS001', 'demo@example.com', '203.0.113.10', 'Ditinjau'],
      ['NS002', 'sample@example.com', '198.51.100.7', 'Normal'],
      ['NS003', 'test@example.com', '203.0.113.10', 'Perlu pemeriksaan']
    ];

    $('#riskRows').innerHTML = rows.map(r => `
      <tr>
        <td>${r[0]}</td>
        <td>${r[1]}</td>
        <td>${r[2]}</td>
        <td>
          <span class="status ${r[3] === 'Normal' ? '' : 'warn'}">
            ${r[3]}
          </span>
        </td>
      </tr>
    `).join('');
  }

  console.log('NUSA PROXY: Supabase berhasil terhubung.');
}

// MENANGKAP ERROR
startApp().catch(error => {
  console.error('NUSA PROXY ERROR:', error);

  const notice = document.createElement('div');
  notice.className = 'notice';
  notice.textContent = 'Koneksi Supabase gagal: ' + error.message;

  $('main')?.prepend(notice);
});
iv');
      notice.className = 'notice';

      notice.innerHTML =
        'Kamu belum login. Silakan <a href="help.html"><u>login terlebih dahulu</u></a> untuk melihat akun.';

      $('main')?.prepend(notice);

      if ($('#trialBtn')) {
        $('#trialBtn').disabled = true;
      }

    } else {
      const account = document.createElement('section');
      account.className = 'section';

      account.innerHTML = `
        <div class="card">
          <div class="eyebrow">AKUN PELANGGAN</div>

          <h3>${escapeHTML(user.email)}</h3>

          <p class="muted small">
            ID pelanggan: ${escapeHTML(user.id)}
          </p>

          <a class="btn secondary" href="help.html">
            Kelola akun
          </a>

          <button id="dashLogout" class="secondary">
            Logout
          </button>

          <div id="subscriptionStatus" class="notice">
            Memuat data langganan...
          </div>
        </div>
      `;

      $('main')?.prepend(account);

      $('#dashLogout').addEventListener('click', async () => {
        await db.auth.signOut();
        location.href = 'index.html';
      });

      // MEMBACA LANGGANAN
      try {
        const { data, error } = await db
          .from('subscriptions')
          .select('status,started_at,expires_at,plans(name,price,duration_minutes)')
          .eq('user_id', user.id)
          .order('started_at', { ascending: false })
          .limit(1);

        if (error) throw error;

        const subscription = data?.[0];
        const target = $('#subscriptionStatus');

        if (subscription) {
          $('#dashPlan').textContent =
            subscription.plans?.name || 'Langganan';

          $('#dashPrice').textContent =
            money(subscription.plans?.price || 0);

          $('#dashDuration').textContent =
            durationText(subscription.plans?.duration_minutes || 0);

          const expired =
            subscription.expires_at &&
            new Date(subscription.expires_at) <= new Date();

          target.textContent = expired
            ? 'Trial atau langganan sudah kedaluwarsa.'
            : 'Status langganan: ' + subscription.status;

        } else {
          target.textContent =
            'Belum ada langganan. Silakan mulai trial atau pilih paket.';
        }

      } catch (error) {
        $('#subscriptionStatus').textContent =
          'Gagal membaca langganan: ' + error.message;
      }
    }

    // AKTIVASI TRIAL OTOMATIS
    $('#trialBtn')?.addEventListener('click', async () => {
      const button = $('#trialBtn');
      const notice = $('#trialNotice');

      button.disabled = true;
      button.textContent = 'Mengaktifkan trial...';

      try {
        const { data, error } =
          await db.functions.invoke('start-trial');

        if (error) {
          let errorMessage = error.message;

          try {
            const details = await error.context.json();
            errorMessage = details.error || errorMessage;
          } catch (_) {}

          throw new Error(errorMessage);
        }

        if (!data?.success) {
          throw new Error(
            data?.error || 'Trial gagal diaktifkan.'
          );
        }

        showNotice(
          notice,
          'Trial berhasil diaktifkan! Masa aktif 20 menit dimulai sekarang.',
          true
        );

        button.textContent = 'Trial berhasil diaktifkan';

        setTimeout(() => {
          location.reload();
        }, 1500);

      } catch (error) {
        showNotice(notice, error.message);

        button.disabled = false;
        button.textContent = 'Mulai trial';
      }
    });
  }

  // HALAMAN CHECKOUT
  if (page === 'checkout') {
    const { data: sessionData, error: sessionError } =
      await db.auth.getSession();

    if (sessionError) throw sessionError;

    const user = sessionData.session?.user;
    const form = $('#checkoutForm');
    const notice = $('#checkoutNotice');

    if (!user) {
      showNotice(
        notice,
        'Silakan login terlebih dahulu melalui halaman Bantuan & Profil.'
      );

      const link = document.createElement('a');
      link.href = 'help.html';
      link.className = 'btn secondary';
      link.textContent = 'Login / Daftar';

      form?.appendChild(link);

      const submitButton =
        form?.querySelector('button[type="submit"]');

      if (submitButton) submitButton.disabled = true;

    } else {
      const emailInput =
        form?.querySelector('input[type="email"]');

      if (emailInput) {
        emailInput.value = user.email || '';
        emailInput.readOnly = true;
      }

      // PAKET MENGGUNAKAN UUID SUPABASE
      const selectedPlanId = localStorage.getItem('np_plan');

      const { data: plan, error: planError } = await db
        .from('plans')
        .select('id,name,price,duration_minutes')
        .eq('id', selectedPlanId)
        .maybeSingle();

      if (planError) {
        showNotice(
          notice,
          'Gagal membaca paket: ' + planError.message
        );

      } else if (plan) {
        $('#orderName').textContent = plan.name;
        $('#orderDuration').textContent =
          durationText(plan.duration_minutes);
        $('#orderPrice').textContent = money(plan.price);

      } else {
        showNotice(
          notice,
          'Paket tidak ditemukan. Silakan kembali ke halaman Layanan dan pilih paket lagi.'
        );
      }

      form?.addEventListener('submit', e => {
        e.preventDefault();

        showNotice(
          notice,
          'Akun berhasil dikenali. Pembayaran belum dapat diproses karena payment gateway dan sistem pesanan server belum dipasang.'
        );
      });
    }
  }

  // HALAMAN ADMIN: DATA MASIH DEMO
  if (page === 'admin') {
    const rows = [
      ['NS001', 'demo@example.com', '203.0.113.10', 'Ditinjau'],
      ['NS002', 'sample@example.com', '198.51.100.7', 'Normal'],
      ['NS003', 'test@example.com', '203.0.113.10', 'Perlu pemeriksaan']
    ];

    $('#riskRows').innerHTML = rows.map(r => `
      <tr>
        <td>${r[0]}</td>
        <td>${r[1]}</td>
        <td>${r[2]}</td>
        <td>
          <span class="status ${r[3] === 'Normal' ? '' : 'warn'}">
            ${r[3]}
          </span>
        </td>
      </tr>
    `).join('');
  }

  console.log('NUSA PROXY: Supabase berhasil terhubung.');
}

startApp().catch(error => {
  console.error('NUSA PROXY ERROR:', error);

  const notice = document.createElement('div');
  notice.className = 'notice';
  notice.textContent =
    'Koneksi Supabase gagal: ' + error.message;

  $('main')?.prepend(notice);
});
html">Kelola akun</a>
          <button id="dashLogout" class="secondary">Logout</button>
          <div id="subscriptionStatus" class="notice">
            Memuat data langganan...
          </div>
        </div>
      `;

      $('main')?.prepend(account);

      $('#dashLogout').addEventListener('click', async () => {
        await db.auth.signOut();
        location.href = 'index.html';
      });

      try {
        const { data, error } = await db
          .from('subscriptions')
          .select('status,started_at,expires_at,plans(name,price,duration_minutes)')
          .eq('user_id', user.id)
          .order('started_at', { ascending: false })
          .limit(1);

        if (error) throw error;

        const subscription = data?.[0];
        const target = $('#subscriptionStatus');

        if (subscription) {
          $('#dashPlan').textContent =
            subscription.plans?.name || 'Langganan';

          $('#dashPrice').textContent =
            money(subscription.plans?.price || 0);

          $('#dashDuration').textContent =
            durationText(subscription.plans?.duration_minutes || 0);

          target.textContent =
            'Status langganan: ' + subscription.status;
        } else {
          target.textContent =
            'Belum ada langganan. Silakan pilih paket terlebih dahulu.';
        }

      } catch (error) {
        $('#subscriptionStatus').textContent =
          'Gagal membaca langganan: ' + error.message;
      }
    }

    $('#trialBtn')?.addEventListener('click', () => {
      $('#trialNotice').textContent =
        'Aktivasi trial belum tersedia karena Edge Function untuk verifikasi trial belum dibuat.';
    });
  }

  // HALAMAN CHECKOUT
  if (page === 'checkout') {
    const { data: sessionData, error: sessionError } =
      await db.auth.getSession();

    if (sessionError) throw sessionError;

    const user = sessionData.session?.user;
    const form = $('#checkoutForm');
    const notice = $('#checkoutNotice');

    if (!user) {
      showNotice(
        notice,
        'Silakan login terlebih dahulu melalui halaman Bantuan & Profil.'
      );

      const link = document.createElement('a');
      link.href = 'help.html';
      link.className = 'btn secondary';
      link.textContent = 'Login / Daftar';

      form?.appendChild(link);

      const submitButton = form?.querySelector('button[type="submit"]');
      if (submitButton) submitButton.disabled = true;

    } else {
      const emailInput = form?.querySelector('input[type="email"]');

      if (emailInput) {
        emailInput.value = user.email || '';
        emailInput.readOnly = true;
      }

      // PAKET DICARI MENGGUNAKAN UUID SUPABASE
      const selectedPlanId = localStorage.getItem('np_plan');

      const { data: plan, error: planError } = await db
        .from('plans')
        .select('id,name,price,duration_minutes')
        .eq('id', selectedPlanId)
        .maybeSingle();

      if (planError) {
        showNotice(notice, 'Gagal membaca paket: ' + planError.message);
      } else if (plan) {
        $('#orderName').textContent = plan.name;
        $('#orderDuration').textContent =
          durationText(plan.duration_minutes);
        $('#orderPrice').textContent = money(plan.price);
      } else {
        showNotice(
          notice,
          'Paket tidak ditemukan. Silakan kembali ke halaman Layanan dan pilih paket lagi.'
        );
      }

      form?.addEventListener('submit', e => {
        e.preventDefault();

        showNotice(
          notice,
          'Akun berhasil dikenali. Pembayaran belum dapat diproses karena payment gateway dan sistem pesanan server belum dipasang.'
        );
      });
    }
  }

  // HALAMAN ADMIN: DATA MASIH DEMO
  if (page === 'admin') {
    const rows = [
      ['NS001', 'demo@example.com', '203.0.113.10', 'Ditinjau'],
      ['NS002', 'sample@example.com', '198.51.100.7', 'Normal'],
      ['NS003', 'test@example.com', '203.0.113.10', 'Perlu pemeriksaan']
    ];

    $('#riskRows').innerHTML = rows.map(r => `
      <tr>
        <td>${r[0]}</td>
        <td>${r[1]}</td>
        <td>${r[2]}</td>
        <td>
          <span class="status ${r[3] === 'Normal' ? '' : 'warn'}">
            ${r[3]}
          </span>
        </td>
      </tr>
    `).join('');
  }

  console.log('NUSA PROXY: Supabase berhasil terhubung.');
}

startApp().catch(error => {
  console.error('NUSA PROXY ERROR:', error);

  const notice = document.createElement('div');
  notice.className = 'notice';
  notice.textContent = 'Koneksi Supabase gagal: ' + error.message;

  $('main')?.prepend(notice);
});
