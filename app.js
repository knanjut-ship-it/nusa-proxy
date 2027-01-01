'use strict';

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const page = document.body.dataset.page;

const SUPABASE_URL = 'https://jfeuqafkplaupfblvybn.supabase.co';
const SUPABASE_KEY = 'sb_publishable_IAGb-4w89Tldj8jopn0OFQ_e0YYdZpj';

const nav = page === 'home' ? `
<header class="topbar">
  <div class="wrap nav">
    <a class="brand" href="index.html">NUSA <b>PROXY</b></a>
    <button class="menu" id="menuBtn" type="button">☰</button>
    <nav class="links" id="navLinks">
      <a href="#mode">Mode</a>
      <a href="#pencocokan IP">Cara pakai</a>
      <a href="#harga">Harga</a>
      <a href="#top">App</a>
      <a href="#tanya">Tanya jawab</a>
      <a href="help.html">Masuk</a>
    </nav>
  </div>
</header>` : `
<header class="topbar">
  <div class="wrap nav">
    <a class="brand" href="index.html">NUSA <b>PROXY</b></a>
    <button class="menu" id="menuBtn" type="button">☰</button>
    <nav class="links" id="navLinks">
      <a href="index.html">Beranda</a>
      <a href="services.html">Paket akun</a>
      <a href="checkout.html">Pembayaran</a>
      <a href="dashboard.html">Ruang kendali</a>
      <a href="help.html">Masuk / Daftar</a>
    </nav>
  </div>
</header>`;

const footer = `
<footer class="footer">
  <div class="wrap">
    <b>NUSA PROXY</b> · All Protocols, One Service
    <br>
    <span>Website terhubung ke Supabase. Layanan proxy masih dalam tahap pembangunan.</span>
  </div>
</footer>`;

document.body.insertAdjacentHTML('afterbegin', nav);
document.body.insertAdjacentHTML('beforeend', footer);

const currentLink = [...$('#navLinks a')].find(link => link.getAttribute('href') === (page === 'home' ? 'index.html' : page + '.html'));
currentLink?.classList.add('active');

$('#menuBtn')?.addEventListener('click', () => {
  $('#navLinks')?.classList.toggle('open');
});

function money(value) {
  const n = Number(value || 0);
  return n === 0 ? 'GRATIS' : 'Rp' + n.toLocaleString('id-ID');
}

function durationText(minutes) {
  const values = {
    20: '20 menit',
    1440: '1 hari',
    10080: '1 minggu',
    43200: '1 bulan'
  };
  return values[Number(minutes)] || `${minutes} menit`;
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

function loadSupabase() {
  return new Promise((resolve, reject) => {
    if (window.supabase?.createClient) {
      resolve(window.supabase);
      return;
    }

    const sources = [
      'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js',
      'https://unpkg.com/@supabase/supabase-js@2/dist/umd/supabase.min.js'
    ];
    let index = 0;

    const loadNext = () => {
      if (window.supabase?.createClient) {
        resolve(window.supabase);
        return;
      }
      if (index >= sources.length) {
        reject(new Error('Library Supabase gagal dimuat dari kedua CDN. Periksa koneksi internet atau pemblokir konten.'));
        return;
      }

      const script = document.createElement('script');
      script.src = sources[index++];
      script.async = true;
      script.onload = () => {
        if (window.supabase?.createClient) resolve(window.supabase);
        else loadNext();
      };
      script.onerror = loadNext;
      document.head.appendChild(script);
    };

    loadNext();
  });
}

async function startApp() {
  const library = await loadSupabase();

  const db = library.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  window.nusaSupabase = db;

  async function getPlans() {
    const { data, error } = await db
      .from('plans')
      .select('id,name,price,duration_minutes')
      .order('price');

    if (error) throw error;
    return data || [];
  }

  // HALAMAN LAYANAN
  if (page === 'services') {
    const box = $('#planGrid');

    if (box) {
      try {
        const plans = (await getPlans()).filter(plan =>
          [20, 1440, 10080, 43200].includes(Number(plan.duration_minutes))
        );

        if (!plans.length) {
          box.textContent = 'Paket belum tersedia. Perbarui data paket di Supabase.';
        } else {
          const packageInfo = {
            20: { title: '20 MENIT ( MASA PERCOBAAN)', price: 'Rp. FREE', badge: 'MASA PERCOBAAN' },
            1440: { title: '1 HARI', price: 'Rp25.000', badge: '' },
            10080: { title: '7 HARI', price: 'Rp100.000', badge: 'POPULER' },
            43200: { title: '30 HARI', price: 'Rp250.000', badge: '' }
          };

          box.innerHTML = plans.map(plan => {
            const info = packageInfo[Number(plan.duration_minutes)];

            return `
              <article class="card price-card">
                ${info.badge ? `<span class="pill">${info.badge}</span>` : ''}
                <h3>${info.title}</h3>
                <div class="price">${info.price}</div>
                <p class="muted">Semua mode pencocokan IP</p>
                <button type="button" class="choosePlan"
                  data-plan="${escapeHTML(plan.id)}">Pilih paket</button>
              </article>
            `;
          }).join('');

          $$('.choosePlan').forEach(button => {
            button.addEventListener('click', () => {
              localStorage.setItem('np_plan', button.dataset.plan);
              location.href = 'checkout.html';
            });
          });
        }
      } catch (error) {
        box.textContent = 'Gagal membaca paket: ' + error.message;
      }
    }
  }

  // HALAMAN BANTUAN DAN PROFIL
  if (page === 'help') {
    const section = document.createElement('section');
    section.className = 'section';

    section.innerHTML = `
      <div class="card">
        <h2>Akun NUSA PROXY</h2>
        <p class="muted">Daftar akun baru atau masuk menggunakan akun kamu.</p>

        <div id="accountStatus" class="notice">
          Memeriksa akun...
        </div>

        <div id="authForms">
          <form id="registerForm" class="form">
            <h3>Daftar akun baru</h3>
            <div class="field">
              <label>Nama lengkap</label>
              <input id="regName" required maxlength="100">
            </div>
            <div class="field">
              <label>Email</label>
              <input id="regEmail" type="email" required>
            </div>
            <div class="field">
              <label>Password minimal 8 karakter</label>
              <input id="regPassword" type="password"
                minlength="8" required>
            </div>
            <button type="submit">Daftar sekarang</button>
          </form>

          <hr style="border-color:var(--line);margin:24px 0">

          <form id="loginForm" class="form">
            <h3>Login pelanggan</h3>
            <div class="field">
              <label>Email</label>
              <input id="loginEmail" type="email" required>
            </div>
            <div class="field">
              <label>Password</label>
              <input id="loginPassword" type="password" required>
            </div>
            <button type="submit">Login</button>
          </form>

          <p id="authMessage" class="small muted"></p>
        </div>

        <button id="logoutBtn" class="secondary" hidden>Logout</button>
      </div>
    `;

    $('main')?.appendChild(section);

    const message = $('#authMessage');

    async function updateAccount(user) {
      const status = $('#accountStatus');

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

    $('#registerForm').addEventListener('submit', async event => {
      event.preventDefault();

      const button = event.currentTarget.querySelector('button');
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
          : 'Pendaftaran berhasil. Periksa email untuk konfirmasi.';
      } catch (error) {
        message.textContent = 'Pendaftaran gagal: ' + error.message;
      } finally {
        button.disabled = false;
      }
    });

    $('#loginForm').addEventListener('submit', async event => {
      event.preventDefault();

      const button = event.currentTarget.querySelector('button');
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

    $('#logoutBtn').addEventListener('click', async () => {
      const { error } = await db.auth.signOut();

      if (error) {
        message.textContent = error.message;
      } else {
        location.reload();
      }
    });
  }

  // DASHBOARD DAN HITUNG MUNDUR
  if (page === 'dashboard') {
    const trialButton = $('#trialBtn');
    const trialNotice = $('#trialNotice');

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
          <button id="dashLogout" class="secondary" type="button">
            Logout
          </button>
          <div id="subscriptionStatus" class="notice">
            Memuat data langganan...
          </div>
          <div id="trialCountdown" class="notice" aria-live="polite">
            Memeriksa sisa waktu...
          </div>
        </div>
      `;

      $('main')?.prepend(account);

      $('#dashLogout').addEventListener('click', async () => {
        await db.auth.signOut();
        location.href = 'index.html';
      });

      let countdownTimer = null;
      let refreshTimer = null;

      async function loadSubscription() {
        const target = $('#subscriptionStatus');
        const countdown = $('#trialCountdown');

        try {
          const { data, error } = await db
            .from('subscriptions')
            .select('id,status,started_at,expires_at,plans(name,price,duration_minutes)')
            .eq('user_id', user.id)
            .order('started_at', { ascending: false })
            .limit(1);

          if (error) throw error;

          const subscription = data?.[0];

          if (!subscription) {
            target.textContent = 'Belum ada langganan aktif.';
            countdown.hidden = true;
            return;
          }

          $('#dashPlan').textContent =
            subscription.plans?.name || 'Langganan';

          $('#dashPrice').textContent =
            money(subscription.plans?.price || 0);

          $('#dashDuration').textContent =
            durationText(subscription.plans?.duration_minutes || 0);

          if (countdownTimer) clearInterval(countdownTimer);

          const expiry = subscription.expires_at
            ? new Date(subscription.expires_at).getTime()
            : null;

          function updateCountdown() {
            if (subscription.status !== 'active') {
              countdown.hidden = false;
              countdown.className = 'notice';
              countdown.textContent =
                'Masa aktif sudah berakhir. Status: ' + subscription.status;
              return;
            }

            if (!expiry || !Number.isFinite(expiry)) {
              countdown.textContent = 'Waktu berakhir belum tersedia.';
              return;
            }

            const remaining = expiry - Date.now();

            if (remaining <= 0) {
              countdown.hidden = false;
              countdown.className = 'notice';
              countdown.textContent =
                'Waktu habis. Menunggu pembaruan status dari server...';
              target.textContent = 'Masa aktif telah berakhir.';
              return;
            }

            const seconds = Math.floor(remaining / 1000);
            const hours = Math.floor(seconds / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            const secs = seconds % 60;

            const formatted = hours > 0
              ? `${hours} jam ${minutes} menit ${secs} detik`
              : `${minutes} menit ${secs} detik`;

            countdown.hidden = false;
            countdown.className = 'notice success';
            countdown.textContent = 'Sisa waktu aktif: ' + formatted;

            target.textContent = 'Status langganan: AKTIF';
          }

          updateCountdown();
          countdownTimer = setInterval(updateCountdown, 1000);

          if (subscription.status === 'active') {
            if (refreshTimer) clearInterval(refreshTimer);

            refreshTimer = setInterval(() => {
              loadSubscription();
            }, 60000);
          }
        } catch (error) {
          target.textContent =
            'Gagal membaca langganan: ' + error.message;

          countdown.textContent =
            'Tidak dapat memeriksa sisa waktu.';
        }
      }

      await loadSubscription();

      if (trialButton) {
        trialButton.addEventListener('click', async event => {
          event.preventDefault();

          if (trialButton.disabled) return;

          trialButton.disabled = true;
          trialButton.textContent = 'Mengaktifkan trial...';

          showNotice(
            trialNotice,
            'Sedang memproses permintaan trial...'
          );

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
              trialNotice,
              'Trial berhasil diaktifkan! Masa aktif 20 menit dimulai sekarang.',
              true
            );

            trialButton.textContent = 'Trial berhasil diaktifkan';

            await loadSubscription();
          } catch (error) {
            showNotice(
              trialNotice,
              'Gagal mengaktifkan trial: ' + error.message
            );

            trialButton.disabled = false;
            trialButton.textContent = 'Mulai trial';
          }
        });
      }
    }
  }

  // CHECKOUT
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
      const emailInput = form?.querySelector('input[type="email"]');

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
        if ($('#orderName')) $('#orderName').textContent = plan.name;
        if ($('#orderDuration')) {
          $('#orderDuration').textContent =
            durationText(plan.duration_minutes);
        }
        if ($('#orderPrice')) {
          $('#orderPrice').textContent = money(plan.price);
        }
      } else {
        showNotice(notice, 'Paket tidak ditemukan. Silakan pilih paket lagi.');
      }

      form?.addEventListener('submit', event => {
        event.preventDefault();

        showNotice(
          notice,
          'Pembayaran belum dapat diproses karena payment gateway belum dipasang.'
        );
      });
    }
  }

  // ADMIN: DATA DEMO
  if (page === 'admin') {
    const rows = [
      ['NS001', 'demo@example.com', '203.0.113.10', 'Ditinjau'],
      ['NS002', 'sample@example.com', '198.51.100.7', 'Normal'],
      ['NS003', 'test@example.com', '203.0.113.10', 'Perlu pemeriksaan']
    ];

    const riskRows = $('#riskRows');

    if (riskRows) {
      riskRows.innerHTML = rows.map(row => `
        <tr>
          <td>${row[0]}</td>
          <td>${row[1]}</td>
          <td>${row[2]}</td>
          <td>
            <span class="status ${row[3] === 'Normal' ? '' : 'warn'}">
              ${row[3]}
            </span>
          </td>
        </tr>
      `).join('');
    }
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
