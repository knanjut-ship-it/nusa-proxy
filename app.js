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
      <a href="help.html">Login</a>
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
      <a href="help.html">Login</a>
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

function withTimeout(promise, ms, label) {
  let timer;
  return Promise.race([
    Promise.resolve(promise),
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(label)), ms);
    })
  ]).finally(() => clearTimeout(timer));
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

async function loadSupabase() {
  // Hindari dynamic import yang bisa menggantung selamanya di sebagian browser Android.
  // Pakai UMD CDN dengan batas waktu, lalu fallback ke CDN kedua.
  if (window.supabase?.createClient) return window.supabase;

  const sources = [
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',
    'https://unpkg.com/@supabase/supabase-js@2'
  ];

  for (const source of sources) {
    try {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        let settled = false;
        const finish = (error) => {
          if (settled) return;
          settled = true;
          clearTimeout(timeout);
          if (error) {
            script.remove();
            reject(error);
          } else {
            resolve();
          }
        };
        const timeout = setTimeout(() => finish(new Error('Waktu pemuatan Supabase habis')), 8000);
        script.src = source;
        script.async = true;
        script.onload = () => finish();
        script.onerror = () => finish(new Error('CDN tidak dapat diakses'));
        document.head.appendChild(script);
      });

      if (window.supabase?.createClient) return window.supabase;
    } catch (error) {
      console.warn('Gagal memuat Supabase dari', source, error);
    }
  }

  throw new Error('Library Supabase tidak berhasil dimuat. Periksa koneksi internet atau coba jaringan lain.');
}

const nusaClientPromise = (async () => {
  const library = await loadSupabase();
  const client = library.createClient(SUPABASE_URL, SUPABASE_KEY);
  window.nusaSupabase = client;
  return client;
})();
window.nusaClientPromise = nusaClientPromise;

async function startApp() {
  const db = await nusaClientPromise;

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

  // HALAMAN LOGIN
  if (page === 'help') {
    const message = $('#authMessage');
    const status = $('#accountStatus');
    const { data: sessionData, error: sessionError } = await withTimeout(
      db.auth.getSession(), 12000, 'Pemeriksaan sesi terlalu lama. Coba muat ulang halaman.'
    );
    if (sessionError) throw sessionError;

    if (sessionData.session?.user) {
      status.textContent = 'Login berhasil. Mengalihkan ke NUSA PROXY...';
      status.className = 'notice success';
      location.replace('index.html');
      return;
    } else {
      status.textContent = 'Siap. Masukkan email dan password untuk login.';
    }

    // Login ditangani satu kali oleh handler sinkron di bagian bawah file.
    $('#logoutBtn')?.addEventListener('click', async () => {
      const { error } = await db.auth.signOut();
      if (error) message.textContent = error.message;
      else location.reload();
    });
  }

  // HALAMAN PENDAFTARAN
  if (page === 'register') {
    const message = $('#authMessage');
    const status = $('#accountStatus');
    status.textContent = 'Form pendaftaran siap. Gunakan email aktif.';
    $('#registerForm')?.addEventListener('submit', async event => {
      event.preventDefault();
      const button = event.currentTarget.querySelector('button[type="submit"]');
      button.disabled = true;
      message.textContent = 'Sedang membuat akun...';
      try {
        const { data, error } = await db.auth.signUp({
          email: $('#regEmail').value.trim(),
          password: $('#regPassword').value,
          options: { data: { full_name: $('#regName').value.trim() } }
        });
        if (error) throw error;
        if (data.session) {
          message.textContent = 'Pendaftaran berhasil. Mengarahkan ke dashboard...';
          location.href = 'dashboard.html';
        } else {
          message.textContent = 'Pendaftaran berhasil. Periksa email untuk konfirmasi, lalu login.';
        }
      } catch (error) {
        message.textContent = 'Pendaftaran gagal: ' + error.message;
      } finally {
        button.disabled = false;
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

// Pasang handler login secara sinkron sebelum pemeriksaan sesi berjalan.
if (document.body.dataset.page === 'help') {
  const loginForm = document.querySelector('#loginForm');
  loginForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const button = loginForm.querySelector('button[type="submit"]');
    const message = document.querySelector('#authMessage');
    const status = document.querySelector('#accountStatus');
    button.disabled = true;
    if (message) message.textContent = 'Memeriksa koneksi akun...';
    if (status) status.textContent = 'Menghubungkan ke layanan akun NUSA PROXY...';
    try {
      const db = await withTimeout(
        window.nusaClientPromise, 15000,
        'Koneksi layanan akun terlalu lama. Periksa internet lalu coba lagi.'
      );
      const { error } = await withTimeout(
        db.auth.signInWithPassword({
          email: document.querySelector('#loginEmail').value.trim(),
          password: document.querySelector('#loginPassword').value
        }),
        20000,
        'Server login tidak merespons. Coba lagi beberapa saat.'
      );
      if (error) throw error;
      if (status) {
        status.textContent = 'Login berhasil. Mengalihkan ke halaman utama...';
        status.className = 'notice success';
      }
      location.href = 'index.html';
    } catch (error) {
      if (message) message.textContent = 'Login gagal: ' + (error?.message || 'Terjadi kesalahan.');
      if (status) status.textContent = 'Login belum berhasil. Periksa pesan di bawah.';
    } finally {
      button.disabled = false;
    }
  });
}

startApp().catch(error => {
  console.error('NUSA PROXY ERROR:', error);

  const message = $('#authMessage');
  const status = $('#accountStatus');
  const detail = 'Koneksi akun gagal: ' + error.message +
    '. Muat ulang halaman atau coba jaringan lain.';
  if (message) message.textContent = detail;
  if (status) {
    status.textContent = detail;
    status.className = 'notice';
  }

  const notice = document.createElement('div');
  notice.className = 'notice';
  notice.textContent = detail;
  $('main')?.prepend(notice);
});
