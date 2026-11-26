// =========================================================================
// 1. STATE UTAMA (KHUSUS KURIKULUM SEKOLAH / GOLONGAN IA - VIIIA)
// =========================================================================
let schoolLayout = 'dimmed'; // 'dimmed' (18 kolom) atau 'compact' (8 kolom IA-VIIIA)
let currentHeatmap = 'category';

const schoolStats = { score: 0, streak: 0, total: 0, correct: 0 };
let currentQuestion = null;
let answeredCurrent = false;

const ptable = document.getElementById('ptable');
const modal = document.getElementById('modal');

// Sistem Shuffle-Bag Anti-Ulang
const _spuDecks = {};
function drawUniqueSpu(deckKey, arr) {
    if (!arr || arr.length === 0) return null;
    if (!_spuDecks[deckKey] || _spuDecks[deckKey].length === 0) {
        const idxList = arr.map((_, i) => i);
        for (let i = idxList.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [idxList[i], idxList[j]] = [idxList[j], idxList[i]];
        }
        _spuDecks[deckKey] = idxList;
    }
    return arr[_spuDecks[deckKey].pop()];
}

const TREND_INFO = {
    category: "<strong>Tabel Periodik Golongan Utama (IA–VIIIA):</strong> Klik unsur mana saja yang aktif untuk melihat konfigurasi elektron, golongan/periode, dan sifat periodiknya.",
    radius: "<strong>Jari-Jari Atom (pm):</strong> Dalam 1 periode (kiri → kanan) <em>mengecil</em> karena tarikan inti bertambah. Dalam 1 golongan (atas → bawah) <em>membesar</em> karena jumlah kulit bertambah.",
    ie: "<strong>Energi Ionisasi ke-1 (kJ/mol):</strong> Energi minimum untuk melepas 1 elektron terluar. Umumnya naik dari kiri ke kanan dan dari bawah ke atas.",
    ea: "<strong>Afinitas Elektron (kJ/mol dilepaskan):</strong> Energi yang dilepaskan atom netral saat menangkap elektron. Paling besar pada unsur nonlogam Golongan VIIA (Halogen).",
    en: "<strong>Keelektronegatifan (Skala Pauling):</strong> Kecenderungan menarik pasangan elektron ikatan. Tertinggi pada <strong>Fluorin (F = 3,98)</strong> di kanan atas dan terendah pada logam alkali di kiri bawah."
};

function setSchoolLayout(layout) {
    schoolLayout = layout;
    document.getElementById('btn-layout-full').classList.toggle('active', layout === 'dimmed');
    document.getElementById('btn-layout-compact').classList.toggle('active', layout === 'compact');
    renderPeriodicTable();
}

function setHeatmapMode(mode, btn) {
    currentHeatmap = mode;
    document.querySelectorAll('.hm-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('trend-banner').innerHTML = TREND_INFO[currentHeatmap];
    renderPeriodicTable();
}

// =========================================================================
// 2. RENDER TABEL PERIODIK (GOLONGAN A)
// =========================================================================
function getHeatmapColor(mode, el) {
    if (mode === 'category') return null;
    const val = el[mode];
    if (val === null || val === undefined) return "#374151";

    let ratio = 0;
    if (mode === 'radius') ratio = Math.min(1, Math.max(0, (val - 30) / (300 - 30)));
    if (mode === 'ie') ratio = Math.min(1, Math.max(0, (val - 370) / (2380 - 370)));
    if (mode === 'ea') ratio = Math.min(1, Math.max(0, (val + 120) / (350 + 120)));
    if (mode === 'en') ratio = Math.min(1, Math.max(0, (val - 0.7) / (4.0 - 0.7)));

    const hue = Math.round((1 - ratio) * 210);
    return `hsl(${hue}, 88%, 68%)`;
}

function createElementCell(elData, gridRow, gridCol, isLocked) {
    const cell = document.createElement('div');
    cell.className = `element ${currentHeatmap === 'category' ? elData.cat : ''} ${isLocked ? 'locked-el' : ''}`;
    cell.style.gridRow = gridRow;
    cell.style.gridColumn = gridCol;

    if (currentHeatmap !== 'category' && !isLocked) {
        const bg = getHeatmapColor(currentHeatmap, elData);
        cell.style.backgroundColor = bg;
        if (bg === "#374151") cell.style.color = "#9ca3af";
    }

    const groupTag = elData.groupA ? elData.groupA : '';
    let bottomHTML = `<div class="el-name">${elData.name}</div>`;
    if (currentHeatmap !== 'category' && !isLocked) {
        const rawVal = elData[currentHeatmap];
        const dispVal = (rawVal === null || rawVal === undefined) ? 'N/A' : rawVal;
        bottomHTML = `<div class="el-val">${dispVal}</div>`;
    }

    cell.innerHTML = `
        <div class="el-top"><span>${elData.z}</span><span>${groupTag}</span></div>
        <div class="el-sym">${elData.sym}</div>
        ${bottomHTML}
    `;

    if (!isLocked) {
        cell.onclick = () => openElementModal(elData);
    }
    return cell;
}

function renderPeriodicTable() {
    ptable.innerHTML = '';

    if (schoolLayout === 'compact') {
        ptable.className = 'periodic-table compact-8';
        const colMap = { 1: 1, 2: 2, 13: 3, 14: 4, 15: 5, 16: 6, 17: 7, 18: 8 };
        const headers = ["IA", "IIA", "IIIA", "IVA", "VA", "VIA", "VIIA", "VIIIA"];

        headers.forEach((h, idx) => {
            const hd = document.createElement('div');
            hd.className = 'group-header';
            hd.style.gridRow = 1;
            hd.style.gridColumn = idx + 1;
            hd.innerText = h;
            ptable.appendChild(hd);
        });

        ELEMENTS_DB.filter(e => e.groupA !== null).forEach(elData => {
            const c = colMap[elData.col];
            const r = elData.row + 1;
            ptable.appendChild(createElementCell(elData, r, c, false));
        });
        return;
    }

    ptable.className = 'periodic-table';
    for (let r = 1; r <= 10; r++) {
        for (let c = 1; c <= 18; c++) {
            if (r === 6 && c === 3) {
                const m = document.createElement('div');
                m.className = 'gap-marker locked-el';
                m.style.gridRow = r; m.style.gridColumn = c;
                m.innerHTML = '57–71<br>La–Lu';
                ptable.appendChild(m);
                continue;
            }
            if (r === 7 && c === 3) {
                const m = document.createElement('div');
                m.className = 'gap-marker locked-el';
                m.style.gridRow = r; m.style.gridColumn = c;
                m.innerHTML = '89–103<br>Ac–Lr';
                ptable.appendChild(m);
                continue;
            }
            if (r === 8) continue;

            const elData = ELEMENTS_DB.find(e => e.row === r && e.col === c);
            if (elData) {
                const isLocked = elData.groupA === null;
                ptable.appendChild(createElementCell(elData, r, c, isLocked));
            }
        }
    }
}

function openElementModal(el) {
    document.getElementById('m-z').innerText = el.z;
    document.getElementById('m-sym').innerText = el.sym;
    document.getElementById('m-name').innerText = el.name;
    document.getElementById('m-group').innerText = `Golongan ${el.groupA} • Periode ${el.row}`;
    document.getElementById('m-cat').innerText = `Kategori: ${el.cat.replace('-', ' ').toUpperCase()}`;
    document.getElementById('m-config').innerText = el.config;

    document.getElementById('m-radius').innerText = el.radius ? `${el.radius} pm` : 'Tidak tersedia';
    document.getElementById('m-ie').innerText = el.ie ? `${el.ie} kJ/mol` : 'Tidak tersedia';
    document.getElementById('m-ea').innerText = (el.ea !== null) ? `${el.ea} kJ/mol` : 'Tidak tersedia';
    document.getElementById('m-en').innerText = (el.en !== null) ? `${el.en} (Pauling)` : 'Tidak terdefinisi';

    document.getElementById('m-desc').innerText = el.desc;
    document.getElementById('m-use').innerText = el.use;

    const mBox = document.getElementById('m-box');
    mBox.innerText = el.sym;
    mBox.className = `m-box ${el.cat}`;
    modal.style.display = 'flex';
}

document.getElementById('close-modal').onclick = () => modal.style.display = 'none';
window.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };

function switchView(viewId, btn) {
    document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    btn.classList.add('active');
}

// =========================================================================
// 3. BANK SOAL KONSEP & GENERATOR SPU (KHUSUS GOLONGAN A)
// =========================================================================
const SCHOOL_CONCEPT_BANK = [
    {
        topic: "radius",
        title: "Dalam satu periode dari kiri ke kanan (misalnya ₁₁Na ke ₁₇Cl), jari-jari atom semakin mengecil karena...",
        options: [
            "Jumlah kulit elektron tetap sama, sementara jumlah proton di inti bertambah sehingga tarikan inti ke elektron terluar makin kuat",
            "Jumlah kulit elektron berkurang dari kiri ke kanan",
            "Tolakan antar-elektron di kulit terluar menyusutkan awan elektron",
            "Massa atom relatif berkurang dari kiri ke kanan"
        ],
        answer: 0,
        explanation: "Unsur-unsur seperiode memiliki <strong>jumlah kulit elektron yang sama</strong>. Bertambahnya proton memperbesar tarikan inti terhadap elektron valensi sehingga atom menyusut."
    },
    {
        topic: "radius",
        title: "Dalam satu golongan dari atas ke bawah (Li → Na → K → Rb), jari-jari atom semakin membesar karena...",
        options: [
            "Bertambahnya jumlah kulit elektron utama sehingga jarak elektron valensi ke inti makin jauh",
            "Jumlah proton di dalam inti atom berkurang",
            "Energi ionisasi bertambah dari atas ke bawah",
            "Elektron valensi berpindah ke orbital d dan f"
        ],
        answer: 0,
        explanation: "Setiap turun satu periode dalam satu golongan, atom menambah <strong>satu kulit elektron baru</strong> yang lebih jauh dari inti."
    },
    {
        topic: "ie",
        title: "Unsur manakah di antara berikut yang paling mudah melepaskan elektron valensinya membentuk ion positif (+1)?",
        options: ["Sesium (₅₅Cs)", "Kalium (₁₉K)", "Natrium (₁₁Na)", "Litium (₃Li)"],
        answer: 0,
        explanation: "<strong>Sesium (Cs)</strong> berada di bagian bawah Golongan IA dengan jari-jari terbesar sehingga elektron 6s¹ terikat paling lemah (IE₁ = 376 kJ/mol)."
    },
    {
        topic: "ea",
        title: "Mengapa unsur-unsur Golongan VIIA (Halogen) memiliki afinitas elektron jauh lebih besar dibandingkan Golongan IA?",
        options: [
            "Halogen hanya membutuhkan 1 elektron tambahan untuk mencapai konfigurasi oktet gas mulia yang stabil",
            "Logam alkali tidak dapat menerima elektron sama sekali",
            "Jari-jari atom halogen lebih besar daripada logam alkali",
            "Halogen tidak memiliki muatan inti efektif"
        ],
        answer: 0,
        explanation: "Unsur halogen (ns² np⁵) memiliki tarikan inti kuat dan hanya kurang 1 elektron untuk memenuhi subkulit p, sehingga melepaskan energi besar saat menangkap elektron."
    },
    {
        topic: "en",
        title: "Mengapa gas mulia seperti He, Ne, dan Ar umumnya tidak memiliki nilai keelektronegatifan pada skala Pauling dasar?",
        options: [
            "Konfigurasi elektronnya sudah penuh dan stabil sehingga hampir tidak membentuk ikatan kovalen dengan atom lain",
            "Nomor atomnya terlalu kecil untuk diukur",
            "Gas mulia hanya dapat membentuk ikatan ionik",
            "Inti atom gas mulia tidak memiliki proton"
        ],
        answer: 0,
        explanation: "<strong>Keelektronegatifan</strong> mengukur daya tarik elektron <em>dalam suatu ikatan kimia</em>. Karena He, Ne, dan Ar tidak membentuk senyawa stabil, nilai Paulingnya tidak terdefinisi."
    },
    {
        topic: "en",
        title: "Diketahui tiga unsur dalam satu periode: X (Gol. IA), Y (Gol. IVA), dan Z (Gol. VIIA). Urutan kenaikan keelektronegatifan dari TERKECIL ke TERBESAR adalah...",
        options: ["X < Y < Z", "Z < Y < X", "Y < X < Z", "X < Z < Y"],
        answer: 0,
        explanation: "Dalam satu periode dari kiri ke kanan, jari-jari mengecil dan tarikan inti meningkat sehingga keelektronegatifan naik teratur dari IA (<strong>X</strong>) → IVA (<strong>Y</strong>) → VIIA (<strong>Z</strong>)."
    },
    {
        topic: "radius",
        title: "Perbandingan ukuran antara atom netral Klorin (Cl), ion Klorida (Cl⁻), dan ion Kalium (K⁺) yang benar adalah...",
        options: ["K⁺ < Cl < Cl⁻", "Cl < Cl⁻ < K⁺", "Cl⁻ < Cl < K⁺", "Cl < K⁺ < Cl⁻"],
        answer: 0,
        explanation: "<strong>Cl⁻</strong> lebih besar daripada <strong>Cl</strong> karena tambahan 1 elektron memperbesar tolakan antar-elektron, sedangkan <strong>K⁺</strong> paling kecil karena kulit ke-4 telah kosong."
    },
    {
        topic: "ie",
        title: "Hubungan antara jari-jari atom dengan Energi Ionisasi Pertama (IE₁) pada unsur-unsur Golongan Utama secara umum adalah...",
        options: [
            "Berbanding terbalik: semakin kecil jari-jari atom, semakin besar energi ionisasinya",
            "Berbanding lurus: semakin besar jari-jari atom, semakin besar energi ionisasinya",
            "Tidak memiliki hubungan sama sekali",
            "Hanya berlaku untuk unsur berwujud gas"
        ],
        answer: 0,
        explanation: "Semakin <strong>kecil</strong> jari-jari atom, semakin dekat elektron valensi ke inti sehingga gaya tarik Coulomb makin kuat dan energi pelepasannya (<strong>IE₁</strong>) makin besar."
    }
];

const PROP_META = {
    radius: { label: "Jari-Jari Atom", unit: "pm", adjHigh: "lebih besar", adjLow: "lebih kecil", asc: "terkecil ke terbesar" },
    ie: { label: "Energi Ionisasi Pertama (IE₁)", unit: "kJ/mol", adjHigh: "lebih tinggi", adjLow: "lebih rendah", asc: "terendah ke tertinggi" },
    ea: { label: "Afinitas Elektron", unit: "kJ/mol", adjHigh: "lebih besar", adjLow: "lebih kecil", asc: "terendah ke tertinggi" },
    en: { label: "Keelektronegatifan", unit: "", adjHigh: "lebih elektronegatif", adjLow: "kurang elektronegatif", asc: "terendah ke tertinggi" }
};

function getSchoolPool(prop = null) {
    return ELEMENTS_DB.filter(el => {
        if (el.groupA === null || el.z > 88) return false;
        if (prop && (el[prop] === null || el[prop] === undefined)) return false;
        return true;
    });
}

function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function buildSpuSpotQuestion() {
    const pool = getSchoolPool();
    const target = drawUniqueSpu('spot_school', pool);

    const nearby = pool.filter(e => e.z !== target.z && (e.row === target.row || e.col === target.col));
    const distractors = [];
    while (distractors.length < 3) {
        const cand = (nearby.length > 0 && Math.random() > 0.35) ? pickRandom(nearby) : pickRandom(pool);
        if (cand.z !== target.z && !distractors.some(d => d.z === cand.z)) {
            distractors.push(cand);
        }
    }

    const colMap = { 1: 1, 2: 2, 13: 3, 14: 4, 15: 5, 16: 6, 17: 7, 18: 8 };
    let miniGridHTML = `<div class="mini-spu-wrap"><div class="mini-spu" style="grid-template-columns: repeat(8, 28px); grid-template-rows: repeat(7, 26px);">`;
    ELEMENTS_DB.filter(e => e.groupA !== null && e.z <= 88).forEach(el => {
        const isTarget = el.z === target.z;
        miniGridHTML += `<div class="mini-cell ${isTarget ? 'target-cell' : ''}" style="grid-row:${el.row}; grid-column:${colMap[el.col]}">${isTarget ? '?' : ''}</div>`;
    });
    miniGridHTML += `</div></div>`;

    const allOpts = shuffle([target, ...distractors]).map(e => `${e.name} (${e.sym})`);
    const correctText = `${target.name} (${target.sym})`;

    return {
        typeLabel: "TEBAK POSISI UNSUR DI SPU",
        topicLabel: "GOLONGAN IA–VIIIA",
        title: `Perhatikan kotak menyala bertanda <strong>(?)</strong> pada peta Golongan Utama di bawah (Golongan <strong>${target.groupA}</strong>, Periode <strong>${target.row}</strong>). Unsur apakah itu?`,
        extraHTML: miniGridHTML,
        options: allOpts,
        answer: allOpts.indexOf(correctText),
        explanation: `Posisi Golongan <strong>${target.groupA}</strong> Periode <strong>${target.row}</strong> ditempati oleh <strong>${target.name} (${target.sym}, Z = ${target.z})</strong> dengan konfigurasi <code>${target.config}</code>.<br>${target.desc}`
    };
}

function buildDuelQuestion(prop) {
    const pool = getSchoolPool(prop);
    const traps = ['B-Be', 'N-O', 'Al-Mg', 'P-S', 'Cl-F', 'Cl-N', 'As-Se', 'O-S'];
    let elA = pickRandom(pool);
    let elB = pickRandom(pool);
    let contextTag = "DUEL 2 UNSUR";

    const pattern = Math.random();
    if (pattern < 0.35) {
        const rowCand = pool.filter(e => e.row === elA.row && e.z !== elA.z);
        if (rowCand.length > 0) {
            elB = pickRandom(rowCand);
            contextTag = `DUEL SATU PERIODE (PERIODE ${elA.row})`;
        }
    } else if (pattern < 0.7) {
        const colCand = pool.filter(e => e.col === elA.col && e.z !== elA.z);
        if (colCand.length > 0) {
            elB = pickRandom(colCand);
            contextTag = `DUEL SATU GOLONGAN (${elA.groupA})`;
        }
    }

    let guard = 0;
    while (guard < 150) {
        const same = elA.z === elB.z || elA[prop] === elB[prop];
        const pair = [elA.sym, elB.sym].sort().join('-');
        if (!same && !traps.includes(pair)) break;
        elB = pickRandom(pool);
        contextTag = "DUEL 2 UNSUR";
        guard++;
    }

    const meta = PROP_META[prop];
    const askHigher = Math.random() > 0.35;
    const correctEl = askHigher
        ? (elA[prop] > elB[prop] ? elA : elB)
        : (elA[prop] < elB[prop] ? elA : elB);

    const winner = elA[prop] > elB[prop] ? elA : elB;
    const loser = elA[prop] > elB[prop] ? elB : elA;

    return {
        typeLabel: contextTag,
        topicLabel: meta.label.toUpperCase(),
        title: `Antara <strong>${elA.name} (${elA.sym})</strong> dan <strong>${elB.name} (${elB.sym})</strong>, manakah yang memiliki <strong>${meta.label}</strong> ${askHigher ? meta.adjHigh : meta.adjLow}?`,
        extraHTML: "",
        options: [
            `${elA.name} (${elA.sym} — Gol. ${elA.groupA}, Per. ${elA.row})`,
            `${elB.name} (${elB.sym} — Gol. ${elB.groupA}, Per. ${elB.row})`
        ],
        answer: correctEl.z === elA.z ? 0 : 1,
        explanation: `<strong>${winner.name} (${winner.sym})</strong> memiliki ${meta.label} ${meta.adjHigh}: <strong>${winner[prop]} ${meta.unit}</strong> dibandingkan <strong>${loser.name} (${loser.sym})</strong>: <strong>${loser[prop]} ${meta.unit}</strong>.`
    };
}

function buildRankingQuestion(prop) {
    const pool = getSchoolPool(prop);
    const traps = ['B-Be', 'N-O', 'Al-Mg', 'P-S', 'Cl-F', 'Cl-N', 'As-Se', 'O-S'];
    const selected = [];
    let guard = 0;

    while (selected.length < 4 && guard < 250) {
        const cand = pickRandom(pool);
        const dup = selected.some(s => s.z === cand.z || s[prop] === cand[prop]);
        const hasTrap = selected.some(s => traps.includes([s.sym, cand.sym].sort().join('-')));
        if (!dup && !hasTrap) selected.push(cand);
        guard++;
    }

    const sorted = [...selected].sort((a, b) => a[prop] - b[prop]);
    const correctStr = sorted.map(e => e.sym).join(" < ");

    const wrongSet = new Set([[...sorted].reverse().map(e => e.sym).join(" < ")]);
    while (wrongSet.size < 3) {
        const perm = shuffle(selected).map(e => e.sym).join(" < ");
        if (perm !== correctStr) wrongSet.add(perm);
    }

    const allOpts = shuffle([correctStr, ...Array.from(wrongSet)]);
    const meta = PROP_META[prop];
    const detailList = sorted.map(e => `${e.sym} (${e[prop]} ${meta.unit})`).join(" < ");

    return {
        typeLabel: "URUTKAN 4 UNSUR",
        topicLabel: meta.label.toUpperCase(),
        title: `Urutkan keempat unsur berikut berdasarkan <strong>${meta.label}</strong> dari <strong>${meta.asc}</strong>:<br><span style="color:#93c5fd">${selected.map(e => `${e.name} (${e.sym})`).join(", ")}</span>`,
        extraHTML: "",
        options: allOpts,
        answer: allOpts.indexOf(correctStr),
        explanation: `Urutan yang tepat dari ${meta.asc}:<br><strong>${detailList}</strong>.`
    };
}

function buildDynamicIonQuestion(topicFilter) {
    const isoSets = [
        {
            eCount: 10,
            species: [
                { sym: "N³⁻", z: 7 }, { sym: "O²⁻", z: 8 }, { sym: "F⁻", z: 9 },
                { sym: "Na⁺", z: 11 }, { sym: "Mg²⁺", z: 12 }, { sym: "Al³⁺", z: 13 }
            ]
        },
        {
            eCount: 18,
            species: [
                { sym: "P³⁻", z: 15 }, { sym: "S²⁻", z: 16 }, { sym: "Cl⁻", z: 17 },
                { sym: "K⁺", z: 19 }, { sym: "Ca²⁺", z: 20 }
            ]
        }
    ];

    const chosenSet = pickOne(isoSets);
    const picked4 = shuffle(chosenSet.species).slice(0, 4);
    const askIE = topicFilter === 'ie';

    if (askIE) {
        const sortedAsc = [...picked4].sort((a, b) => a.z - b.z);
        const askHighest = Math.random() > 0.4;
        const targetSp = askHighest ? sortedAsc[sortedAsc.length - 1] : sortedAsc[0];
        const opts = shuffle(picked4).map(s => `${s.sym} (Z = ${s.z})`);
        const correctText = `${targetSp.sym} (Z = ${targetSp.z})`;

        return {
            typeLabel: "ENERGI IONISASI SPESI ISOELEKTRONIK",
            topicLabel: "ENERGI IONISASI",
            title: `Keempat spesi berikut bersifat <strong>isoelektronik</strong> (sama-sama memiliki <strong>${chosenSet.eCount} elektron</strong>): <span style="color:#93c5fd">${picked4.map(s => s.sym).join(", ")}</span>.<br>Manakah spesi yang memiliki <strong>Energi Ionisasi paling ${askHighest ? 'tinggi' : 'rendah'}</strong>?`,
            extraHTML: "",
            options: opts,
            answer: opts.indexOf(correctText),
            explanation: `Semua memiliki <strong>${chosenSet.eCount} elektron</strong>. Spesi dengan jumlah proton (Z) ${askHighest ? 'terbesar' : 'terkecil'} menarik elektron paling ${askHighest ? 'kuat sehingga paling sukar melepas elektron' : 'lemah sehingga paling mudah melepas elektron'}: <strong>${sortedAsc.map(s => s.sym).join(" < ")}</strong>.`
        };
    } else {
        const sortedRadiusAsc = [...picked4].sort((a, b) => b.z - a.z);
        const correctStr = sortedRadiusAsc.map(s => s.sym).join(" < ");
        const wrongSet = new Set([[...sortedRadiusAsc].reverse().map(s => s.sym).join(" < ")]);
        while (wrongSet.size < 3) {
            const p = shuffle(picked4).map(s => s.sym).join(" < ");
            if (p !== correctStr) wrongSet.add(p);
        }
        const opts = shuffle([correctStr, ...Array.from(wrongSet)]);

        return {
            typeLabel: "DERET ISOELEKTRONIK (ACAK)",
            topicLabel: "JARI-JARI ION",
            title: `Urutkan spesi isoelektronik (<strong>${chosenSet.eCount} elektron</strong>) berikut dari jari-jari <strong>TERKECIL ke TERBESAR</strong>:<br><span style="color:#93c5fd">${picked4.map(s => s.sym).join(", ")}</span>`,
            extraHTML: "",
            options: opts,
            answer: opts.indexOf(correctStr),
            explanation: `Semua memiliki <strong>${chosenSet.eCount} elektron</strong>. Semakin besar jumlah proton (Z), semakin kuat tarikan inti sehingga jari-jari makin kecil:<br><strong>${sortedRadiusAsc.map(s => `${s.sym} (Z=${s.z})`).join(" < ")}</strong>.`
        };
    }
}

function buildDynamicIeJumpQuestion() {
    const candidates = [
        { sym: "Li", name: "Litium", per: 2, grp: "IA", val: 1, ox: "X₂O", cl: "XCl", base: [520, 7298, 11815, 16500, 21400] },
        { sym: "Be", name: "Berilium", per: 2, grp: "IIA", val: 2, ox: "XO", cl: "XCl₂", base: [900, 1757, 14849, 21007, 27200] },
        { sym: "B", name: "Boron", per: 2, grp: "IIIA", val: 3, ox: "X₂O₃", cl: "XCl₃", base: [801, 2427, 3660, 25026, 32827] },
        { sym: "C", name: "Karbon", per: 2, grp: "IVA", val: 4, ox: "XO₂", cl: "XCl₄", base: [1087, 2353, 4621, 6223, 37831] },
        { sym: "Na", name: "Natrium", per: 3, grp: "IA", val: 1, ox: "X₂O", cl: "XCl", base: [496, 4562, 6910, 9543, 13354] },
        { sym: "Mg", name: "Magnesium", per: 3, grp: "IIA", val: 2, ox: "XO", cl: "XCl₂", base: [738, 1451, 7733, 10543, 13630] },
        { sym: "Al", name: "Aluminium", per: 3, grp: "IIIA", val: 3, ox: "X₂O₃", cl: "XCl₃", base: [578, 1817, 2745, 11577, 14842] },
        { sym: "Si", name: "Silikon", per: 3, grp: "IVA", val: 4, ox: "XO₂", cl: "XCl₄", base: [787, 1577, 3232, 4356, 16091] },
        { sym: "P", name: "Fosfor", per: 3, grp: "VA", val: 5, ox: "X₂O₅", cl: "XCl₅", base: [1012, 1907, 2914, 4964, 6274, 21267] },
        { sym: "K", name: "Kalium", per: 4, grp: "IA", val: 1, ox: "X₂O", cl: "XCl", base: [419, 3052, 4420, 5877, 7975] },
        { sym: "Ca", name: "Kalsium", per: 4, grp: "IIA", val: 2, ox: "XO", cl: "XCl₂", base: [590, 1145, 4912, 6491, 8153] },
        { sym: "Ga", name: "Galium", per: 4, grp: "IIIA", val: 3, ox: "X₂O₃", cl: "XCl₃", base: [579, 1979, 2963, 6180, 8299] }
    ];

    const c = drawUniqueSpu('ie_jump_school', candidates);
    const headers = c.base.map((_, i) => `IE${i + 1}`);
    const values = c.base.map(v => v.toLocaleString('id-ID'));

    if (Math.random() > 0.5) {
        const isOxide = Math.random() > 0.5;
        const correct = isOxide ? `${c.ox} (Golongan ${c.grp})` : `${c.cl} (Golongan ${c.grp})`;
        const allOx = ["X₂O (Golongan IA)", "XO (Golongan IIA)", "X₂O₃ (Golongan IIIA)", "XO₂ (Golongan IVA)", "X₂O₅ (Golongan VA)"];
        const allCl = ["XCl (Golongan IA)", "XCl₂ (Golongan IIA)", "XCl₃ (Golongan IIIA)", "XCl₄ (Golongan IVA)", "XCl₅ (Golongan VA)"];
        const poolOpts = (isOxide ? allOx : allCl).filter(x => x !== correct);
        const opts = shuffle([correct, ...shuffle(poolOpts).slice(0, 3)]);

        return {
            typeLabel: "LONJAKAN IE & RUMUS SENYAWA",
            topicLabel: "ENERGI IONISASI BERTINGKAT",
            title: `Perhatikan data Energi Ionisasi bertingkat (kJ/mol) suatu unsur Golongan Utama <strong>X</strong> berikut. Rumus senyawa ${isOxide ? 'oksida' : 'klorida'} tertinggi yang dibentuk unsur X adalah...`,
            table: { headers, values },
            options: opts,
            answer: opts.indexOf(correct),
            explanation: `Lonjakan ekstrem terjadi setelah <strong>IE${c.val} (${values[c.val - 1]} → ${values[c.val]} kJ/mol)</strong>, menandakan unsur memiliki <strong>${c.val} elektron valensi (Golongan ${c.grp})</strong> sehingga membentuk senyawa <strong>${isOxide ? c.ox : c.cl}</strong>.`
        };
    } else {
        const correct = `${c.name} (${c.sym} — Golongan ${c.grp})`;
        const others = shuffle(candidates.filter(x => x.sym !== c.sym)).slice(0, 3).map(x => `${x.name} (${x.sym} — Golongan ${x.grp})`);
        const opts = shuffle([correct, ...others]);

        return {
            typeLabel: "IDENTIFIKASI UNSUR DARI DATA IE",
            topicLabel: "ENERGI IONISASI BERTINGKAT",
            title: `Suatu unsur Golongan Utama pada <strong>Periode ${c.per}</strong> memiliki profil Energi Ionisasi (kJ/mol) seperti pada tabel. Unsur tersebut adalah...`,
            table: { headers, values },
            options: opts,
            answer: opts.indexOf(correct),
            explanation: `Lonjakan tajam terjadi antara <strong>IE${c.val} (${values[c.val - 1]})</strong> dan <strong>IE${c.val + 1} (${values[c.val]})</strong>. Artinya atom memiliki <strong>${c.val} elektron valensi (Golongan ${c.grp})</strong> pada Periode ${c.per}, yaitu <strong>${c.name} (${c.sym})</strong>.`
        };
    }
}

function generateQuestion() {
    answeredCurrent = false;
    document.getElementById('explanation-box').classList.add('hidden');
    document.getElementById('q-extra-data').innerHTML = '';

    const modeSelect = document.getElementById('quiz-mode').value;
    const topicSelect = document.getElementById('quiz-topic').value;
    const topics = ['radius', 'ie', 'ea', 'en'];
    const activeTopic = topicSelect === 'all' ? pickRandom(topics) : topicSelect;

    const chosenMode = modeSelect === 'mixed'
        ? pickRandom(['spu_spot', 'duel', 'ranking', 'ions', 'ie_jump', 'concept'])
        : modeSelect;

    let qObj = null;
    if (chosenMode === 'spu_spot') {
        qObj = buildSpuSpotQuestion();
    } else if (chosenMode === 'duel') {
        qObj = buildDuelQuestion(activeTopic);
    } else if (chosenMode === 'ranking') {
        qObj = buildRankingQuestion(activeTopic);
    } else if (chosenMode === 'ions') {
        qObj = buildDynamicIonQuestion(topicSelect);
    } else if (chosenMode === 'ie_jump') {
        qObj = buildDynamicIeJumpQuestion();
    } else {
        const filtered = SCHOOL_CONCEPT_BANK.filter(q => topicSelect === 'all' || q.topic === topicSelect);
        const raw = drawUniqueSpu(`sc_concept_${topicSelect}`, filtered.length ? filtered : SCHOOL_CONCEPT_BANK);
        const correctStr = raw.options[raw.answer];
        const shOpts = shuffle(raw.options);
        qObj = {
            typeLabel: "KONSEP TREN PERIODIK",
            topicLabel: PROP_META[raw.topic].label.toUpperCase(),
            title: raw.title,
            extraHTML: "",
            options: shOpts,
            answer: shOpts.indexOf(correctStr),
            explanation: raw.explanation
        };
    }

    currentQuestion = qObj;

    document.getElementById('q-type-badge').innerText = qObj.typeLabel;
    document.getElementById('q-topic-badge').innerText = qObj.topicLabel;
    document.getElementById('q-title').innerHTML = qObj.title;

    if (qObj.table) {
        const ths = qObj.table.headers.map(h => `<th>${h}</th>`).join('');
        const tds = qObj.table.values.map(v => `<td><strong>${v}</strong></td>`).join('');
        document.getElementById('q-extra-data').innerHTML = `
            <table class="ie-table">
                <thead><tr>${ths}</tr></thead>
                <tbody><tr>${tds}</tr></tbody>
            </table>
        `;
    } else if (qObj.extraHTML) {
        document.getElementById('q-extra-data').innerHTML = qObj.extraHTML;
    }

    const optGrid = document.getElementById('options-grid');
    optGrid.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    qObj.options.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `<span class="opt-key">${letters[idx]}</span><span>${optText}</span>`;
        btn.onclick = () => submitAnswer(idx);
        optGrid.appendChild(btn);
    });
}

function submitAnswer(selectedIdx) {
    if (answeredCurrent || !currentQuestion) return;
    answeredCurrent = true;

    schoolStats.total++;
    const buttons = document.querySelectorAll('#options-grid .option-btn');
    buttons.forEach(b => b.disabled = true);

    const expBox = document.getElementById('explanation-box');
    const expStatus = document.getElementById('exp-status');

    if (selectedIdx === currentQuestion.answer) {
        buttons[selectedIdx].classList.add('correct');
        schoolStats.score += 100 + (schoolStats.streak * 15);
        schoolStats.streak++;
        schoolStats.correct++;
        expBox.className = 'explanation-box';
        expStatus.innerText = "✓ Benar! (+100 Poin + Bonus Streak)";
    } else {
        buttons[selectedIdx].classList.add('wrong');
        buttons[currentQuestion.answer].classList.add('correct');
        schoolStats.streak = 0;
        expBox.className = 'explanation-box wrong-exp';
        expStatus.innerText = "✗ Kurang Tepat — Simak Pembahasan:";
    }

    document.getElementById('exp-text').innerHTML = currentQuestion.explanation;
    document.getElementById('score-val').innerText = schoolStats.score;
    document.getElementById('streak-val').innerText = `${schoolStats.streak} 🔥`;
    document.getElementById('total-val').innerText = schoolStats.total;
    document.getElementById('acc-val').innerText = `${Math.round((schoolStats.correct / schoolStats.total) * 100)}%`;
}

// Pintasan Keyboard Global
document.addEventListener('keydown', (e) => {
    const activeView = document.querySelector('.view-section.active');
    if (!activeView) return;

    const isNum = ['1', '2', '3', '4'].includes(e.key);
    const isEnter = e.key === 'Enter';
    if (!isNum && !isEnter) return;

    const idx = parseInt(e.key) - 1;

    if (activeView.id === 'quiz-view') {
        if (isNum && !answeredCurrent) {
            const btns = document.querySelectorAll('#options-grid .option-btn');
            if (btns[idx]) submitAnswer(idx);
        } else if (isEnter && answeredCurrent) {
            generateQuestion();
        }
    } else if (activeView.id === 'bonding-view' && document.getElementById('bond-quiz-panel').classList.contains('active')) {
        if (isNum && !answeredBondQ) {
            const btns = document.querySelectorAll('#bond-options-grid .option-btn');
            if (btns[idx]) submitBondAnswer(idx);
        } else if (isEnter && answeredBondQ) {
            generateBondQuestion();
        }
    } else if (activeView.id === 'stoich-view' && document.getElementById('stoich-quiz-panel').classList.contains('active')) {
        if (isNum && !answeredStoichQ) {
            const btns = document.querySelectorAll('#stoich-options-grid .option-btn');
            if (btns[idx]) submitStoichAnswer(idx);
        } else if (isEnter && answeredStoichQ) {
            generateStoichQuestion();
        }
    }
});

// Inisialisasi Awal
document.getElementById('trend-banner').innerHTML = TREND_INFO.category;
renderPeriodicTable();
generateQuestion();
if (typeof initIkatanStoikioSchool === 'function') {
    initIkatanStoikioSchool();
}