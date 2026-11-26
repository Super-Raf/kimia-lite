// =========================================================================
// MODUL IKATAN KIMIA & STOIKIOMETRI (KURIKULUM SEKOLAH)
// =========================================================================

let currentBondQ = null;
let answeredBondQ = false;

let currentStoichQ = null;
let answeredStoichQ = false;

const bondStats = { score: 0, streak: 0, total: 0, correct: 0 };
const stoichStats = { score: 0, streak: 0, total: 0, correct: 0 };

// Sistem Shuffle-Bag Anti-Ulang
const _bsDecks = {};
function drawUniqueItem(deckKey, arr) {
    if (!arr || arr.length === 0) return null;
    if (!_bsDecks[deckKey] || _bsDecks[deckKey].length === 0) {
        const idxList = arr.map((_, i) => i);
        for (let i = idxList.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [idxList[i], idxList[j]] = [idxList[j], idxList[i]];
        }
        _bsDecks[deckKey] = idxList;
    }
    return arr[_bsDecks[deckKey].pop()];
}

function pickOne(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleArr(arr) {
    const c = [...arr];
    for (let i = c.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [c[i], c[j]] = [c[j], c[i]];
    }
    return c;
}

function fmtNum(n, dec = 2) {
    return Number(n.toFixed(dec)).toString().replace('.', ',');
}

function switchSubPanel(panelId, btn) {
    const parent = btn.closest('.quiz-container');
    parent.querySelectorAll('.sub-panel').forEach(p => p.classList.remove('active'));
    parent.querySelectorAll('.sub-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(panelId).classList.add('active');
    btn.classList.add('active');
}

function initIkatanStoikioSchool() {
    renderBondLab();
    generateBondQuestion();
    renderStoichLab();
    generateStoichQuestion();
}

// =========================================================================
// BAGIAN A: DATABASE & ENGINE IKATAN KIMIA (SMA)
// =========================================================================
const VSEPR_DB = [
    { formula: "BeCl₂", domain: "AX₂", pei: 2, peb: 0, shape: "Linear", angle: "180°", polar: "Nonpolar", note: "2 domain ikatan tanpa PEB saling tolak simetris 180° sehingga momen dipol saling meniadakan." },
    { formula: "CO₂", domain: "AX₂", pei: 2, peb: 0, shape: "Linear", angle: "180°", polar: "Nonpolar", note: "Ikatan rangkap C=O dihitung 1 domain; bentuk linear simetris membuat molekul nonpolar." },
    { formula: "BF₃", domain: "AX₃", pei: 3, peb: 0, shape: "Trigonal Planar", angle: "120°", polar: "Nonpolar", note: "3 pasangan elektron ikatan simetris pada satu bidang datar dengan sudut 120°." },
    { formula: "SO₂", domain: "AX₂E", pei: 2, peb: 1, shape: "Bentuk V (Bengkok)", angle: "< 120°", polar: "Polar", note: "1 PEB pada atom S menekan kedua ikatan S=O sehingga molekul asimetris dan polar." },
    { formula: "CH₄", domain: "AX₄", pei: 4, peb: 0, shape: "Tetrahedral", angle: "109,5°", polar: "Nonpolar", note: "4 domain ikatan identik mengarah ke sudut-sudut tetrahedron simetris." },
    { formula: "NH₃", domain: "AX₃E", pei: 3, peb: 1, shape: "Piramida Trigonal", angle: "107°", polar: "Polar", note: "1 PEB pada N menekan sudut H–N–H menjadi 107° karena tolakan PEB–PEI > PEI–PEI." },
    { formula: "H₂O", domain: "AX₂E₂", pei: 2, peb: 2, shape: "Bentuk V (Bengkok)", angle: "104,5°", polar: "Polar", note: "2 PEB pada atom O mempersempit sudut H–O–H menjadi 104,5°." },
    { formula: "PCl₅", domain: "AX₅", pei: 5, peb: 0, shape: "Bipiramida Trigonal", angle: "90° & 120°", polar: "Nonpolar", note: "3 atom Cl ekuatorial (120°) dan 2 atom Cl aksial (90°); simetris nonpolar." },
    { formula: "SF₄", domain: "AX₄E", pei: 4, peb: 1, shape: "Jungkat-Jungkit (Seesaw)", angle: "< 90° & < 120°", polar: "Polar", note: "1 PEB menempati posisi ekuatorial bipiramida trigonal untuk meminimalkan tolakan 90°." },
    { formula: "ClF₃", domain: "AX₃E₂", pei: 3, peb: 2, shape: "Bentuk T (T-Shaped)", angle: "< 90°", polar: "Polar", note: "2 PEB di posisi ekuatorial menyisakan 3 ikatan Cl–F membentuk huruf T." },
    { formula: "XeF₂", domain: "AX₂E₃", pei: 2, peb: 3, shape: "Linear", angle: "180°", polar: "Nonpolar", note: "Ketiga PEB di bidang ekuatorial (120°) membuat 2 atom F berada lurus di sumbu aksial 180° (Nonpolar)." },
    { formula: "SF₆", domain: "AX₆", pei: 6, peb: 0, shape: "Oktahedral", angle: "90°", polar: "Nonpolar", note: "6 ikatan S–F simetris di sumbu x, y, z dengan sudut 90°." },
    { formula: "BrF₅", domain: "AX₅E", pei: 5, peb: 1, shape: "Piramida Segiempat", angle: "< 90°", polar: "Polar", note: "1 PEB di salah satu puncak oktahedron mendorong 4 atom F basal sedikit ke atas." },
    { formula: "XeF₄", domain: "AX₄E₂", pei: 4, peb: 2, shape: "Segiempat Planar", angle: "90°", polar: "Nonpolar", note: "2 PEB berposisi berseberangan (180°) sehingga keempat ikatan Xe–F datar simetris (Nonpolar)." }
];

const SCHOOL_BOND_BANK = [
    {
        title: "Unsur ₁₂Mg (Golongan IIA) bereaksi dengan unsur ₁₇Cl (Golongan VIIA). Jenis ikatan dan rumus senyawa yang terbentuk adalah...",
        options: ["Ikatan ionik dengan rumus MgCl₂", "Ikatan kovalen nonpolar dengan rumus MgCl₂", "Ikatan ionik dengan rumus Mg₂Cl", "Ikatan kovalen koordinasi dengan rumus MgCl"],
        answer: 0,
        explanation: "Mg melepas 2 elektron (Mg²⁺) dan tiap Cl menangkap 1 elektron (Cl⁻). Serah terima elektron membentuk <strong>ikatan ionik MgCl₂</strong>."
    },
    {
        title: "Pada pembentukan ion amonium (NH₄⁺) dari NH₃ + H⁺ → NH₄⁺, terdapat ikatan kovalen koordinasi. Pasangan elektron pada ikatan tersebut berasal dari...",
        options: ["Pasangan elektron bebas (PEB) milik atom N pada NH₃", "Elektron valensi milik ion H⁺", "Penggunaan bersama 1 elektron N dan 1 elektron H⁺", "Transfer proton dari NH₃ ke ion H⁺"],
        answer: 0,
        explanation: "Ion H⁺ tidak memiliki elektron, sehingga atom N pada NH₃ menyumbangkan <strong>1 PEB-nya</strong> untuk dipakai bersama sebagai <strong>ikatan kovalen koordinasi</strong>."
    },
    {
        title: "Mengapa titik didih air (H₂O, Mᵣ = 18) jauh lebih tinggi (+100 °C) dibandingkan hidrogen sulfida (H₂S, Mᵣ = 34; titik didih -60 °C)?",
        options: ["Antarmolekul H₂O membentuk ikatan hidrogen yang kuat, sedangkan H₂S hanya gaya dipol-dipol lemah", "Ikatan kovalen O–H di dalam molekul H₂O lebih mudah putus saat dipanaskan", "Massa molekul relatif H₂O lebih besar daripada H₂S", "Molekul H₂S bersifat nonpolar sedangkan H₂O ionik"],
        answer: 0,
        explanation: "<strong>Ikatan hidrogen</strong> terbentuk ketika H terikat langsung pada unsur sangat elektronegatif berukuran kecil (<strong>F, O, atau N</strong>). Gaya tarik antarmolekul H₂O jauh lebih kuat daripada H₂S."
    },
    {
        title: "Urutan titik didih hidrida halogen (HF, HCl, HBr, HI) dari TERENDAH ke TERTINGGI yang tepat adalah...",
        options: ["HCl < HBr < HI < HF", "HF < HCl < HBr < HI", "HI < HBr < HCl < HF", "HCl < HF < HBr < HI"],
        answer: 0,
        explanation: "<strong>HF</strong> tertinggi karena memiliki <strong>ikatan hidrogen</strong>. Untuk HCl → HBr → HI, titik didih naik seiring bertambahnya Mᵣ dan kekuatan <strong>gaya dispersi London</strong>."
    },
    {
        title: "Pasangan molekul berikut yang memiliki ikatan kovalen POLAR, tetapi bentuk molekulnya simetris sehingga bersifat NONPOLAR adalah...",
        options: ["CCl₄ dan CO₂", "NH₃ dan H₂O", "HCl dan SO₂", "CHCl₃ dan PCl₃"],
        answer: 0,
        explanation: "<strong>CCl₄</strong> (tetrahedral) dan <strong>CO₂</strong> (linear) memiliki ikatan polar, namun resultan momen dipolnya = 0 karena simetris tanpa PEB pada atom pusat."
    },
    {
        title: "Kelompok senyawa berikut yang SELURUHNYA hanya mengandung ikatan kovalen adalah...",
        options: ["H₂O, CH₄, NH₃, CO₂", "NaCl, KBr, CaO, MgF₂", "NH₄Cl, Na₂SO₄, KNO₃, KOH", "BaCl₂, HCl, SO₃, PCl₃"],
        answer: 0,
        explanation: "<strong>H₂O, CH₄, NH₃, dan CO₂</strong> tersusun seluruhnya dari atom-atom nonlogam. Pengecoh seperti NH₄Cl dan Na₂SO₄ memiliki ikatan ionik antara kation dan anion poliatomiknya."
    },
    {
        title: "Suatu zat padat X memiliki titik leleh 801 °C, rapuh jika dipukul, dan dapat menghantarkan listrik dalam wujud lelehan maupun larutan. Jenis ikatan zat X adalah...",
        options: ["Ikatan ionik", "Ikatan kovalen nonpolar", "Ikatan logam", "Ikatan kovalen raksasa"],
        answer: 0,
        explanation: "Senyawa <strong>ionik</strong> memiliki titik leleh tinggi, rapuh akibat tolakan ion senama saat kisi bergeser, dan ion-ionnya bergerak bebas saat meleleh atau larut."
    },
    {
        title: "Logam bersifat dapat ditempa (tidak mudah patah saat dipukul) serta merupakan konduktor listrik yang baik karena...",
        options: ["Kation-kation logam dikelilingi oleh lautan elektron valensi yang terdelokalisasi bebas", "Terjadi serah terima elektron antaratom logam", "Pasangan elektron terikat kaku di antara dua inti logam", "Adanya ikatan hidrogen antaratom logam"],
        answer: 0,
        explanation: "Model <strong>lautan elektron</strong> pada ikatan logam memungkinkan lapisan kation bergeser tanpa memutus tarikan elektrostatik."
    },
    {
        title: "Di antara senyawa berikut: CH₄, C₂H₆, C₃H₈, dan C₄H₁₀, manakah yang memiliki titik didih paling tinggi dan mengapa?",
        options: ["C₄H₁₀, karena massa molekul relatif (Mᵣ) dan luas permukaannya paling besar sehingga gaya London paling kuat", "CH₄, karena molekulnya paling kecil dan simetris", "C₂H₆, karena memiliki ikatan hidrogen", "Keempatnya memiliki titik didih yang sama karena sama-sama nonpolar"],
        answer: 0,
        explanation: "Pada sesama senyawa nonpolar (alkana), gaya antarmolekul yang bekerja adalah <strong>gaya dispersi London</strong> yang makin kuat seiring bertambahnya Mᵣ dan panjang rantai karbon."
    },
    {
        title: "Jumlah pasangan elektron ikatan (PEI) dan pasangan elektron bebas (PEB) pada atom pusat molekul PCl₃ (Z P = 15, Z Cl = 17) berturut-turut adalah...",
        options: ["3 PEI dan 1 PEB", "3 PEI dan 0 PEB", "4 PEI dan 0 PEB", "2 PEI dan 2 PEB"],
        answer: 0,
        explanation: "Atom P (Golongan VA) memiliki 5 elektron valensi. Tiga elektron dipakai berikatan dengan 3 atom Cl (<strong>3 PEI</strong>), menyisakan 2 elektron sebagai <strong>1 PEB</strong>."
    }
];

function buildPredictBondQuestion() {
    const metals = ELEMENTS_DB.filter(e => [1, 2, 13].includes(e.col) && e.z >= 3 && e.z <= 56 && e.sym !== 'B');
    const nonmetals = ELEMENTS_DB.filter(e => [14, 15, 16, 17].includes(e.col) && e.z <= 53 && !['Si', 'Ge', 'As', 'Sb', 'Te'].includes(e.sym));

    if (Math.random() > 0.45) {
        const m = pickOne(metals);
        const nm = pickOne(nonmetals);
        const valM = m.col === 1 ? 1 : (m.col === 2 ? 2 : 3);
        const valNM = 18 - nm.col;
        const gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
        const g = gcd(valM, valNM);
        const subM = valNM / g;
        const subNM = valM / g;
        const formula = `${m.sym}${subM > 1 ? subM : ''}${nm.sym}${subNM > 1 ? subNM : ''}`;
        const wrong1 = `${m.sym}${subNM > 1 ? subNM : ''}${nm.sym}${subM > 1 ? subM : ''}`;

        const opts = shuffleArr([
            `Ikatan Ionik — Rumus ${formula}`,
            `Ikatan Kovalen Nonpolar — Rumus ${formula}`,
            `Ikatan Ionik — Rumus ${wrong1 === formula ? m.sym + '₂' + nm.sym + '₃' : wrong1}`,
            `Ikatan Logam — Rumus ${m.sym}${nm.sym}`
        ]);

        return {
            typeLabel: "PREDIKSI IKATAN & RUMUS SENYAWA",
            title: `Unsur logam <strong>${m.name} (${m.sym}, Gol. ${m.groupA})</strong> bereaksi dengan nonlogam <strong>${nm.name} (${nm.sym}, Gol. ${nm.groupA})</strong>. Jenis ikatan dan rumus senyawa yang terbentuk adalah...`,
            options: opts,
            answer: opts.indexOf(`Ikatan Ionik — Rumus ${formula}`),
            explanation: `<strong>${m.sym}</strong> melepas ${valM}e⁻ menjadi <strong>${m.sym}${valM > 1 ? valM : ''}⁺</strong>, sedangkan <strong>${nm.sym}</strong> menangkap ${valNM}e⁻ menjadi <strong>${nm.sym}${valNM > 1 ? valNM : ''}⁻</strong>. Muatan disilangkan menghasilkan senyawa ionik <strong>${formula}</strong>.`
        };
    } else {
        const nm1 = pickOne(nonmetals);
        let nm2 = pickOne(nonmetals);
        while (nm2.z === nm1.z) nm2 = pickOne(nonmetals);
        const diffEN = Math.abs(nm1.en - nm2.en).toFixed(2);
        const bondType = diffEN > 0.4 ? "Ikatan Kovalen Polar" : "Ikatan Kovalen Nonpolar";

        const opts = shuffleArr([
            `${bondType} (Δχ = ${diffEN})`,
            `${diffEN > 0.4 ? "Ikatan Kovalen Nonpolar" : "Ikatan Kovalen Polar"} (Δχ = ${diffEN})`,
            `Ikatan Ionik Murni (Δχ = ${diffEN})`,
            `Ikatan Logam Terdelokalisasi`
        ]);

        return {
            typeLabel: "KEPOLARAN IKATAN (Δχ)",
            title: `Dua atom nonlogam <strong>${nm1.sym} (χ = ${nm1.en})</strong> dan <strong>${nm2.sym} (χ = ${nm2.en})</strong> membentuk ikatan kovalen. Jenis ikatan antar kedua atom tersebut adalah...`,
            options: opts,
            answer: opts.indexOf(`${bondType} (Δχ = ${diffEN})`),
            explanation: `Selisih keelektronegatifan <strong>Δχ = |${nm1.en} − ${nm2.en}| = ${diffEN}</strong>. Karena keduanya sesama nonlogam dengan Δχ ${diffEN > 0.4 ? '> 0,4' : '≤ 0,4'}, ikatannya tergolong <strong>${bondType}</strong>.`
        };
    }
}

function buildVseprQuestion() {
    const target = drawUniqueItem('vsepr_school', VSEPR_DB);
    const askPolarity = Math.random() > 0.45;

    if (askPolarity) {
        const correct = `${target.shape} — Bersifat ${target.polar}`;
        const others = shuffleArr(VSEPR_DB.filter(v => v.shape !== target.shape)).slice(0, 2);
        const opts = shuffleArr([
            correct,
            `${target.shape} — Bersifat ${target.polar === 'Polar' ? 'Nonpolar' : 'Polar'}`,
            `${others[0].shape} — Bersifat ${others[0].polar}`,
            `${others[1].shape} — Bersifat ${others[1].polar}`
        ]);
        return {
            typeLabel: "GEOMETRI VSEPR & KEPOLARAN",
            title: `Tentukan bentuk molekul dan sifat kepolaran dari senyawa <strong>${target.formula}</strong> (domain: ${target.domain}):`,
            options: opts,
            answer: opts.indexOf(correct),
            explanation: `<strong>${target.formula}</strong> (${target.pei} PEI, ${target.peb} PEB) berbentuk <strong>${target.shape}</strong> (${target.angle}) dan bersifat <strong>${target.polar}</strong>.<br>${target.note}`
        };
    } else {
        const correct = `${target.shape} (Sudut ${target.angle})`;
        const distractors = shuffleArr(VSEPR_DB.filter(v => v.shape !== target.shape)).slice(0, 3).map(d =>
            `${d.shape} (Sudut ${d.angle})`
        );
        const opts = shuffleArr([correct, ...distractors]);
        return {
            typeLabel: "BENTUK MOLEKUL VSEPR",
            title: `Berdasarkan teori tolakan pasangan elektron (VSEPR), bentuk molekul dari <strong>${target.formula}</strong> adalah...`,
            options: opts,
            answer: opts.indexOf(correct),
            explanation: `<strong>${target.formula}</strong> memiliki notasi domain <strong>${target.domain}</strong> (${target.pei} PEI, ${target.peb} PEB) sehingga berbentuk <strong>${target.shape}</strong>.<br>${target.note}`
        };
    }
}

function generateBondQuestion() {
    answeredBondQ = false;
    document.getElementById('bond-exp-box').classList.add('hidden');
    document.getElementById('bond-extra-data').innerHTML = '';

    const mode = document.getElementById('bond-quiz-mode').value;
    const chosen = mode === 'mixed' ? pickOne(['predict_bond', 'vsepr', 'concept']) : mode;
    let q = null;

    if (chosen === 'predict_bond') {
        q = buildPredictBondQuestion();
    } else if (chosen === 'vsepr') {
        q = buildVseprQuestion();
    } else {
        const raw = drawUniqueItem('school_bond_deck', SCHOOL_BOND_BANK);
        const cStr = raw.options[raw.answer];
        const sh = shuffleArr(raw.options);
        q = {
            typeLabel: "KONSEP IKATAN & GAYA ANTARMOLEKUL",
            title: raw.title,
            options: sh,
            answer: sh.indexOf(cStr),
            explanation: raw.explanation
        };
    }

    currentBondQ = q;
    document.getElementById('bond-type-badge').innerText = q.typeLabel;
    document.getElementById('bond-q-title').innerHTML = q.title;

    const grid = document.getElementById('bond-options-grid');
    grid.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `<span class="opt-key">${letters[idx]}</span><span>${opt}</span>`;
        btn.onclick = () => submitBondAnswer(idx);
        grid.appendChild(btn);
    });
}

function submitBondAnswer(idx) {
    if (answeredBondQ || !currentBondQ) return;
    answeredBondQ = true;

    bondStats.total++;
    const btns = document.querySelectorAll('#bond-options-grid .option-btn');
    btns.forEach(b => b.disabled = true);

    const expBox = document.getElementById('bond-exp-box');
    const expStatus = document.getElementById('bond-exp-status');

    if (idx === currentBondQ.answer) {
        btns[idx].classList.add('correct');
        bondStats.score += 100 + bondStats.streak * 15;
        bondStats.streak++;
        bondStats.correct++;
        expBox.className = 'explanation-box';
        expStatus.innerText = "✓ Benar! (+100 Poin + Bonus Streak)";
    } else {
        btns[idx].classList.add('wrong');
        btns[currentBondQ.answer].classList.add('correct');
        bondStats.streak = 0;
        expBox.className = 'explanation-box wrong-exp';
        expStatus.innerText = "✗ Kurang Tepat — Simak Pembahasan:";
    }

    document.getElementById('bond-exp-text').innerHTML = currentBondQ.explanation;
    document.getElementById('bond-score-val').innerText = bondStats.score;
    document.getElementById('bond-streak-val').innerText = `${bondStats.streak} 🔥`;
    document.getElementById('bond-total-val').innerText = bondStats.total;
    document.getElementById('bond-acc-val').innerText = `${Math.round((bondStats.correct / bondStats.total) * 100)}%`;
}

function renderBondLab() {
    document.getElementById('bond-lab-content').innerHTML = `
        <h3>Kalkulator Kepolaran Ikatan (Δχ) & Tabel VSEPR</h3>
        <p>Masukkan nilai keelektronegatifan dua atom nonlogam (bisa dicek di Tab Tabel Periodik) untuk mengecek kepolaran ikatannya:</p>
        <div class="calc-grid">
            <div class="setting-group"><label>Keelektronegatifan Atom A (χ₁)</label><input type="number" step="0.01" id="en1-in" class="calc-input" value="2.20" oninput="calcDeltaEN()"></div>
            <div class="setting-group"><label>Keelektronegatifan Atom B (χ₂)</label><input type="number" step="0.01" id="en2-in" class="calc-input" value="3.16" oninput="calcDeltaEN()"></div>
        </div>
        <div id="en-calc-out" class="calc-result">Selisih Δχ = <strong>0,96</strong> → <strong>Ikatan Kovalen Polar</strong> (contoh: H–Cl).</div>

        <h4>Ringkasan Bentuk Molekul VSEPR (Kurikulum SMA):</h4>
        <table class="ie-table">
            <thead><tr><th>Domain</th><th>PEI</th><th>PEB</th><th>Bentuk Molekul</th><th>Sudut</th><th>Kepolaran</th><th>Contoh</th></tr></thead>
            <tbody>
                <tr><td>AX₂</td><td>2</td><td>0</td><td>Linear</td><td>180°</td><td>Nonpolar</td><td>BeCl₂, CO₂</td></tr>
                <tr><td>AX₃</td><td>3</td><td>0</td><td>Trigonal Planar</td><td>120°</td><td>Nonpolar</td><td>BF₃, SO₃</td></tr>
                <tr><td>AX₂E</td><td>2</td><td>1</td><td>Bentuk V</td><td>&lt;120°</td><td>Polar</td><td>SO₂, O₃</td></tr>
                <tr><td>AX₄</td><td>4</td><td>0</td><td>Tetrahedral</td><td>109,5°</td><td>Nonpolar</td><td>CH₄, CCl₄</td></tr>
                <tr><td>AX₃E</td><td>3</td><td>1</td><td>Piramida Trigonal</td><td>107°</td><td>Polar</td><td>NH₃, PCl₃</td></tr>
                <tr><td>AX₂E₂</td><td>2</td><td>2</td><td>Bentuk V</td><td>104,5°</td><td>Polar</td><td>H₂O, OF₂</td></tr>
                <tr><td>AX₅</td><td>5</td><td>0</td><td>Bipiramida Trigonal</td><td>90° &amp; 120°</td><td>Nonpolar</td><td>PCl₅</td></tr>
                <tr><td>AX₄E</td><td>4</td><td>1</td><td>Jungkat-Jungkit</td><td>&lt;90° &amp; &lt;120°</td><td>Polar</td><td>SF₄</td></tr>
                <tr><td>AX₃E₂</td><td>3</td><td>2</td><td>Bentuk T</td><td>&lt;90°</td><td>Polar</td><td>ClF₃</td></tr>
                <tr><td>AX₂E₃</td><td>2</td><td>3</td><td>Linear</td><td>180°</td><td>Nonpolar</td><td>XeF₂</td></tr>
                <tr><td>AX₆</td><td>6</td><td>0</td><td>Oktahedral</td><td>90°</td><td>Nonpolar</td><td>SF₆</td></tr>
                <tr><td>AX₅E</td><td>5</td><td>1</td><td>Piramida Segiempat</td><td>&lt;90°</td><td>Polar</td><td>BrF₅</td></tr>
                <tr><td>AX₄E₂</td><td>4</td><td>2</td><td>Segiempat Planar</td><td>90°</td><td>Nonpolar</td><td>XeF₄</td></tr>
            </tbody>
        </table>
    `;
}

function calcDeltaEN() {
    const e1 = parseFloat(document.getElementById('en1-in').value) || 0;
    const e2 = parseFloat(document.getElementById('en2-in').value) || 0;
    const d = Math.abs(e1 - e2);
    let label = "Ikatan Kovalen Nonpolar (tarikan elektron seimbang)";
    if (d > 1.7) label = "Sangat Polar / Cenderung Ionik (jika melibatkan unsur logam)";
    else if (d > 0.4) label = "Ikatan Kovalen Polar (terjadi dipol parsial δ⁺ dan δ⁻)";
    document.getElementById('en-calc-out').innerHTML = `Selisih Δχ = <strong>${fmtNum(d, 2)}</strong> → <strong>${label}</strong>.`;
}

// =========================================================================
// BAGIAN B: GENERATOR HITUNGAN STOIKIOMETRI (SMA)
// =========================================================================
function buildSchoolMolBasic() {
    const subs = [
        { name: "CaCO₃", mr: 100, arText: "Ca=40, C=12, O=16" },
        { name: "NaOH", mr: 40, arText: "Na=23, O=16, H=1" },
        { name: "H₂SO₄", mr: 98, arText: "H=1, S=32, O=16" },
        { name: "CO(NH₂)₂ (Urea)", mr: 60, arText: "C=12, O=16, N=14, H=1" },
        { name: "C₆H₁₂O₆ (Glukosa)", mr: 180, arText: "C=12, H=1, O=16" },
        { name: "CO₂", mr: 44, arText: "C=12, O=16" }
    ];
    const s = pickOne(subs);
    const mol = pickOne([0.1, 0.2, 0.25, 0.4, 0.5, 1.5, 2.0]);
    const mass = mol * s.mr;
    const volSTP = mol * 22.4;

    if (s.name === "CO₂" && Math.random() > 0.4) {
        const correct = `${fmtNum(volSTP, 2)} liter`;
        const opts = shuffleArr([correct, `${fmtNum(mol * 24, 2)} liter`, `${fmtNum(volSTP * 2, 2)} liter`, `${fmtNum(volSTP / 2, 2)} liter`]);
        return {
            typeLabel: "KONVERSI MOL ↔ VOLUME STP",
            arInfo: `Diketahui: Aᵣ ${s.arText} | Vₘ (STP) = 22,4 L/mol`,
            title: `Sebanyak <strong>${fmtNum(mass, 1)} gram</strong> gas CO₂ diukur pada keadaan standar (STP: 0 °C, 1 atm). Volume gas tersebut adalah...`,
            options: opts,
            answer: opts.indexOf(correct),
            explanation: `1. Mᵣ CO₂ = 44 g/mol.<br>2. n = ${fmtNum(mass, 1)} / 44 = <strong>${fmtNum(mol, 2)} mol</strong>.<br>3. V_STP = ${fmtNum(mol, 2)} × 22,4 = <strong>${correct}</strong>.`
        };
    } else {
        const correct = `${fmtNum(mass, 1)} gram`;
        const opts = shuffleArr([correct, `${fmtNum(mass * 2, 1)} gram`, `${fmtNum(s.mr / mol, 1)} gram`, `${fmtNum(mass / 2, 1)} gram`]);
        return {
            typeLabel: "KONVERSI MOL ↔ MASSA",
            arInfo: `Diketahui: Aᵣ ${s.arText}`,
            title: `Berapakah massa dari <strong>${fmtNum(mol, 2)} mol</strong> senyawa <strong>${s.name}</strong>?`,
            options: opts,
            answer: opts.indexOf(correct),
            explanation: `1. Mᵣ ${s.name} = <strong>${s.mr} g/mol</strong>.<br>2. Massa = n × Mᵣ = ${fmtNum(mol, 2)} × ${s.mr} = <strong>${correct}</strong>.`
        };
    }
}

function buildSchoolPercentComp() {
    const items = [
        { name: "Urea, CO(NH₂)₂", mr: 60, el: "Nitrogen (N)", elMass: 28, arText: "C=12, O=16, N=14, H=1" },
        { name: "Kalsium karbonat, CaCO₃", mr: 100, el: "Kalsium (Ca)", elMass: 40, arText: "Ca=40, C=12, O=16" },
        { name: "Amonium sulfat, (NH₄)₂SO₄", mr: 132, el: "Nitrogen (N)", elMass: 28, arText: "N=14, H=1, S=32, O=16" },
        { name: "Magnesium oksida, MgO", mr: 40, el: "Magnesium (Mg)", elMass: 24, arText: "Mg=24, O=16" },
        { name: "Besi(III) oksida, Fe₂O₃", mr: 160, el: "Besi (Fe)", elMass: 112, arText: "Fe=56, O=16" }
    ];
    const it = pickOne(items);
    const pct = (it.elMass / it.mr) * 100;
    const correct = `${fmtNum(pct, 2)}%`;
    const opts = shuffleArr([correct, `${fmtNum((it.elMass / 2) / it.mr * 100, 2)}%`, `${fmtNum(100 - pct, 2)}%`, `${fmtNum(pct * 1.25, 2)}%`]);
    return {
        typeLabel: "KADAR UNSUR DALAM SENYAWA",
        arInfo: `Diketahui: Aᵣ ${it.arText}`,
        title: `Persentase massa unsur <strong>${it.el}</strong> di dalam senyawa murni <strong>${it.name}</strong> adalah...`,
        options: opts,
        answer: opts.indexOf(correct),
        explanation: `Kadar (%) = (Massa ${it.el} / Mᵣ ${it.name}) × 100% = (${it.elMass} / ${it.mr}) × 100% = <strong>${correct}</strong>.`
    };
}

function buildSchoolEmpirical() {
    const cases = [
        { pC: 40, pH: 6.67, pO: 53.33, re: "CH₂O", mrRE: 30, mult: pickOne([2, 3, 6]), arText: "C=12, H=1, O=16" },
        { pC: 80, pH: 20, pO: 0, re: "CH₃", mrRE: 15, mult: 2, arText: "C=12, H=1" },
        { pC: 85.7, pH: 14.3, pO: 0, re: "CH₂", mrRE: 14, mult: pickOne([2, 3, 4]), arText: "C=12, H=1" }
    ];
    const c = pickOne(cases);
    const mrTotal = c.mrRE * c.mult;
    const rmMap = {
        "CH₂O_2": "C₂H₄O₂", "CH₂O_3": "C₃H₆O₃", "CH₂O_6": "C₆H₁₂O₆",
        "CH₃_2": "C₂H₆", "CH₂_2": "C₂H₄", "CH₂_3": "C₃H₆", "CH₂_4": "C₄H₈"
    };
    const rm = rmMap[`${c.re}_${c.mult}`];
    const compStr = c.pO > 0 ? `<strong>${c.pC}% C</strong>, <strong>${c.pH}% H</strong>, dan <strong>${c.pO}% O</strong>` : `<strong>${c.pC}% C</strong> dan <strong>${c.pH}% H</strong>`;
    const correct = `RE = ${c.re} | RM = ${rm}`;
    const opts = shuffleArr([correct, `RE = ${c.re} | RM = ${c.re}`, `RE = ${rm} | RM = ${c.re}`, `RE = C₂H₂O | RM = C₄H₄O₂`]);

    return {
        typeLabel: "RUMUS EMPIRIS & RUMUS MOLEKUL",
        arInfo: `Diketahui: Aᵣ ${c.arText}`,
        title: `Senyawa karbon mengandung ${compStr} dengan Mᵣ = <strong>${mrTotal}</strong>. Tentukan Rumus Empiris (RE) dan Rumus Molekul (RM):`,
        options: opts,
        answer: opts.indexOf(correct),
        explanation: `Perbandingan mol unsur menghasilkan RE = <strong>${c.re}</strong> (Mᵣ = ${c.mrRE}). Faktor n = ${mrTotal} / ${c.mrRE} = ${c.mult} → RM = <strong>${rm}</strong>.`
    };
}

function buildSchoolLimiting() {
    const molMg = pickOne([0.1, 0.2, 0.3, 0.4]);
    const molHCl = pickOne([0.2, 0.3, 0.4, 0.5, 0.6]);
    const massMg = molMg * 24;
    const ratioMg = molMg / 1;
    const ratioHCl = molHCl / 2;
    const limiting = ratioHCl < ratioMg ? "HCl" : "Mg";
    const molH2 = Math.min(ratioMg, ratioHCl);
    const volH2 = molH2 * 22.4;

    const correct = `Pembatas: ${limiting} | Volume H₂ = ${fmtNum(volH2, 2)} L`;
    const opts = shuffleArr([
        correct,
        `Pembatas: ${limiting === 'HCl' ? 'Mg' : 'HCl'} | Volume H₂ = ${fmtNum(Math.max(ratioMg, ratioHCl) * 22.4, 2)} L`,
        `Pembatas: ${limiting} | Volume H₂ = ${fmtNum(volH2 * 2, 2)} L`,
        `Keduanya habis | Volume H₂ = ${fmtNum((molMg + molHCl) * 22.4, 2)} L`
    ]);

    return {
        typeLabel: "PEREAKSI PEMBATAS",
        arInfo: "Diketahui: Aᵣ Mg = 24 | Vₘ (STP) = 22,4 L/mol",
        title: `Sebanyak <strong>${fmtNum(massMg, 1)} g</strong> Mg direaksikan dengan <strong>${fmtNum(molHCl, 1)} mol</strong> HCl:<br><code>Mg(s) + 2HCl(aq) → MgCl₂(aq) + H₂(g)</code><br>Tentukan pereaksi pembatas dan volume gas H₂ (STP):`,
        options: opts,
        answer: opts.indexOf(correct),
        explanation: `n(Mg) = ${fmtNum(molMg, 2)} mol (÷1 = ${fmtNum(ratioMg, 2)}); n(HCl) = ${fmtNum(molHCl, 2)} mol (÷2 = ${fmtNum(ratioHCl, 2)}). Hasil bagi terkecil menentukan pembatas: <strong>${limiting}</strong> → V(H₂) = ${fmtNum(molH2, 2)} × 22,4 = <strong>${fmtNum(volH2, 2)} L</strong>.`
    };
}

function buildSchoolMolarityMix() {
    if (Math.random() > 0.45) {
        const v1 = pickOne([100, 150, 200]);
        const m1 = pickOne([0.2, 0.4, 0.5]);
        const v2 = pickOne([100, 200, 300]);
        const m2 = pickOne([0.1, 0.3, 0.6]);
        const mCamp = (v1 * m1 + v2 * m2) / (v1 + v2);
        const correct = `${fmtNum(mCamp, 3)} M`;
        const opts = shuffleArr([correct, `${fmtNum((m1 + m2) / 2, 3)} M`, `${fmtNum(m1 + m2, 3)} M`, `${fmtNum((v1 * m1 + v2 * m2) / 1000, 3)} M`]);
        return {
            typeLabel: "PENCAMPURAN LARUTAN",
            arInfo: "Rumus: M_camp = (V₁·M₁ + V₂·M₂) / (V₁ + V₂)",
            title: `Sebanyak <strong>${v1} mL</strong> H₂SO₄ <strong>${fmtNum(m1, 1)} M</strong> dicampurkan dengan <strong>${v2} mL</strong> H₂SO₄ <strong>${fmtNum(m2, 1)} M</strong>. Molaritas campurannya adalah...`,
            options: opts,
            answer: opts.indexOf(correct),
            explanation: `M_camp = (${v1}×${fmtNum(m1, 1)} + ${v2}×${fmtNum(m2, 1)}) / (${v1} + ${v2}) = <strong>${correct}</strong>.`
        };
    } else {
        const v1 = pickOne([50, 100, 200]);
        const m1 = pickOne([0.6, 0.8, 1.0]);
        const vAir = pickOne([100, 150, 300]);
        const v2 = v1 + vAir;
        const m2 = (v1 * m1) / v2;
        const correct = `${fmtNum(m2, 3)} M`;
        const opts = shuffleArr([correct, `${fmtNum((v1 * m1) / vAir, 3)} M`, `${fmtNum(m1 / 2, 3)} M`, `${fmtNum((v2 * m1) / v1, 3)} M`]);
        return {
            typeLabel: "PENGENCERAN LARUTAN",
            arInfo: "Rumus: V₁ · M₁ = V₂ · M₂",
            title: `Sebanyak <strong>${v1} mL</strong> HCl <strong>${fmtNum(m1, 1)} M</strong> diencerkan dengan menambahkan <strong>${vAir} mL</strong> air. Konsentrasi akhir larutan adalah...`,
            options: opts,
            answer: opts.indexOf(correct),
            explanation: `V₂ = ${v1} + ${vAir} = ${v2} mL. Maka M₂ = (${v1} × ${fmtNum(m1, 1)}) / ${v2} = <strong>${correct}</strong>.`
        };
    }
}

function generateStoichQuestion() {
    answeredStoichQ = false;
    document.getElementById('stoich-exp-box').classList.add('hidden');
    document.getElementById('stoich-extra-data').innerHTML = '';

    const mode = document.getElementById('stoich-quiz-mode').value;
    const chosen = mode === 'mixed' ? pickOne(['mol_basic', 'percent_comp', 'empirical_basic', 'limiting_basic', 'molarity_mix']) : mode;
    let q = null;

    if (chosen === 'mol_basic') q = buildSchoolMolBasic();
    else if (chosen === 'percent_comp') q = buildSchoolPercentComp();
    else if (chosen === 'empirical_basic') q = buildSchoolEmpirical();
    else if (chosen === 'limiting_basic') q = buildSchoolLimiting();
    else q = buildSchoolMolarityMix();

    currentStoichQ = q;
    document.getElementById('stoich-type-badge').innerText = q.typeLabel;
    document.getElementById('stoich-ar-strip').innerText = q.arInfo;
    document.getElementById('stoich-q-title').innerHTML = q.title;

    const grid = document.getElementById('stoich-options-grid');
    grid.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `<span class="opt-key">${letters[idx]}</span><span>${opt}</span>`;
        btn.onclick = () => submitStoichAnswer(idx);
        grid.appendChild(btn);
    });
}

function submitStoichAnswer(idx) {
    if (answeredStoichQ || !currentStoichQ) return;
    answeredStoichQ = true;

    stoichStats.total++;
    const btns = document.querySelectorAll('#stoich-options-grid .option-btn');
    btns.forEach(b => b.disabled = true);

    const expBox = document.getElementById('stoich-exp-box');
    const expStatus = document.getElementById('stoich-exp-status');

    if (idx === currentStoichQ.answer) {
        btns[idx].classList.add('correct');
        stoichStats.score += 100 + stoichStats.streak * 15;
        stoichStats.streak++;
        stoichStats.correct++;
        expBox.className = 'explanation-box';
        expStatus.innerText = "✓ Perhitungan Tepat! (+100 Poin + Bonus Streak)";
    } else {
        btns[idx].classList.add('wrong');
        btns[currentStoichQ.answer].classList.add('correct');
        stoichStats.streak = 0;
        expBox.className = 'explanation-box wrong-exp';
        expStatus.innerText = "✗ Kurang Tepat — Ikuti Langkah Penyelesaian:";
    }

    document.getElementById('stoich-exp-text').innerHTML = currentStoichQ.explanation;
    document.getElementById('stoich-score-val').innerText = stoichStats.score;
    document.getElementById('stoich-streak-val').innerText = `${stoichStats.streak} 🔥`;
    document.getElementById('stoich-total-val').innerText = stoichStats.total;
    document.getElementById('stoich-acc-val').innerText = `${Math.round((stoichStats.correct / stoichStats.total) * 100)}%`;
}

function renderStoichLab() {
    document.getElementById('stoich-lab-content').innerHTML = `
        <h3>Kalkulator Jembatan Mol (Kurikulum SMA)</h3>
        <p>Masukkan massa zat dan Mᵣ atau Aᵣ zat untuk menghitung otomatis mol, volume gas STP/RTP, dan jumlah partikel:</p>
        <div class="calc-grid">
            <div class="setting-group"><label>Massa Zat (gram)</label><input type="number" step="any" id="sc-mass" class="calc-input" value="11" oninput="calcSchoolMol()"></div>
            <div class="setting-group"><label>Mᵣ atau Aᵣ Zat (g/mol)</label><input type="number" step="any" id="sc-mr" class="calc-input" value="44" oninput="calcSchoolMol()"></div>
        </div>
        <div id="sc-mol-out" class="calc-result">
            • Jumlah Mol (n) = <strong>0,25 mol</strong><br>
            • Volume Gas STP (0 °C, 1 atm) = <strong>5,60 L</strong> | Volume RTP (25 °C, 1 atm) = <strong>6,00 L</strong><br>
            • Jumlah Partikel = <strong>1,505 × 10²³ partikel</strong>
        </div>

        <h4>Ringkasan Rumus Jembatan Mol:</h4>
        <p>• <strong>n</strong> = massa (g) / Mᵣ<br>
        • <strong>n</strong> = V_STP (L) / 22,4 = V_RTP (L) / 24,0<br>
        • <strong>n</strong> = Molaritas (M) × Volume Larutan (L)<br>
        • <strong>n</strong> = Jumlah Partikel / (6,02 × 10²³)</p>
    `;
}

function calcSchoolMol() {
    const m = parseFloat(document.getElementById('sc-mass').value) || 0;
    const mr = parseFloat(document.getElementById('sc-mr').value) || 1;
    const n = m / mr;
    const vStp = n * 22.4;
    const vRtp = n * 24.0;
    const part = (n * 6.02).toFixed(3);
    document.getElementById('sc-mol-out').innerHTML = `
        • Jumlah Mol (n) = <strong>${fmtNum(n, 4)} mol</strong><br>
        • Volume Gas STP (0 °C, 1 atm) = <strong>${fmtNum(vStp, 2)} L</strong> | Volume RTP (25 °C, 1 atm) = <strong>${fmtNum(vRtp, 2)} L</strong><br>
        • Jumlah Partikel = <strong>${part.replace('.', ',')} × 10²³ partikel</strong>
    `;
}