(function(){
  const TOTAL_STEPS = 4;
  const STORAGE_KEY = "intakeFormAutosave_v1";
  let currentStep = 1;

  const form = document.getElementById('intakeForm');
  const panels = [...document.querySelectorAll('.step-panel')];
  const railItems = [...document.querySelectorAll('.step-item')];
  const railFill = document.getElementById('railFill');
  const progressFill = document.getElementById('progressFill');
  const stepCounter = document.getElementById('stepCounter');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const actionBar = document.getElementById('actionBar');
  const successView = document.getElementById('successView');
  const autosaveState = document.getElementById('autosaveState');
  const chipGroup = document.getElementById('projectTypeChips');
  const projectTypeHidden = form.querySelector('input[name="projectType"]');
  const consentCheck = document.getElementById('consentCheck');
  const consentError = document.getElementById('consentError');

  // ---------- Safe storage wrapper (falls back to memory if unavailable) ----------
  const memoryStore = {};
  const storage = {
    get(key){
      try{ return window.localStorage.getItem(key); }
      catch(e){ return memoryStore[key] ?? null; }
    },
    set(key, val){
      try{ window.localStorage.setItem(key, val); }
      catch(e){ memoryStore[key] = val; }
    },
    remove(key){
      try{ window.localStorage.removeItem(key); }
      catch(e){ delete memoryStore[key]; }
    }
  };

  // ---------- Chip selection ----------
  chipGroup.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if(!chip) return;
    [...chipGroup.children].forEach(c => c.classList.remove('selected'));
    chip.classList.add('selected');
    projectTypeHidden.value = chip.dataset.value;
    clearError('projectType');
    scheduleAutosave();
  });

  // ---------- Validation ----------
  const validators = {
    fullName: v => v.trim().length >= 2,
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    projectType: v => !!v,
    description: v => v.trim().length >= 10,
    budget: v => !!v,
    startDate: v => !!v,
  };

  const requiredByStep = {
    1: ['fullName', 'email'],
    2: ['projectType', 'description'],
    3: ['budget', 'startDate'],
    4: []
  };

  function fieldEl(name){
    return form.querySelector(`[data-field="${name}"]`);
  }
  function inputEl(name){
    return form.querySelector(`[name="${name}"]`);
  }
  function clearError(name){
    const f = fieldEl(name);
    if(!f) return;
    f.classList.remove('invalid');
    const inp = inputEl(name);
    if(inp) inp.classList.remove('err');
  }
  function showError(name){
    const f = fieldEl(name);
    if(!f) return;
    f.classList.add('invalid');
    const inp = inputEl(name);
    if(inp) inp.classList.add('err');
  }

  function validateStep(step){
    const fields = requiredByStep[step];
    let valid = true;
    fields.forEach(name => {
      const inp = inputEl(name);
      const val = inp ? inp.value : '';
      const ok = validators[name] ? validators[name](val) : true;
      if(ok){ clearError(name); } else { showError(name); valid = false; }
    });
    if(step === 4){
      if(!consentCheck.checked){
        consentError.style.display = 'flex';
        valid = false;
      } else {
        consentError.style.display = 'none';
      }
    }
    return valid;
  }

  // live-clear errors as user types
  form.addEventListener('input', (e) => {
    const name = e.target.name;
    if(name && validators[name]){
      const ok = validators[name](e.target.value);
      if(ok) clearError(name);
    }
    scheduleAutosave();
  });
  consentCheck.addEventListener('change', () => {
    if(consentCheck.checked) consentError.style.display = 'none';
    scheduleAutosave();
  });

  // ---------- Rendering ----------
  function renderStep(direction){
    panels.forEach(p => {
      p.classList.remove('active', 'reverse');
      if(Number(p.dataset.step) === currentStep){
        p.classList.add('active');
        if(direction === 'back') p.classList.add('reverse');
      }
    });

    railItems.forEach(item => {
      const s = Number(item.dataset.step);
      item.classList.remove('active', 'done');
      if(s < currentStep) item.classList.add('done');
      else if(s === currentStep) item.classList.add('active');
    });

    const pct = ((currentStep - 1) / (TOTAL_STEPS - 1)) * 100;
    railFill.style.height = pct + '%';
    progressFill.style.width = (currentStep / TOTAL_STEPS * 100) + '%';
    stepCounter.textContent = `STEP ${String(currentStep).padStart(2,'0')} / ${String(TOTAL_STEPS).padStart(2,'0')}`;

    prevBtn.disabled = currentStep === 1;
    nextBtn.textContent = currentStep === TOTAL_STEPS ? 'Submit brief' : 'Continue';

    if(currentStep === TOTAL_STEPS) populateSummary();
  }

  function populateSummary(){
    const data = new FormData(form);
    document.querySelectorAll('[data-sum]').forEach(el => {
      const key = el.dataset.sum;
      el.textContent = data.get(key) || '';
    });
  }

  // ---------- Navigation ----------
  nextBtn.addEventListener('click', () => {
    if(!validateStep(currentStep)){
      const firstInvalid = form.querySelector('.step-panel.active .field.invalid, .step-panel.active .error-msg[style*="flex"]');
      if(firstInvalid) firstInvalid.scrollIntoView({behavior:'smooth', block:'center'});
      return;
    }
    if(currentStep < TOTAL_STEPS){
      currentStep++;
      renderStep('forward');
      saveNow();
    } else {
      submitForm();
    }
  });

  prevBtn.addEventListener('click', () => {
    if(currentStep > 1){
      currentStep--;
      renderStep('back');
    }
  });

  function submitForm(){
    // Simulated submission — replace with a real fetch() to your backend.
    actionBar.style.display = 'none';
    form.style.display = 'none';
    document.querySelector('.progress-bar-track').style.display = 'none';
    successView.classList.add('active');
    storage.remove(STORAGE_KEY);
    autosaveState.textContent = '● Submitted';
  }

  // ---------- Autosave ----------
  let saveTimer = null;
  function scheduleAutosave(){
    autosaveState.textContent = '● Saving…';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 500);
  }
  function saveNow(){
    const data = Object.fromEntries(new FormData(form).entries());
    data.__step = currentStep;
    data.__consent = consentCheck.checked;
    storage.set(STORAGE_KEY, JSON.stringify(data));
    autosaveState.textContent = '● Saved';
  }
  function restoreAutosave(){
    const raw = storage.get(STORAGE_KEY);
    if(!raw) return;
    try{
      const data = JSON.parse(raw);
      Object.entries(data).forEach(([key, val]) => {
        if(key.startsWith('__')) return;
        const el = inputEl(key);
        if(el) el.value = val;
      });
      if(data.projectType){
        const chip = chipGroup.querySelector(`[data-value="${data.projectType}"]`);
        if(chip) chip.classList.add('selected');
      }
      if(data.__consent) consentCheck.checked = true;
      if(data.__step) currentStep = Math.min(Math.max(Number(data.__step), 1), TOTAL_STEPS);
      autosaveState.textContent = '● Restored';
    }catch(e){ /* ignore corrupt autosave */ }
  }

  // ---------- Init ----------
  restoreAutosave();
  renderStep('forward');
})();
