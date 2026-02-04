(() => {
  const cfg = window.__SMCT_CONFIG__ || {};

  const form = document.getElementById('leadForm');
  const vinInput = document.getElementById('vin');
  const vinCount = document.getElementById('vinCount');
  const vinError = document.getElementById('vinError');
  const bigVinBtn = document.getElementById('bigVinBtn');
  const restOfForm = document.getElementById('restOfForm');

  const nameInput = document.getElementById('name');
  const phoneInput = document.getElementById('phone');
  const locationInput = document.getElementById('location');

  const titleError = document.getElementById('titleError');
  const foundationError = document.getElementById('foundationError');
  const nameError = document.getElementById('nameError');
  const phoneError = document.getElementById('phoneError');
  const locationError = document.getElementById('locationError');

  const shotApp = document.getElementById('shotApp');
  const shotScreen = document.getElementById('shotScreen');
  const shotAppMeta = document.getElementById('shotAppMeta');
  const shotScreenMeta = document.getElementById('shotScreenMeta');
  const shotAppError = document.getElementById('shotAppError');
  const shotScreenError = document.getElementById('shotScreenError');

  const submitBtn = document.getElementById('submitBtn');
  const statusEl = document.getElementById('status');

  const video = document.getElementById('credVideo');
  if (video && cfg.youtubeEmbedUrl) video.src = cfg.youtubeEmbedUrl;

  // --- Helpers ---
  const setText = (el, text) => { if (el) el.textContent = text || ''; };

  const normalizeVin = (vinRaw) => {
    return (vinRaw || '')
      .toUpperCase()
      .replace(/\s+/g, '')
      .replace(/[^A-Z0-9]/g, '');
  };

  const isValidVin = (vin) => {
    // VIN: 17 chars, excludes I, O, Q
    return /^[A-HJ-NPR-Z0-9]{17}$/.test(vin);
  };

  const normalizePhoneDigits = (raw) => {
    return (raw || '').replace(/\D/g, '');
  };

  const formatUsPhone = (digits) => {
    const d = (digits || '').slice(0, 10);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `(${d.slice(0,3)}) ${d.slice(3)}`;
    return `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`;
  };

  const getRadioVal = (name) => {
    const el = document.querySelector(`input[name="${name}"]:checked`);
    return el ? el.value : '';
  };

  const requireCloudinaryConfig = () => {
    const cloud = cfg.cloudinaryCloudName;
    const preset = cfg.cloudinaryUploadPreset;
    const ok = !!cloud && !!preset && !String(cloud).includes('YOUR_') && !String(preset).includes('YOUR_');
    if (!ok) {
      setText(statusEl, '⚠️ Site not configured: set Cloudinary cloud name + upload preset in index.html.');
    }
    return ok;
  };

  const uploadToCloudinaryUnsigned = async (file, label) => {
    const cloud = cfg.cloudinaryCloudName;
    const preset = cfg.cloudinaryUploadPreset;

    const url = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/upload`;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', preset);
    fd.append('folder', 'sellmycybertruck/leads');

    setText(statusEl, `Uploading ${label}…`);

    const res = await fetch(url, {
      method: 'POST',
      body: fd,
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      throw new Error(`Cloudinary upload failed (${label}). ${txt}`);
    }

    const data = await res.json();
    if (!data || !data.secure_url) {
      throw new Error(`Cloudinary upload returned no URL (${label}).`);
    }

    return {
      url: data.secure_url,
      publicId: data.public_id,
      bytes: data.bytes,
      format: data.format,
      width: data.width,
      height: data.height,
    };
  };

  const clearErrors = () => {
    [vinError, titleError, foundationError, nameError, phoneError, locationError, shotAppError, shotScreenError]
      .forEach((el) => setText(el, ''));
  };

  const showRest = () => {
    restOfForm.classList.remove('hidden');
    restOfForm.setAttribute('aria-hidden', 'false');
    // Smooth scroll a bit so the next section is visible
    restOfForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // --- UI wiring ---
  const onVinInput = () => {
    const v = normalizeVin(vinInput.value);
    if (vinInput.value !== v) vinInput.value = v;
    vinCount.textContent = String(v.length);

    if (v.length === 17 && !isValidVin(v)) {
      setText(vinError, 'That doesn’t look like a valid VIN (17 chars, no I/O/Q).');
    } else {
      setText(vinError, '');
    }
  };

  vinInput.addEventListener('input', onVinInput);

  bigVinBtn.addEventListener('click', () => {
    clearErrors();

    const vin = normalizeVin(vinInput.value);
    vinInput.value = vin;

    if (!isValidVin(vin)) {
      setText(vinError, 'Please enter a valid 17‑digit VIN.');
      vinInput.focus();
      return;
    }

    showRest();
    // focus next required field
    setTimeout(() => nameInput.focus(), 250);
  });

  phoneInput.addEventListener('input', () => {
    const digits = normalizePhoneDigits(phoneInput.value);
    // auto-format US style, but keep it forgiving
    phoneInput.value = formatUsPhone(digits);
  });

  const onFileMeta = (input, metaEl) => {
    const f = input.files && input.files[0];
    if (!f) {
      metaEl.textContent = 'No file chosen';
      return;
    }
    const mb = (f.size / (1024 * 1024)).toFixed(1);
    metaEl.textContent = `${f.name} (${mb} MB)`;
  };

  shotApp.addEventListener('change', () => onFileMeta(shotApp, shotAppMeta));
  shotScreen.addEventListener('change', () => onFileMeta(shotScreen, shotScreenMeta));

  // --- Submit ---
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();
    setText(statusEl, '');

    const vin = normalizeVin(vinInput.value);
    const titleStatus = getRadioVal('titleStatus');
    const foundation = getRadioVal('foundation');
    const name = (nameInput.value || '').trim();
    const phoneDigits = normalizePhoneDigits(phoneInput.value);
    const location = (locationInput.value || '').trim();

    const fileApp = shotApp.files && shotApp.files[0];
    const fileScreen = shotScreen.files && shotScreen.files[0];

    let ok = true;

    if (!isValidVin(vin)) { setText(vinError, 'Please enter a valid 17‑digit VIN.'); ok = false; }
    if (!titleStatus) { setText(titleError, 'Select one.'); ok = false; }
    if (!foundation) { setText(foundationError, 'Select one.'); ok = false; }
    if (!name) { setText(nameError, 'Enter your name.'); ok = false; }
    if (phoneDigits.length < 10) { setText(phoneError, 'Enter a valid mobile number.'); ok = false; }
    if (!location || location.length < 3) { setText(locationError, 'Enter ZIP or City, State.'); ok = false; }

    if (!fileApp) { setText(shotAppError, 'Upload the Tesla app screenshot.'); ok = false; }
    if (!fileScreen) { setText(shotScreenError, 'Upload the touchscreen screenshot.'); ok = false; }

    // simple size guard
    const maxMb = 12;
    if (fileApp && fileApp.size > maxMb * 1024 * 1024) { setText(shotAppError, `File too large (max ${maxMb}MB).`); ok = false; }
    if (fileScreen && fileScreen.size > maxMb * 1024 * 1024) { setText(shotScreenError, `File too large (max ${maxMb}MB).`); ok = false; }

    if (!ok) {
      setText(statusEl, 'Please fix the fields above.');
      return;
    }

    if (!requireCloudinaryConfig()) return;

    // lock UI
    submitBtn.disabled = true;
    bigVinBtn.disabled = true;

    try {
      setText(statusEl, 'Uploading screenshots…');

      const [appUpload, screenUpload] = await Promise.all([
        uploadToCloudinaryUnsigned(fileApp, 'Tesla app screenshot'),
        uploadToCloudinaryUnsigned(fileScreen, 'touchscreen screenshot'),
      ]);

      setText(statusEl, 'Sending your info…');

      const payload = {
        vin,
        titleStatus,
        foundation,
        name,
        phone: phoneDigits,
        location,
        screenshots: {
          teslaApp: appUpload,
          touchscreen: screenUpload,
        },
        meta: {
          createdAt: new Date().toISOString(),
          userAgent: navigator.userAgent,
          referrer: document.referrer || null,
        },
      };

      const res = await fetch(cfg.leadEndpoint || '/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        throw new Error(`Submit failed. ${txt}`);
      }

      setText(statusEl, '✅ Submitted. I’ll text you ASAP.');
      submitBtn.textContent = 'Submitted ✅';
      submitBtn.disabled = true;

      // Optional: reset form after a moment
      setTimeout(() => {
        // keep the VIN visible, but clear uploads so user can’t re-submit accidentally
        shotApp.value = '';
        shotScreen.value = '';
        shotAppMeta.textContent = 'No file chosen';
        shotScreenMeta.textContent = 'No file chosen';
      }, 600);

    } catch (err) {
      console.error(err);
      setText(statusEl, `❌ ${err && err.message ? err.message : 'Something went wrong.'}`);
      submitBtn.disabled = false;
      bigVinBtn.disabled = false;
    }
  });

  // Initial focus for speed
  setTimeout(() => vinInput.focus(), 150);
})();
