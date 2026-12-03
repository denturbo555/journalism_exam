let allQuestions = ALL_QUESTIONS;
let activeQuestions = [];
let currentIndex = 0;
let mode = 'practice';
let userAnswers = {};
let timerSeconds = 0;
let timerInterval = null;
let isExamFinished = false;

const startScreen = document.getElementById('startScreen');
const quizScreen = document.getElementById('quizScreen');
const resultsScreen = document.getElementById('resultsScreen');

const modeCardPractice = document.getElementById('modeCardPractice');
const modeCardExam = document.getElementById('modeCardExam');
const startBtn = document.getElementById('startBtn');
const shuffleQuestionsCheck = document.getElementById('shuffleQuestionsCheck');
const questionCountSelect = document.getElementById('questionCountSelect');

const headerLogo = document.getElementById('headerLogo');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const searchBtn = document.getElementById('searchBtn');
const openSearchFromHomeBtn = document.getElementById('openSearchFromHomeBtn');
const cheatSheetModal = document.getElementById('cheatSheetModal');
const closeCheatSheetBtn = document.getElementById('closeCheatSheetBtn');
const cheatSheetSearchInput = document.getElementById('cheatSheetSearchInput');
const cheatSheetList = document.getElementById('cheatSheetList');

const quizModeBadge = document.getElementById('quizModeBadge');
const questionCounter = document.getElementById('questionCounter');
const timerDisplay = document.getElementById('timer');
const progressBar = document.getElementById('progressBar');
const questionCategory = document.getElementById('questionCategory');
const questionText = document.getElementById('questionText');
const userAnswer = document.getElementById('userAnswer');
const checkBtn = document.getElementById('checkBtn');
const showAnswerBtn = document.getElementById('showAnswerBtn');
const resultBox = document.getElementById('resultBox');
const resultHeader = document.getElementById('resultHeader');
const resultIcon = document.getElementById('resultIcon');
const resultTitle = document.getElementById('resultTitle');
const scoreBadge = document.getElementById('scoreBadge');
const keywordsList = document.getElementById('keywordsList');
const referenceBox = document.getElementById('referenceBox');
const referenceText = document.getElementById('referenceText');

const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const exitQuizBtn = document.getElementById('exitQuizBtn');
const questionNavGrid = document.getElementById('questionNavGrid');
const answeredStats = document.getElementById('answeredStats');
const navGridPanel = document.getElementById('navGridPanel');

const resPercent = document.getElementById('resPercent');
const resFraction = document.getElementById('resFraction');
const gradeBadge = document.getElementById('gradeBadge');
const gradeMessage = document.getElementById('gradeMessage');
const finishExamReviewBtn = document.getElementById('finishExamReviewBtn');
const resultsHomeBtn = document.getElementById('resultsHomeBtn');

// Кастомные диалоговые окна
function showCustomAlert(message, title = "Внимание") {
    return new Promise((resolve) => {
        const modal = document.getElementById('customDialogModal');
        const titleEl = document.getElementById('dialogTitle');
        const msgEl = document.getElementById('dialogMessage');
        const okBtn = document.getElementById('dialogOkBtn');
        const cancelBtn = document.getElementById('dialogCancelBtn');
        const closeBtn = document.getElementById('dialogCloseBtn');

        titleEl.textContent = title;
        msgEl.textContent = message;
        cancelBtn.style.display = 'none';
        modal.classList.add('open');

        function cleanup() {
            modal.classList.remove('open');
            okBtn.removeEventListener('click', onOk);
            closeBtn.removeEventListener('click', onOk);
            resolve();
        }

        function onOk() {
            cleanup();
        }

        okBtn.addEventListener('click', onOk);
        closeBtn.addEventListener('click', onOk);
    });
}

function showCustomConfirm(message, title = "Подтвердите действие") {
    return new Promise((resolve) => {
        const modal = document.getElementById('customDialogModal');
        const titleEl = document.getElementById('dialogTitle');
        const msgEl = document.getElementById('dialogMessage');
        const okBtn = document.getElementById('dialogOkBtn');
        const cancelBtn = document.getElementById('dialogCancelBtn');
        const closeBtn = document.getElementById('dialogCloseBtn');

        titleEl.textContent = title;
        msgEl.textContent = message;
        cancelBtn.style.display = 'inline-flex';
        modal.classList.add('open');

        function cleanup() {
            modal.classList.remove('open');
            okBtn.removeEventListener('click', onOk);
            cancelBtn.removeEventListener('click', onCancel);
            closeBtn.removeEventListener('click', onCancel);
            resolve(false);
        }

        function onOk() {
            modal.classList.remove('open');
            okBtn.removeEventListener('click', onOk);
            cancelBtn.removeEventListener('click', onCancel);
            closeBtn.removeEventListener('click', onCancel);
            resolve(true);
        }

        function onCancel() {
            cleanup();
        }

        okBtn.addEventListener('click', onOk);
        cancelBtn.addEventListener('click', onCancel);
        closeBtn.addEventListener('click', onCancel);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    loadQuestionsData();
    setupEventListeners();
    setupDropdowns();
});

function loadQuestionsData() {
    try {
        if (!allQuestions || allQuestions.length === 0) {
            allQuestions = typeof ALL_QUESTIONS !== 'undefined' ? ALL_QUESTIONS : [];
        }
        renderCheatSheet(allQuestions);
    } catch (error) {
        console.error('Ошибка загрузки вопросов:', error);
    }
}

function setupDropdowns() {
    const countDropdownTrigger = document.getElementById('countDropdownTrigger');
    const countDropdownMenu = document.getElementById('countDropdownMenu');
    const selectedCountLabel = document.getElementById('selectedCountLabel');

    if (countDropdownTrigger && countDropdownMenu) {
        countDropdownTrigger.addEventListener('click', () => {
            countDropdownMenu.classList.toggle('open');
        });

        document.addEventListener('click', (e) => {
            if (!countDropdownTrigger.contains(e.target) && !countDropdownMenu.contains(e.target)) {
                countDropdownMenu.classList.remove('open');
            }
        });

        const dropdownItems = countDropdownMenu.querySelectorAll('.dropdown-item');
        dropdownItems.forEach(item => {
            item.addEventListener('click', () => {
                dropdownItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                const val = item.getAttribute('data-value');
                questionCountSelect.value = val;
                selectedCountLabel.textContent = item.querySelector('.item-text').textContent;
                countDropdownMenu.classList.remove('open');
            });
        });
    }
}

function setupEventListeners() {
    modeCardPractice.addEventListener('click', () => {
        mode = 'practice';
        modeCardPractice.classList.add('selected');
        modeCardExam.classList.remove('selected');
    });

    modeCardExam.addEventListener('click', () => {
        mode = 'exam';
        modeCardExam.classList.add('selected');
        modeCardPractice.classList.remove('selected');
    });

    startBtn.addEventListener('click', startQuiz);
    headerLogo.addEventListener('click', goHome);
    themeToggleBtn.addEventListener('click', toggleTheme);

    searchBtn.addEventListener('click', openCheatSheet);
    openSearchFromHomeBtn.addEventListener('click', openCheatSheet);
    closeCheatSheetBtn.addEventListener('click', closeCheatSheet);
    cheatSheetModal.addEventListener('click', (e) => {
        if (e.target === cheatSheetModal) closeCheatSheet();
    });

    cheatSheetSearchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = allQuestions.filter(q => 
            q.question.toLowerCase().includes(query) || 
            q.category.toLowerCase().includes(query) ||
            q.referenceAnswer.toLowerCase().includes(query) ||
            q.keywords.some(kw => kw.toLowerCase().includes(query))
        );
        renderCheatSheet(filtered);
    });

    checkBtn.addEventListener('click', checkCurrentAnswer);
    showAnswerBtn.addEventListener('click', () => referenceBox.classList.toggle('hidden'));
    prevBtn.addEventListener('click', () => navigateQuestion(-1));
    nextBtn.addEventListener('click', () => navigateQuestion(1));
    exitQuizBtn.addEventListener('click', async () => {
        const confirmed = await showCustomConfirm('Завершить тест и посмотреть итоговые результаты?', 'Завершение теста');
        if (confirmed) {
            finishExam();
        }
    });

    resultsHomeBtn.addEventListener('click', goHome);
    finishExamReviewBtn.addEventListener('click', () => {
        isExamFinished = true;
        loadQuestion(0);
        showScreen(quizScreen);
    });

    const subjectBtnMod1 = document.getElementById('subjectBtnMod1');
    const subjectBtnMod2 = document.getElementById('subjectBtnMod2');
    if (subjectBtnMod1 && subjectBtnMod2) {
        subjectBtnMod1.addEventListener('click', () => {
            subjectBtnMod1.classList.add('active');
            subjectBtnMod2.classList.remove('active');
        });
        subjectBtnMod2.addEventListener('click', () => {
            subjectBtnMod2.classList.add('active');
            subjectBtnMod1.classList.remove('active');
        });
    }
}

function startQuiz() {
    if (!allQuestions || allQuestions.length === 0) {
        showCustomAlert('Вопросы не найдены.', 'Ошибка');
        return;
    }

    let countSetting = questionCountSelect.value;
    let pool = [...allQuestions];

    if (shuffleQuestionsCheck.checked) {
        pool.sort(() => Math.random() - 0.5);
    }

    if (countSetting !== 'all') {
        const limit = parseInt(countSetting, 10);
        pool = pool.slice(0, limit);
    }

    activeQuestions = pool;
    currentIndex = 0;
    userAnswers = {};
    isExamFinished = false;
    timerSeconds = 0;

    if (timerInterval) clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timerSeconds++;
        const mins = Math.floor(timerSeconds / 60).toString().padStart(2, '0');
        const secs = (timerSeconds % 60).toString().padStart(2, '0');
        timerDisplay.textContent = `${mins}:${secs}`;
    }, 1000);

    if (mode === 'exam') {
        quizModeBadge.textContent = 'Экзамен';
        quizModeBadge.className = 'mode-badge mode-exam';
        checkBtn.textContent = 'Сохранить ответ';
        showAnswerBtn.style.display = 'none';
        navGridPanel.style.display = 'block';
    } else {
        quizModeBadge.textContent = 'Обучение';
        quizModeBadge.className = 'mode-badge mode-practice';
        checkBtn.innerHTML = '<i class="fa-solid fa-check"></i> Проверить ответ';
        showAnswerBtn.style.display = 'inline-flex';
        navGridPanel.style.display = 'block';
    }

    renderNavGrid();
    loadQuestion(0);
    showScreen(quizScreen);
}

function loadQuestion(index) {
    if (index < 0 || index >= activeQuestions.length) {
        if (mode === 'exam' && !isExamFinished) finishExam();
        return;
    }

    saveCurrentInput();
    currentIndex = index;
    const q = activeQuestions[currentIndex];

    questionCategory.textContent = `${q.category} (Базовый №${q.id})`;
    const shuffleInfo = shuffleQuestionsCheck.checked ? ' • (Случайный порядок)' : '';
    questionCounter.textContent = `Вопрос ${currentIndex + 1} из ${activeQuestions.length}${shuffleInfo}`;
    questionText.textContent = q.question;

    userAnswer.value = userAnswers[q.id]?.answer || '';
    referenceText.textContent = q.referenceAnswer;
    referenceBox.classList.add('hidden');

    if (mode === 'exam' && !isExamFinished) {
        resultBox.classList.add('hidden');
        referenceBox.classList.add('hidden');
        showAnswerBtn.style.display = 'none';
        checkBtn.textContent = currentIndex === activeQuestions.length - 1 ? 'Завершить экзамен' : 'Сохранить и далее';
    } else {
        if (userAnswers[q.id]?.isChecked || isExamFinished) {
            if (userAnswers[q.id]) {
                showResultUI(userAnswers[q.id]);
                referenceBox.classList.remove('hidden');
            } else {
                resultBox.classList.add('hidden');
                referenceBox.classList.add('hidden');
            }
        } else {
            resultBox.classList.add('hidden');
            referenceBox.classList.add('hidden');
        }
        showAnswerBtn.style.display = 'inline-flex';
        checkBtn.innerHTML = '<i class="fa-solid fa-check"></i> Проверить ответ';
        if (isExamFinished) {
            checkBtn.textContent = 'Проверка завершена';
        }
    }

    updateNavGrid();
    updateProgress();
}

function saveCurrentInput() {
    if (activeQuestions[currentIndex]) {
        const qId = activeQuestions[currentIndex].id;
        const text = userAnswer.value.trim();
        if (!userAnswers[qId]) userAnswers[qId] = { answer: text, isChecked: false };
        else userAnswers[qId].answer = text;
    }
}

async function checkCurrentAnswer() {
    if (isExamFinished) {
        if (currentIndex < activeQuestions.length - 1) loadQuestion(currentIndex + 1);
        else {
            showScreen(resultsScreen);
        }
        return;
    }

    saveCurrentInput();
    const q = activeQuestions[currentIndex];
    const data = userAnswers[q.id];
    const text = (data?.answer || '').toLowerCase();

    if (!text && mode !== 'exam') {
        await showCustomAlert('Пожалуйста, введите ответ перед проверкой.', 'Внимание');
        return;
    }

    const keywords = q.keywords;
    let matchedCount = 0;
    const keywordStatus = keywords.map(kw => {
        const isMatched = text.includes(kw.toLowerCase());
        if (isMatched) matchedCount++;
        return { keyword: kw, matched: isMatched };
    });

    let altMatched = false;
    if (q.alternatives && q.alternatives.length > 0) {
        altMatched = q.alternatives.some(alt => text.includes(alt.toLowerCase()));
    }

    const isCorrect = altMatched || (matchedCount >= Math.max(1, Math.ceil(keywords.length * 0.35)));

    data.matchedCount = matchedCount;
    data.totalKeywords = keywords.length;
    data.keywordStatus = keywordStatus;
    data.isCorrect = isCorrect;
    data.isChecked = true;

    if (mode === 'exam' && !isExamFinished) {
        if (currentIndex < activeQuestions.length - 1) {
            loadQuestion(currentIndex + 1);
        } else {
            finishExam();
        }
    } else {
        showResultUI(data);
        updateNavGrid();
        updateProgress();
    }
}

function showResultUI(data) {
    resultBox.classList.remove('hidden');
    
    const semPercent = data.semanticScore ? Math.round(data.semanticScore * 100) : 0;

    resultHeader.className = 'result-header';
    if (data.isCorrect) {
        resultHeader.classList.add('success');
        resultIcon.className = 'fa-solid fa-circle-check';
        resultTitle.textContent = semPercent >= 45 
            ? `Ответ засчитан верно! (Смысловое сходство с лекцией: ${semPercent}%)` 
            : 'Отличный ответ! Смысл передан правильно.';
        scoreBadge.textContent = semPercent >= 45 ? `ИИ-сходство: ${semPercent}%` : `${data.matchedCount} / ${data.totalKeywords} терминов`;
    } else {
        const percentage = data.totalKeywords > 0 ? (data.matchedCount / data.totalKeywords) * 100 : 0;
        if (percentage >= 35) {
            resultHeader.classList.add('partial');
            resultIcon.className = 'fa-solid fa-triangle-exclamation';
            resultTitle.textContent = 'Хорошо, но можно добавить еще ключевых понятий.';
        } else {
            resultHeader.classList.add('fail');
            resultIcon.className = 'fa-solid fa-circle-xmark';
            resultTitle.textContent = 'Недостаточно ключевых терминов.';
        }
        scoreBadge.textContent = `${data.matchedCount} / ${data.totalKeywords} терминов`;
    }

    keywordsList.innerHTML = '';
    if (data.keywordStatus) {
        data.keywordStatus.forEach(item => {
            const tag = document.createElement('span');
            tag.className = `keyword-tag ${item.matched ? 'matched' : 'missing'}`;
            tag.innerHTML = `<i class="fa-solid ${item.matched ? 'fa-check' : 'fa-xmark'}"></i> ${item.keyword}`;
            keywordsList.appendChild(tag);
        });
    }
}

function navigateQuestion(direction) {
    saveCurrentInput();
    loadQuestion(currentIndex + direction);
}

function finishExam() {
    if (timerInterval) clearInterval(timerInterval);
    
    activeQuestions.forEach(q => {
        if (!userAnswers[q.id]) {
            userAnswers[q.id] = { 
                answer: '', 
                matchedCount: 0, 
                totalKeywords: q.keywords.length, 
                keywordStatus: q.keywords.map(kw => ({ keyword: kw, matched: false })), 
                isCorrect: false, 
                isChecked: true 
            };
        } else if (!userAnswers[q.id].isChecked) {
            const text = (userAnswers[q.id].answer || '').toLowerCase();
            let matchedCount = 0;
            const keywordStatus = q.keywords.map(kw => {
                const isMatched = text.includes(kw.toLowerCase());
                if (isMatched) matchedCount++;
                return { keyword: kw, matched: isMatched };
            });
            let altMatched = false;
            if (q.alternatives && q.alternatives.length > 0) {
                altMatched = q.alternatives.some(alt => text.includes(alt.toLowerCase()));
            }
            userAnswers[q.id].matchedCount = matchedCount;
            userAnswers[q.id].totalKeywords = q.keywords.length;
            userAnswers[q.id].keywordStatus = keywordStatus;
            userAnswers[q.id].isCorrect = altMatched || (matchedCount >= Math.max(1, Math.ceil(q.keywords.length * 0.35)));
            userAnswers[q.id].isChecked = true;
        }
    });

    let correctCount = 0;
    const totalQ = activeQuestions.length;
    activeQuestions.forEach(q => {
        if (userAnswers[q.id]?.isCorrect) {
            correctCount++;
        }
    });

    const percent = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;
    resPercent.textContent = `${percent}%`;
    resFraction.textContent = `${correctCount} / ${totalQ} вопросов верно`;

    if (percent >= 80) {
        gradeBadge.textContent = 'Отлично (5)';
        gradeBadge.className = 'grade-pill grade-5';
        gradeMessage.textContent = 'Великолепный результат! Вы отлично знаете все жанры журналистики.';
    } else if (percent >= 60) {
        gradeBadge.textContent = 'Хорошо (4)';
        gradeBadge.className = 'grade-pill grade-4';
        gradeMessage.textContent = 'Хороший результат. Рекомендуем повторить некоторые термины.';
    } else if (percent >= 40) {
        gradeBadge.textContent = 'Удовлетворительно (3)';
        gradeBadge.className = 'grade-pill grade-3';
        gradeMessage.textContent = 'Экзамен сдан, но стоит уделить больше внимания ключевым понятиям лекций.';
    } else {
        gradeBadge.textContent = 'Неудовлетворительно (2)';
        gradeBadge.className = 'grade-pill grade-2';
        gradeMessage.textContent = 'Требуется дополнительная подготовка по материалам лекций.';
    }

    showScreen(resultsScreen);
}

function renderNavGrid() {
    questionNavGrid.innerHTML = '';
    activeQuestions.forEach((q, idx) => {
        const item = document.createElement('button');
        item.className = 'nav-item';
        item.textContent = idx + 1;
        item.title = `Вопрос #${q.id}: ${q.category}`;
        item.addEventListener('click', () => loadQuestion(idx));
        questionNavGrid.appendChild(item);
    });
}

function updateNavGrid() {
    const items = questionNavGrid.querySelectorAll('.nav-item');
    items.forEach((item, idx) => {
        item.classList.remove('active', 'answered', 'correct', 'wrong');
        if (idx === currentIndex) item.classList.add('active');
        const qId = activeQuestions[idx].id;
        const ans = userAnswers[qId];
        if (ans?.isChecked) {
            if (mode === 'exam' && !isExamFinished) {
                item.classList.add('answered');
            } else {
                if (ans.isCorrect) item.classList.add('correct');
                else item.classList.add('wrong');
            }
        } else if (ans?.answer && mode === 'exam') {
            item.classList.add('answered');
        }
    });
}

function updateProgress() {
    const answeredCount = Object.values(userAnswers).filter(a => a?.isChecked).length;
    answeredStats.textContent = `${answeredCount} / ${activeQuestions.length} отвечено`;
    const percent = activeQuestions.length > 0 ? (answeredCount / activeQuestions.length) * 100 : 0;
    progressBar.style.width = `${percent}%`;
}

function renderCheatSheet(list) {
    cheatSheetList.innerHTML = '';
    if (list.length === 0) {
        cheatSheetList.innerHTML = '<p style="text-align:center; color: var(--text-muted); padding: 20px;">Ничего не найдено</p>';
        return;
    }

    list.forEach((q) => {
        const item = document.createElement('div');
        item.className = 'cheat-item';
        let kwTags = q.keywords.map(kw => `<span class="cheat-kw-tag">${kw}</span>`).join('');

        item.innerHTML = `
            <div class="cheat-item-header">
                <span>Вопрос #${q.id} • ${q.category}</span>
            </div>
            <h4>${q.question}</h4>
            <p><strong>Эталон:</strong> ${q.referenceAnswer}</p>
            <div class="cheat-keywords">${kwTags}</div>
        `;
        cheatSheetList.appendChild(item);
    });
}

function openCheatSheet() {
    cheatSheetModal.classList.add('open');
}

function closeCheatSheet() {
    cheatSheetModal.classList.remove('open');
}

function showScreen(screen) {
    [startScreen, quizScreen, resultsScreen].forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goHome() {
    if (timerInterval) clearInterval(timerInterval);
    showScreen(startScreen);
}

function initTheme() {
    const savedTheme = localStorage.getItem('journalism_theme') || 'dark';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const isDark = document.body.classList.contains('dark-theme');
    localStorage.setItem('journalism_theme', isDark ? 'dark' : 'light');
}