(function () {
  const STORAGE_KEY = 'app_educativa_pro_state_v1';
  const data = window.APP_DATA;
  const defaultState = {
    completedNotebook: {},
    practiceAnswers: {},
    shortAnswers: {},
    errors: [],
    reviewQueue: [],
    bestAnswers: {},
    stats: {
      totalQuestions: 0,
      correctAnswers: 0,
      blockCompletion: {}
    }
  };

  let state = loadState();
  let currentSection = 'inicio';
  let currentBlockId = data.blocks[0]?.id || '';
  let currentExam = null;
  let currentFinalQuiz = [];

  const els = {
    navBtns: document.querySelectorAll('.nav-btn'),
    screens: document.querySelectorAll('.screen'),
    title: document.getElementById('screen-title'),
    structureList: document.getElementById('structure-list'),
    appTitle: document.getElementById('app-title'),
    appDescription: document.getElementById('app-description'),
    generalOutline: document.getElementById('general-outline'),
    blockSelector: document.getElementById('block-selector'),
    notebookBlockSelector: document.getElementById('notebook-block-selector'),
    practiceBlockSelector: document.getElementById('practice-block-selector'),
    examBlockSelector: document.getElementById('exam-block-selector'),
    blockDetail: document.getElementById('block-detail'),
    notebookPanel: document.getElementById('notebook-panel'),
    practicePanel: document.getElementById('practice-panel'),
    examPanel: document.getElementById('exam-panel'),
    errorsPanel: document.getElementById('errors-panel'),
    finalQuizPanel: document.getElementById('final-quiz-panel'),
    statsPanel: document.getElementById('stats-panel'),
    reviewPanel: document.getElementById('review-panel'),
    globalProgressBar: document.getElementById('global-progress-bar'),
    globalProgressText: document.getElementById('global-progress-text'),
    examType: document.getElementById('exam-type'),
    startExamBtn: document.getElementById('start-exam-btn'),
    startFinalQuizBtn: document.getElementById('start-final-quiz-btn'),
    menuToggle: document.getElementById('menu-toggle'),
    sidebar: document.getElementById('sidebar'),
    resetProgressBtn: document.getElementById('reset-progress-btn')
  };

  init();

  function init() {
    fillStaticContent();
    fillSelectors();
    bindNavigation();
    bindHeaderButtons();
    renderAll();
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      return mergeDeep(structuredClone(defaultState), JSON.parse(raw));
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function mergeDeep(target, source) {
    for (const key in source) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        if (!target[key]) target[key] = {};
        mergeDeep(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
    return target;
  }

  function fillStaticContent() {
    els.appTitle.textContent = data.meta.title;
    els.appDescription.textContent = data.meta.description;
    els.structureList.innerHTML = data.meta.structure.map(item => `<li>${escapeHtml(item)}</li>`).join('');
    els.generalOutline.innerHTML = `
      <div class="info-list">
        ${data.meta.outline.map(item => `<div class="info-item"><p>${escapeHtml(item)}</p></div>`).join('')}
      </div>
    `;
  }

  function fillSelectors() {
    const options = data.blocks.map(block => `<option value="${block.id}">${escapeHtml(block.title)}</option>`).join('');
    [els.blockSelector, els.notebookBlockSelector, els.practiceBlockSelector, els.examBlockSelector].forEach(select => {
      select.innerHTML = options;
      select.value = currentBlockId;
      select.addEventListener('change', (e) => {
        currentBlockId = e.target.value;
        syncSelectors(currentBlockId);
        renderAll();
      });
    });
  }

  function syncSelectors(value) {
    [els.blockSelector, els.notebookBlockSelector, els.practiceBlockSelector, els.examBlockSelector].forEach(select => {
      if (select.value !== value) select.value = value;
    });
  }

  function bindNavigation() {
    els.navBtns.forEach(btn => {
      btn.addEventListener('click', () => showSection(btn.dataset.section));
    });

    document.querySelectorAll('[data-jump]').forEach(btn => {
      btn.addEventListener('click', () => showSection(btn.dataset.jump));
    });
  }

  function bindHeaderButtons() {
    els.startExamBtn.addEventListener('click', startExam);
    els.startFinalQuizBtn.addEventListener('click', startFinalQuiz);
    els.menuToggle.addEventListener('click', () => els.sidebar.classList.toggle('open'));
    els.resetProgressBtn.addEventListener('click', () => {
      if (!confirm('Se borrará el progreso guardado en este navegador.')) return;
      state = structuredClone(defaultState);
      saveState();
      currentExam = null;
      currentFinalQuiz = [];
      renderAll();
    });
  }

  function showSection(sectionId) {
    currentSection = sectionId;
    els.screens.forEach(screen => screen.classList.toggle('active', screen.id === sectionId));
    els.navBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.section === sectionId));
    const activeBtn = [...els.navBtns].find(btn => btn.dataset.section === sectionId);
    els.title.textContent = activeBtn ? activeBtn.textContent : 'App';
    els.sidebar.classList.remove('open');
  }

  function renderAll() {
    renderBlockDetail();
    renderNotebook();
    renderPractice();
    renderErrors();
    renderStats();
    renderReview();
    renderExamPanel();
    renderFinalQuizPanel();
    updateGlobalProgress();
  }

  function getBlock(blockId = currentBlockId) {
    return data.blocks.find(block => block.id === blockId);
  }

  function renderBlockDetail() {
    const block = getBlock();
    if (!block) return;
    const completion = getBlockCompletionState(block.id);

    els.blockDetail.innerHTML = `
      <div class="block-grid">
        <article class="card parchment">
          <p class="eyebrow">${escapeHtml(block.section)}</p>
          <h3>${escapeHtml(block.title)}</h3>
          <p>${escapeHtml(block.explanation)}</p>
          <div class="badges">
            <span class="badge">Autor: ${escapeHtml(block.author)}</span>
            <span class="badge">Obra: ${escapeHtml(block.work)}</span>
            <span class="badge ${completion.color}">${completion.label}</span>
          </div>
        </article>
        <article class="card">
          <h3>Esquema</h3>
          <ul class="clean-list">${block.schema.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
        </article>
        <article class="card">
          <h3>Analiza el texto</h3>
          <p><strong>Texto:</strong> ${escapeHtml(block.text)}</p>
          <p><strong>Pregunta:</strong> ${escapeHtml(block.analysis.question)}</p>
          <p><strong>Empieza así:</strong> ${escapeHtml(block.analysis.start)}</p>
          <div class="model-box"><strong>Modelo:</strong> ${escapeHtml(block.analysis.model)}</div>
        </article>
        <article class="card">
          <h3>Aprendizaje pro</h3>
          <ul class="clean-list">
            <li>Preguntas cortas autocorregibles.</li>
            <li>Modelo guiado para copiar y contestar.</li>
            <li>Selector de errores y por qué.</li>
            <li>Semáforo de dominio y rúbrica de calidad.</li>
          </ul>
        </article>
      </div>
    `;
  }

  function renderNotebook() {
    const block = getBlock();
    if (!block) return;
    const done = !!state.completedNotebook[block.id];
    els.notebookPanel.innerHTML = `
      <div class="practice-grid">
        <article class="card parchment">
          <h3>Trabaja en tu cuaderno</h3>
          <ol class="clean-list">
            ${block.notebook.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
          </ol>
          <div class="model-box">
            <strong>Código de colores sugerido</strong>
            <p>Rojo → títulos y autores · Azul → ideas principales · Verde → ejemplos y obras · Morado → conceptos técnicos</p>
          </div>
          <div class="inline-actions">
            <button class="primary-btn" id="notebook-done-btn">${done ? 'Hecho ✓' : 'Ya lo he hecho'}</button>
          </div>
        </article>
        <article class="card">
          <h3>Semáforo de aprendizaje</h3>
          <div class="badges">
            <span class="badge red">🔴 No dominado</span>
            <span class="badge yellow">🟡 En proceso</span>
            <span class="badge green">🟢 Dominado</span>
          </div>
          <p>Tu estado actual para este bloque: <strong>${getBlockCompletionState(block.id).label}</strong></p>
          <div class="model-box">
            <strong>Rúbrica de calidad</strong>
            <ul class="clean-list">
              <li>Idea principal</li>
              <li>Precisión</li>
              <li>Vocabulario</li>
              <li>Estructura</li>
              <li>Justificación</li>
            </ul>
          </div>
        </article>
      </div>
    `;

    document.getElementById('notebook-done-btn')?.addEventListener('click', () => {
      state.completedNotebook[block.id] = true;
      saveState();
      renderAll();
    });
  }

  function renderPractice() {
    const block = getBlock();
    if (!block) return;

    const shortHtml = block.shortQuestions.map((question, index) => renderShortQuestion(block, question, index)).join('');
    const quizHtml = block.quiz.map((question, index) => renderPracticeQuestion(block, question, index)).join('');

    els.practicePanel.innerHTML = `
      <div class="practice-grid">
        <article class="card parchment">
          <h3>Preguntas cortas</h3>
          <p>Escribe, compara con el modelo y mejora tu respuesta.</p>
          ${shortHtml}
        </article>
        <article class="card">
          <h3>Quiz del bloque</h3>
          <p>Corrección inmediata, explicación, diferencia y selector de errores.</p>
          ${quizHtml}
        </article>
      </div>
    `;

    bindPracticeEvents(block);
  }

  function renderShortQuestion(block, question, index) {
    const saved = state.shortAnswers[question.id] || { answer: '' };
    const score = evaluateShortAnswer(saved.answer || '', question.validKeywords);
    return `
      <div class="question-card">
        <h4>${index + 1}. ${escapeHtml(question.prompt)}</h4>
        <p><strong>Empieza así:</strong> ${escapeHtml(question.start)}</p>
        <textarea id="short-${question.id}" placeholder="Escribe tu respuesta aquí...">${escapeHtml(saved.answer || '')}</textarea>
        <div class="triple-actions">
          <button class="primary-btn" data-short-check="${question.id}">Comprobar</button>
          <button class="outline-btn" data-short-model="${question.id}">Ver modelo</button>
          <button class="ghost-btn" data-short-improve="${question.id}">Mejorar respuesta</button>
        </div>
        <div class="feedback ${score.className}${saved.checked ? ' show' : ''}" id="short-feedback-${question.id}">${saved.checked ? score.message : ''}</div>
        <div class="model-box hidden" id="short-model-${question.id}">
          <strong>Modelo:</strong> ${escapeHtml(question.model)}
          <p><strong>Palabras clave válidas:</strong> ${question.validKeywords.map(escapeHtml).join(', ')}</p>
        </div>
      </div>
    `;
  }

  function renderPracticeQuestion(block, question, index) {
    const record = state.practiceAnswers[question.id] || {};
    const selected = typeof record.selected === 'number' ? record.selected : null;
    const isChecked = !!record.checked;
    const isCorrect = selected === question.answer;

    return `
      <div class="question-card">
        <h4>${index + 1}. ${escapeHtml(question.question)}</h4>
        <div class="options">
          ${question.options.map((option, i) => `
            <label class="option">
              <input type="radio" name="${question.id}" value="${i}" ${selected === i ? 'checked' : ''}>
              <strong>${String.fromCharCode(97 + i)})</strong> ${escapeHtml(option)}
            </label>
          `).join('')}
        </div>
        <div class="triple-actions">
          <button class="primary-btn" data-check-question="${question.id}">Comprobar</button>
          <button class="outline-btn" data-show-diff="${question.id}">Ver diferencia</button>
        </div>
        <div class="feedback ${isCorrect ? 'success' : 'error'}${isChecked ? ' show' : ''}" id="feedback-${question.id}">
          ${isChecked ? buildPracticeFeedback(question, selected) : ''}
        </div>
        <div class="error-reason-box hidden" id="error-selector-${question.id}">
          <label><strong>¿Qué error has cometido?</strong></label>
          <select class="select" data-error-type-select="${question.id}">
            <option value="">Selecciona un tipo de error</option>
            ${data.errorTypes.map(type => `<option value="${escapeHtml(type)}">${escapeHtml(type)}</option>`).join('')}
          </select>
          <div class="inline-actions">
            <button class="small-btn" data-save-error="${question.id}">Guardar error</button>
          </div>
        </div>
      </div>
    `;
  }

  function bindPracticeEvents(block) {
    block.shortQuestions.forEach(question => {
      document.querySelector(`[data-short-check="${question.id}"]`)?.addEventListener('click', () => {
        const textarea = document.getElementById(`short-${question.id}`);
        const answer = textarea.value.trim();
        state.shortAnswers[question.id] = { answer, checked: true };
        const score = evaluateShortAnswer(answer, question.validKeywords);
        const feedback = document.getElementById(`short-feedback-${question.id}`);
        feedback.className = `feedback ${score.className} show`;
        feedback.innerHTML = score.message;
        saveBestAnswer(question.id, answer, score.hitCount);
        saveState();
        renderStats();
        updateGlobalProgress();
      });

      document.querySelector(`[data-short-model="${question.id}"]`)?.addEventListener('click', () => {
        document.getElementById(`short-model-${question.id}`)?.classList.toggle('hidden');
      });

      document.querySelector(`[data-short-improve="${question.id}"]`)?.addEventListener('click', () => {
        const textarea = document.getElementById(`short-${question.id}`);
        const current = textarea.value.trim();
        if (!current) {
          textarea.value = `${question.start} `;
        } else {
          const missing = question.validKeywords.filter(k => !normalize(current).includes(normalize(k)));
          if (missing.length) {
            textarea.value = `${current} ${missing[0]}.`;
          }
        }
      });
    });

    block.quiz.forEach(question => {
      document.querySelector(`[data-check-question="${question.id}"]`)?.addEventListener('click', () => checkPracticeQuestion(block, question));
      document.querySelector(`[data-show-diff="${question.id}"]`)?.addEventListener('click', () => {
        const feedback = document.getElementById(`feedback-${question.id}`);
        if (!feedback.innerHTML) {
          const record = state.practiceAnswers[question.id] || {};
          feedback.innerHTML = buildPracticeFeedback(question, record.selected);
        }
        feedback.classList.add('show');
      });
      document.querySelector(`[data-save-error="${question.id}"]`)?.addEventListener('click', () => savePracticeError(block, question));
    });
  }

  function checkPracticeQuestion(block, question) {
    const selectedInput = document.querySelector(`input[name="${question.id}"]:checked`);
    const selected = selectedInput ? Number(selectedInput.value) : null;
    if (selected === null) {
      alert('Marca una opción antes de comprobar.');
      return;
    }

    const correct = selected === question.answer;
    state.practiceAnswers[question.id] = { selected, checked: true, correct };
    state.stats.totalQuestions += 1;
    if (correct) state.stats.correctAnswers += 1;

    const feedback = document.getElementById(`feedback-${question.id}`);
    feedback.innerHTML = buildPracticeFeedback(question, selected);
    feedback.className = `feedback ${correct ? 'success' : 'error'} show`;

    const errorSelector = document.getElementById(`error-selector-${question.id}`);
    errorSelector.classList.toggle('hidden', correct);

    if (!correct) {
      addToReviewQueue({
        id: question.id,
        blockId: block.id,
        prompt: question.question,
        correctAnswerText: question.options[question.answer],
        explanation: question.explanation,
        schedule: data.reviewSchedule[0]
      });
    }

    saveState();
    renderErrors();
    renderStats();
    renderReview();
    updateGlobalProgress();
  }

  function buildPracticeFeedback(question, selected) {
    const selectedText = selected === null || selected === undefined ? 'No contestada' : question.options[selected];
    const correctLetter = String.fromCharCode(97 + question.answer);
    const selectedLetter = selected === null || selected === undefined ? '—' : String.fromCharCode(97 + selected);
    return `
      <p><strong>Tu respuesta:</strong> ${escapeHtml(selectedLetter)}) ${escapeHtml(selectedText)}</p>
      <p><strong>Respuesta correcta:</strong> ${correctLetter}) ${escapeHtml(question.options[question.answer])}</p>
      <p><strong>Por qué:</strong> ${escapeHtml(question.explanation)}</p>
    `;
  }

  function savePracticeError(block, question) {
    const select = document.querySelector(`[data-error-type-select="${question.id}"]`);
    const type = select?.value;
    if (!type) {
      alert('Selecciona el tipo de error.');
      return;
    }

    const existing = state.errors.find(item => item.questionId === question.id);
    const payload = {
      questionId: question.id,
      blockId: block.id,
      blockTitle: block.title,
      prompt: question.question,
      errorType: type,
      explanation: question.explanation,
      whyWrong: `Fallaste porque la opción correcta era “${question.options[question.answer]}”. ${question.explanation}`,
      savedAt: new Date().toISOString()
    };

    if (existing) Object.assign(existing, payload);
    else state.errors.unshift(payload);

    saveState();
    renderErrors();
  }

  function evaluateShortAnswer(answer, validKeywords) {
    const normalizedAnswer = normalize(answer);
    const hits = validKeywords.filter(keyword => normalizedAnswer.includes(normalize(keyword)));
    const hitCount = hits.length;
    const ratio = validKeywords.length ? hitCount / validKeywords.length : 0;

    if (!answer.trim()) {
      return {
        className: 'neutral',
        hitCount,
        message: 'Escribe una respuesta para poder corregirla.'
      };
    }
    if (ratio >= 0.75) {
      return {
        className: 'success',
        hitCount,
        message: `Respuesta correcta o muy completa. Has incluido ${hitCount} de ${validKeywords.length} claves.`
      };
    }
    if (ratio >= 0.4) {
      return {
        className: 'neutral',
        hitCount,
        message: `Respuesta válida pero incompleta. Has incluido ${hitCount} de ${validKeywords.length} claves. Añade más precisión.`
      };
    }
    return {
      className: 'error',
      hitCount,
      message: `Respuesta insuficiente o fuera de foco. Solo has incluido ${hitCount} de ${validKeywords.length} claves. Revisa el modelo.`
    };
  }

  function saveBestAnswer(questionId, answer, hitCount) {
    if (!answer.trim()) return;
    const current = state.bestAnswers[questionId];
    if (!current || hitCount >= current.hitCount) {
      state.bestAnswers[questionId] = { answer, hitCount };
    }
  }

  function startExam() {
    const type = els.examType.value;
    const chosenBlock = getBlock(els.examBlockSelector.value);
    const questions = type === 'block'
      ? buildExamQuestions([chosenBlock])
      : buildExamQuestions(data.blocks);

    currentExam = {
      type,
      blockId: chosenBlock?.id || null,
      questions,
      startedAt: Date.now(),
      submitted: false,
      score: null
    };
    renderExamPanel();
  }

  function buildExamQuestions(blocks) {
    const questions = [];
    blocks.forEach(block => {
      block.quiz.forEach(q => {
        questions.push({ kind: 'test', blockId: block.id, blockTitle: block.title, ...q });
      });
      block.shortQuestions.forEach(q => {
        questions.push({ kind: 'short', blockId: block.id, blockTitle: block.title, ...q });
      });
    });
    return questions.slice(0, 12);
  }

  function renderExamPanel() {
    if (!currentExam) {
      els.examPanel.innerHTML = `<div class="empty-state">Todavía no has iniciado ningún examen.</div>`;
      return;
    }

    if (!currentExam.submitted) {
      els.examPanel.innerHTML = `
        <div class="card">
          <h3>${currentExam.type === 'block' ? 'Examen por bloque' : 'Simulacro mixto'}</h3>
          <p>Sin pistas y con corrección solo al final.</p>
          ${currentExam.questions.map((question, index) => renderExamQuestion(question, index)).join('')}
          <div class="inline-actions">
            <button class="primary-btn" id="submit-exam-btn">Entregar examen</button>
          </div>
        </div>
      `;
      document.getElementById('submit-exam-btn')?.addEventListener('click', submitExam);
      return;
    }

    const result = currentExam.score;
    els.examPanel.innerHTML = `
      <div class="card parchment">
        <h3>Resultado del examen</h3>
        <p class="result-score">Nota: ${result.note.toFixed(1)} / 10 · Aciertos: ${result.correct} de ${result.total}</p>
        <p>Tiempo empleado: ${result.elapsed}</p>
        <div class="model-box">
          <strong>Bloques a reforzar:</strong> ${result.blocksToReview.length ? result.blocksToReview.join(', ') : 'Ninguno'}
        </div>
        <div class="info-list">
          ${result.details.map(detail => `
            <div class="info-item">
              <h4>${escapeHtml(detail.prompt)}</h4>
              <p><strong>Resultado:</strong> ${detail.ok ? 'Correcta' : 'Revisar'}</p>
              <p><strong>Explicación:</strong> ${escapeHtml(detail.explanation)}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderExamQuestion(question, index) {
    if (question.kind === 'test') {
      return `
        <div class="question-card">
          <h4>${index + 1}. ${escapeHtml(question.question)}</h4>
          <div class="options">
            ${question.options.map((option, i) => `
              <label class="option">
                <input type="radio" name="exam-${question.id}" value="${i}">
                <strong>${String.fromCharCode(97 + i)})</strong> ${escapeHtml(option)}
              </label>
            `).join('')}
          </div>
        </div>
      `;
    }

    return `
      <div class="question-card">
        <h4>${index + 1}. ${escapeHtml(question.prompt)}</h4>
        <textarea id="exam-short-${question.id}" placeholder="Escribe tu respuesta..."></textarea>
      </div>
    `;
  }

  function submitExam() {
    const details = [];
    let correct = 0;
    const blocksToReview = new Set();

    currentExam.questions.forEach(question => {
      if (question.kind === 'test') {
        const selected = document.querySelector(`input[name="exam-${question.id}"]:checked`);
        const ok = selected && Number(selected.value) === question.answer;
        if (ok) correct += 1;
        else blocksToReview.add(question.blockTitle);
        details.push({ prompt: question.question, ok, explanation: question.explanation });
      } else {
        const answer = document.getElementById(`exam-short-${question.id}`)?.value || '';
        const result = evaluateShortAnswer(answer, question.validKeywords);
        const ok = result.className === 'success' || result.className === 'neutral';
        if (ok) correct += 1;
        else blocksToReview.add(question.blockTitle);
        details.push({ prompt: question.prompt, ok, explanation: result.message });
      }
    });

    const total = currentExam.questions.length || 1;
    const note = (correct / total) * 10;
    const elapsedMinutes = Math.max(1, Math.round((Date.now() - currentExam.startedAt) / 60000));

    currentExam.submitted = true;
    currentExam.score = {
      total,
      correct,
      note,
      elapsed: `${elapsedMinutes} min`,
      blocksToReview: [...blocksToReview],
      details
    };

    saveState();
    renderExamPanel();
  }

  function startFinalQuiz() {
    currentFinalQuiz = shuffleArray(data.blocks.flatMap(block => block.quiz.map(question => ({ ...question, blockId: block.id, blockTitle: block.title })))).slice(0, 10);
    renderFinalQuizPanel();
  }

  function renderFinalQuizPanel() {
    if (!currentFinalQuiz.length) {
      els.finalQuizPanel.innerHTML = `<div class="empty-state">Pulsa “Generar quiz final” para empezar.</div>`;
      return;
    }

    els.finalQuizPanel.innerHTML = `
      <div class="card">
        <h3>Quiz final autocorregible</h3>
        ${currentFinalQuiz.map((question, index) => `
          <div class="question-card">
            <h4>${index + 1}. ${escapeHtml(question.question)}</h4>
            <div class="options">
              ${question.options.map((option, i) => `
                <label class="option">
                  <input type="radio" name="final-${question.id}" value="${i}">
                  <strong>${String.fromCharCode(97 + i)})</strong> ${escapeHtml(option)}
                </label>
              `).join('')}
            </div>
            <button class="primary-btn" data-final-check="${question.id}">Comprobar</button>
            <div class="feedback" id="final-feedback-${question.id}"></div>
          </div>
        `).join('')}
      </div>
    `;

    currentFinalQuiz.forEach(question => {
      document.querySelector(`[data-final-check="${question.id}"]`)?.addEventListener('click', () => {
        const selected = document.querySelector(`input[name="final-${question.id}"]:checked`);
        if (!selected) {
          alert('Marca una opción antes de comprobar.');
          return;
        }
        const ok = Number(selected.value) === question.answer;
        const box = document.getElementById(`final-feedback-${question.id}`);
        box.className = `feedback ${ok ? 'success' : 'error'} show`;
        box.innerHTML = buildPracticeFeedback(question, Number(selected.value));
        if (!ok) {
          addToReviewQueue({
            id: `final-${question.id}`,
            blockId: question.blockId,
            prompt: question.question,
            correctAnswerText: question.options[question.answer],
            explanation: question.explanation,
            schedule: data.reviewSchedule[0]
          });
          saveState();
          renderReview();
        }
      });
    });
  }

  function renderErrors() {
    if (!state.errors.length) {
      els.errorsPanel.innerHTML = `<div class="empty-state">Todavía no hay errores guardados. Cuando falles y selecciones el tipo de error, aparecerán aquí.</div>`;
      return;
    }

    els.errorsPanel.innerHTML = `
      <div class="error-grid">
        ${state.errors.map(error => `
          <article class="card">
            <p class="eyebrow">${escapeHtml(error.blockTitle)}</p>
            <h3>${escapeHtml(error.prompt)}</h3>
            <p><strong>Tipo de error:</strong> ${escapeHtml(error.errorType)}</p>
            <p><strong>Por qué estuvo mal:</strong> ${escapeHtml(error.whyWrong)}</p>
            <p><strong>Qué hacer ahora:</strong> releer esquema, copiar modelo o repetir la pregunta.</p>
          </article>
        `).join('')}
      </div>
    `;
  }

  function renderStats() {
    const totalBlocks = data.blocks.length;
    const completedBlocks = Object.values(state.completedNotebook).filter(Boolean).length;
    const precision = state.stats.totalQuestions ? Math.round((state.stats.correctAnswers / state.stats.totalQuestions) * 100) : 0;
    const strongBlock = computeStrongBlock();
    const weakBlock = computeWeakBlock();

    els.statsPanel.innerHTML = `
      <div class="stats-grid">
        <div class="stat-tile"><div class="stat-number">${state.stats.totalQuestions}</div><p>Preguntas respondidas</p></div>
        <div class="stat-tile"><div class="stat-number">${state.stats.correctAnswers}</div><p>Aciertos totales</p></div>
        <div class="stat-tile"><div class="stat-number">${precision}%</div><p>Precisión</p></div>
        <div class="stat-tile"><div class="stat-number">${completedBlocks}/${totalBlocks}</div><p>Bloques completados</p></div>
      </div>
      <div class="card" style="margin-top:18px;">
        <h3>Lectura rápida</h3>
        <div class="table-like">
          <div class="table-row header"><div>Indicador</div><div>Resultado</div><div>Interpretación</div></div>
          <div class="table-row"><div>Bloque más fuerte</div><div>${escapeHtml(strongBlock)}</div><div>Es el bloque donde mejor estás respondiendo o el primero completado.</div></div>
          <div class="table-row"><div>Bloque a repasar</div><div>${escapeHtml(weakBlock)}</div><div>Conviene revisar errores y repasar preguntas cortas.</div></div>
          <div class="table-row"><div>Banco de mejores respuestas</div><div>${Object.keys(state.bestAnswers).length}</div><div>Respuestas guardadas como mejor versión.</div></div>
        </div>
      </div>
    `;
  }

  function renderReview() {
    if (!state.reviewQueue.length) {
      els.reviewPanel.innerHTML = `<div class="empty-state">No hay repaso pendiente. Cuando falles preguntas, aparecerán aquí con su calendario.</div>`;
      return;
    }

    els.reviewPanel.innerHTML = `
      <div class="review-grid">
        ${state.reviewQueue.map(item => `
          <article class="card">
            <p class="eyebrow">${escapeHtml(item.schedule)}</p>
            <h3>${escapeHtml(item.prompt)}</h3>
            <p><strong>Respuesta correcta:</strong> ${escapeHtml(item.correctAnswerText)}</p>
            <p><strong>Explicación:</strong> ${escapeHtml(item.explanation)}</p>
            <div class="inline-actions">
              <button class="small-btn" data-review-ok="${item.id}">Ya la domino</button>
              <button class="outline-btn" data-review-later="${item.id}">Mover al siguiente repaso</button>
            </div>
          </article>
        `).join('')}
      </div>
    `;

    state.reviewQueue.forEach(item => {
      document.querySelector(`[data-review-ok="${item.id}"]`)?.addEventListener('click', () => {
        state.reviewQueue = state.reviewQueue.filter(entry => entry.id !== item.id);
        saveState();
        renderReview();
        updateGlobalProgress();
      });
      document.querySelector(`[data-review-later="${item.id}"]`)?.addEventListener('click', () => {
        const index = data.reviewSchedule.indexOf(item.schedule);
        item.schedule = data.reviewSchedule[Math.min(index + 1, data.reviewSchedule.length - 1)];
        saveState();
        renderReview();
      });
    });
  }

  function addToReviewQueue(item) {
    if (state.reviewQueue.some(entry => entry.id === item.id)) return;
    state.reviewQueue.unshift(item);
  }

  function getBlockCompletionState(blockId) {
    const notebookDone = !!state.completedNotebook[blockId];
    const relatedErrors = state.errors.filter(error => error.blockId === blockId).length;
    if (!notebookDone) return { label: '🔴 No dominado', color: 'red' };
    if (relatedErrors > 0) return { label: '🟡 En proceso', color: 'yellow' };
    return { label: '🟢 Dominado', color: 'green' };
  }

  function computeStrongBlock() {
    const dominated = data.blocks.find(block => getBlockCompletionState(block.id).label.includes('Dominado'));
    return dominated ? dominated.title : 'Todavía en construcción';
  }

  function computeWeakBlock() {
    const weak = data.blocks.find(block => getBlockCompletionState(block.id).label.includes('No dominado'));
    if (weak) return weak.title;
    const inProgress = data.blocks.find(block => getBlockCompletionState(block.id).label.includes('En proceso'));
    return inProgress ? inProgress.title : 'Ninguno por ahora';
  }

  function updateGlobalProgress() {
    const completedNotebookCount = Object.values(state.completedNotebook).filter(Boolean).length;
    const totalBlocks = Math.max(1, data.blocks.length);
    const percent = Math.round((completedNotebookCount / totalBlocks) * 100);
    els.globalProgressBar.style.width = `${percent}%`;
    els.globalProgressText.textContent = `${percent}% completado`;
  }

  function shuffleArray(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  function normalize(text) {
    return String(text)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }


  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
})();
