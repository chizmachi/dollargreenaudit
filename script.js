document.addEventListener('DOMContentLoaded', () => {
    const state = {
        currentStep: 1,
        totalSteps: 9,
        answers: {
            isOwner: 'ha',
            hasCRM: 'yoq',
            hasSalesDept: 'yoq',
            socialMedia: 'orta',
            niche: '',
            platform: 'instagram',
            monthlyGoal: 10000,
            avgCheck: 60,
            conversionRate: 30
        }
    };

    // DOM Elements
    const screens = {
        intro: document.getElementById('intro-screen'),
        form: document.getElementById('form-screen'),
        results: document.getElementById('results-screen')
    };

    const mainContent = document.getElementById('main-content');
    const mainHeader = document.querySelector('.main-header');
    const progressFill = document.getElementById('progress-fill');
    const stepCounter = document.getElementById('step-counter');
    const steps = document.querySelectorAll('.step');
    const prevBtn = document.getElementById('prev-step-btn');

    // Navigation Logic
    function showScreen(screenKey) {
        const activeScreen = document.querySelector('.screen.active');
        if (activeScreen && activeScreen.classList.contains('modal-style') && screenKey !== 'form' && screenKey !== 'results') {
            activeScreen.classList.add('closing');
            setTimeout(() => {
                finalizeScreenSwitch(screenKey);
                activeScreen.classList.remove('closing');
            }, 400);
        } else {
            finalizeScreenSwitch(screenKey);
        }
    }

    function finalizeScreenSwitch(screenKey) {
        Object.values(screens).forEach(screen => { if (screen) screen.classList.remove('active'); });
        const target = screens[screenKey];
        if (target) {
            target.classList.add('active');
            if (screenKey === 'intro') {
                mainContent.classList.remove('blurred-bg');
                mainHeader.classList.remove('blurred-bg');
                document.body.style.overflow = 'auto';
            } else {
                mainContent.classList.add('blurred-bg');
                mainHeader.classList.add('blurred-bg');
                document.body.style.overflow = 'hidden';
            }
        }
        window.scrollTo(0, 0);
    }

    function updateProgress() {
        if (!progressFill || !stepCounter) return;
        const progress = (state.currentStep / state.totalSteps) * 100;
        progressFill.style.width = `${progress}%`;
        stepCounter.textContent = `${state.currentStep} / ${state.totalSteps}`;
        if (prevBtn) {
            prevBtn.classList.remove('hidden');
            if (state.currentStep === 1) prevBtn.innerHTML = '<i data-lucide="x"></i> Bekor qilish';
            else prevBtn.innerHTML = '<i data-lucide="chevron-left"></i> Orqaga';
            if (window.lucide) lucide.createIcons();
        }
    }

    function goToStep(stepNumber) {
        steps.forEach(step => step.classList.remove('active'));
        const targetStep = document.querySelector(`.step[data-step="${stepNumber}"]`);
        if (targetStep) {
            targetStep.classList.add('active');
            state.currentStep = stepNumber;
            updateProgress();
        }
    }

    // Global Click Handler
    document.addEventListener('click', (e) => {
        const target = e.target;
        if (target.id === 'start-audit-btn' || target.closest('#start-audit-btn')) { showScreen('form'); updateProgress(); }
        if (target.id === 'prev-step-btn' || target.closest('#prev-step-btn')) { if (state.currentStep === 1) showScreen('intro'); else goToStep(state.currentStep - 1); }
        
        if (target.classList.contains('option-btn')) {
            const stepEl = target.closest('.step');
            const stepNum = parseInt(stepEl.dataset.step);
            const value = target.dataset.value;
            stepEl.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
            target.classList.add('selected');
            if (stepNum === 1) state.answers.isOwner = value;
            if (stepNum === 2) state.answers.hasCRM = value;
            if (stepNum === 3) state.answers.hasSalesDept = value;
            if (stepNum === 4) state.answers.socialMedia = value;
            if (stepNum === 6) state.answers.platform = value;
            setTimeout(() => { if (state.currentStep < state.totalSteps) goToStep(state.currentStep + 1); }, 300);
        }
        if (target.classList.contains('next-step')) { saveInputs(); goToStep(state.currentStep + 1); }
        if (target.classList.contains('finish-audit')) { saveInputs(); calculateAndDisplayResults(); }
        
        if (target.id === 'restart-audit-btn' || target.closest('#restart-audit-btn')) {
            state.currentStep = 1; resetInputs(); goToStep(1); showScreen('form');
        }
        if (target.id === 'go-home-btn' || target.closest('#go-home-btn')) {
            showScreen('intro');
        }
        if (target.id === 'send-telegram-btn' || target.closest('#send-telegram-btn')) {
            window.open(`https://t.me/share/url?url=${window.location.href}&text=Audit Natijalari`, '_blank');
        }
        if (target.id === 'download-pdf-btn' || target.closest('#download-pdf-btn')) { window.print(); }
    });

    // Outside Click Warning for Form
    screens.form.addEventListener('click', (e) => { if (e.target === screens.form) alert('Auditni yakunlang!'); });

    // Outside Click to Close Results
    screens.results.addEventListener('click', (e) => { if (e.target === screens.results) showScreen('intro'); });

    function saveInputs() {
        const nicheInput = document.getElementById('business-niche');
        const goalInput = document.getElementById('monthly-goal');
        const checkInput = document.getElementById('avg-check');
        const convInput = document.getElementById('conversion-rate');
        if (nicheInput) state.answers.niche = nicheInput.value;
        if (goalInput) state.answers.monthlyGoal = parseFloat(goalInput.value) || 10000;
        if (checkInput) state.answers.avgCheck = parseFloat(checkInput.value) || 60;
        if (convInput) state.answers.conversionRate = parseFloat(convInput.value) || 30;
    }

    function calculateAndDisplayResults() {
        try {
            const { monthlyGoal, avgCheck, conversionRate, hasCRM, hasSalesDept, socialMedia, platform } = state.answers;
            const customersNeeded = Math.ceil(monthlyGoal / (avgCheck || 1));
            const conversionDecimal = (conversionRate || 30) / 100;
            const leadsNeeded = Math.ceil(customersNeeded / (conversionDecimal || 0.1));

            let penaltyPercent = 0;
            let warnings = [];
            let recommendations = [];
            if (hasCRM === 'yoq') { penaltyPercent += 20; warnings.push("CRM yo'qligi sababli lidlarning 20% gacha yo'qotishingiz mumkin."); recommendations.push("AmoCRM yoki Bitrix24 tizimini o'rnating."); }
            if (hasSalesDept === 'yoq') { penaltyPercent += 20; warnings.push("Sotuv bo'limi yo'qligi sababli konversiya past bo'lishi ehtimoli yuqori."); recommendations.push("Lidlar 'kuyib' ketmasligi uchun alohida sotuv menejeri yollang."); }

            const benchmarks = { instagram: { min: 0.8, opt: 1.5 }, facebook: { min: 1.0, opt: 2.0 }, google: { min: 2.0, opt: 4.0 }, telegram: { min: 0.5, opt: 1.2 } };
            const bench = benchmarks[platform] || benchmarks.instagram;
            const multiplier = 1 + (penaltyPercent / 100);
            const minBudget = Math.ceil(leadsNeeded * bench.min * multiplier);
            const optBudget = Math.ceil(leadsNeeded * bench.opt * multiplier);

            document.getElementById('res-crm').textContent = hasCRM === 'ha' ? "✅ Ha" : "❌ Yo'q";
            document.getElementById('res-sales').textContent = hasSalesDept === 'ha' ? "✅ Ha" : "❌ Yo'q";
            document.getElementById('res-social').textContent = socialMedia === 'zor' ? "✅ Zo'r" : "⚠️ O'rtacha";
            const riskBadge = document.getElementById('res-risk');
            riskBadge.textContent = penaltyPercent >= 40 ? 'Yuqori' : (penaltyPercent >= 20 ? 'O\'rtacha' : 'Past');
            riskBadge.className = 'badge ' + (penaltyPercent >= 40 ? 'red' : (penaltyPercent >= 20 ? 'yellow' : 'green'));
            
            animateValue('res-goal', 0, monthlyGoal, 1000, '$');
            animateValue('res-avg-check', 0, avgCheck, 1000, '$');
            animateValue('res-customers', 0, customersNeeded, 1000);
            animateValue('res-leads', 0, leadsNeeded, 1000);
            document.getElementById('res-conv').textContent = conversionRate + '%';
            document.getElementById('res-platform').textContent = platform.toUpperCase();
            animateValue('res-min-budget', 0, minBudget, 1000, '$');
            animateValue('res-opt-budget', 0, optBudget, 1000, '$');
            document.getElementById('res-penalty').textContent = penaltyPercent + '%';
            document.getElementById('res-warnings').innerHTML = warnings.map(w => `<li>${w}</li>`).join('');
            document.getElementById('res-recommendations').innerHTML = recommendations.map(r => `<li>${r}</li>`).join('');
            document.getElementById('audit-date').textContent = new Date().toLocaleDateString('uz-UZ') + ' holatiga ko\'ra';
            
            showScreen('results');
        } catch (err) { console.error(err); }
    }

    function animateValue(id, start, end, duration, prefix = '') {
        const obj = document.getElementById(id); if (!obj) return;
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const value = Math.floor(progress * (end - start) + start);
            obj.innerHTML = prefix + value.toLocaleString();
            if (progress < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
    }

    function resetInputs() {
        document.querySelectorAll('input').forEach(input => input.value = '');
        document.querySelectorAll('.option-btn').forEach(btn => btn.classList.remove('selected'));
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const activeStep = document.querySelector('.step.active');
            if (activeStep) {
                const nextBtn = activeStep.querySelector('.next-step');
                const finishBtn = activeStep.querySelector('.finish-audit');
                if (nextBtn) nextBtn.click(); else if (finishBtn) finishBtn.click();
            }
        }
        if (e.key === 'Escape') {
            ['results', 'form'].forEach(key => {
                if (screens[key] && screens[key].classList.contains('active')) showScreen('intro');
            });
        }
    });

    updateProgress();
});
