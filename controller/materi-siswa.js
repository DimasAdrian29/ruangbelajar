(function() {
  if (!window.location.pathname.endsWith("materi.html")) return;

  const materiListBody = document.getElementById("materiList");
  const materiSearch = document.getElementById("materiSearch");
  if (!materiListBody) return;

  const STORAGE_KEY = "codeai_guru_materi";
  const MATERIAL_PROGRESS_KEY = "materi_siswa_progress";
  const MATERIAL_CHAT_STOPWORDS = new Set([
    "yang", "dan", "atau", "dari", "untuk", "dengan", "pada", "dalam", "agar", "supaya",
    "saya", "kami", "kamu", "anda", "itu", "ini", "jadi", "sudah", "belum", "akan",
    "apa", "siapa", "kapan", "dimana", "bagaimana", "kenapa", "mengapa", "bisa", "boleh",
    "tolong", "jelaskan", "ringkas", "materi", "tentang", "lebih", "seperti", "adalah",
    "the", "and", "for", "with", "from", "into", "atau", "nya"
  ]);
  const materialChatSessions = new Map();
  const materialPdfIndexJobs = new Map();

  const defaultMateriGuru = window.CodeBuddyDefaultMateriGuru || [
    {
      id: "materi-1",
      judul: "Dasar HTML Semantik",
      deskripsi: "Pengenalan struktur HTML semantik untuk layout yang rapi.",
      tanggal: "12 April 2026",
      sumber: "PDF Modul",
      link: "",
      chatbotContext: "Materi ini membahas penggunaan elemen semantik seperti header, main, section, article, aside, dan footer. Fokus utamanya adalah membuat struktur halaman lebih jelas, mudah dibaca, dan lebih bermakna.",
      fileTextContent: ""
    },
    {
      id: "materi-2",
      judul: "CSS Flexbox untuk Layout",
      deskripsi: "Belajar menyusun layout fleksibel dengan CSS Flexbox.",
      tanggal: "09 April 2026",
      sumber: "Google Drive",
      link: "https://drive.google.com",
      chatbotContext: "Materi ini menekankan fungsi display flex, justify-content, align-items, flex-direction, dan gap untuk menyusun elemen secara fleksibel di dalam satu container.",
      fileTextContent: ""
    },
    {
      id: "materi-3",
      judul: "JavaScript DOM Event",
      deskripsi: "Materi interaksi elemen HTML menggunakan event DOM.",
      tanggal: "15 April 2026",
      sumber: "Video + Modul",
      link: "",
      chatbotContext: "Materi membahas cara memilih elemen DOM dan merespons interaksi pengguna menggunakan event seperti click, input, dan submit.",
      fileTextContent: ""
    },
    {
      id: "materi-4",
      judul: "Intro Debugging Browser",
      deskripsi: "Pengantar debugging menggunakan browser developer tools.",
      tanggal: "16 April 2026",
      sumber: "Slide Presentasi",
      link: "",
      chatbotContext: "Materi ini mengenalkan console, membaca error message, memeriksa elemen, dan mengecek alur script di browser developer tools.",
      fileTextContent: ""
    }
  ];

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function readCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("currentUser") || localStorage.getItem("loggedInUser") || "null");
    } catch {
      return null;
    }
  }

  function getStudentKey() {
    const user = readCurrentUser();
    return String(user?.username || user?.email || user?.id || "siswa-lokal").trim().toLowerCase();
  }

  function loadMaterialProgressByUser() {
    try {
      const stored = JSON.parse(window.localStorage.getItem(MATERIAL_PROGRESS_KEY) || "{}");
      return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : {};
    } catch {
      return {};
    }
  }

  function loadStudentMaterialProgress() {
    return loadMaterialProgressByUser()[getStudentKey()] || {};
  }

  function getProgressTimestamp() {
    return new Date().toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function getMaterialActivityLabel(activityType) {
    const labels = {
      view: "Membuka detail materi",
      link: "Membuka link materi",
      file: "Membuka file materi",
      download: "Mengunduh file materi",
      ai: "Bertanya ke AI materi"
    };

    return labels[activityType] || "Aktivitas belajar";
  }

  function getMaterialActivityCount(progressEntry) {
    if (!progressEntry) return 0;
    const explicitCount = Number(progressEntry.activityCount);
    if (Number.isFinite(explicitCount) && explicitCount > 0) return explicitCount;
    if (Array.isArray(progressEntry.activityLog) && progressEntry.activityLog.length) {
      return progressEntry.activityLog.length;
    }
    return progressEntry.viewedAt ? 1 : 0;
  }

  function getMaterialProgressForItem(item) {
    return loadStudentMaterialProgress()[item.id] || null;
  }

  function renderMaterialActivityList(progressEntry) {
    const activityLog = Array.isArray(progressEntry?.activityLog) ? progressEntry.activityLog : [];
    if (!activityLog.length) {
      return '<p class="materi-activity-empty">Aktivitas pertama tercatat saat materi ini dibuka.</p>';
    }

    return activityLog.slice(0, 4).map((activity) => `
      <article class="materi-activity-item">
        <span><i class="fa-solid fa-check"></i></span>
        <div>
          <strong>${escapeHtml(activity.label || getMaterialActivityLabel(activity.type))}</strong>
          <p>${escapeHtml(activity.timestamp || "-")}</p>
        </div>
      </article>
    `).join("");
  }

  function recordMaterialActivity(item, activityType = "view", detail = "") {
    const user = readCurrentUser();
    const studentKey = getStudentKey();
    const byUser = loadMaterialProgressByUser();
    const currentProgress = byUser[studentKey] || {};
    const existingProgress = currentProgress[item.id] || null;
    const timestamp = getProgressTimestamp();
    const activityLog = Array.isArray(existingProgress?.activityLog) ? existingProgress.activityLog : [];
    const activityEntry = {
      type: activityType,
      label: getMaterialActivityLabel(activityType),
      detail: sanitizeParagraph(detail).slice(0, 160),
      timestamp,
      recordedAt: new Date().toISOString()
    };
    const nextActivityLog = [activityEntry, ...activityLog].slice(0, 30);

    currentProgress[item.id] = {
      ...existingProgress,
      materiId: item.id,
      judul: item.judul,
      viewedAt: existingProgress?.viewedAt || timestamp,
      lastViewedAt: timestamp,
      lastActivityAt: timestamp,
      lastActivityType: activityType,
      activityCount: getMaterialActivityCount(existingProgress) + 1,
      aiQuestionCount: Number(existingProgress?.aiQuestionCount || 0) + (activityType === "ai" ? 1 : 0),
      attachmentOpenCount: Number(existingProgress?.attachmentOpenCount || 0) + (["link", "file", "download"].includes(activityType) ? 1 : 0),
      activityLog: nextActivityLog,
      status: "Selesai",
      siswaUsername: user?.username || "",
      siswaName: user?.name || user?.username || ""
    };

    byUser[studentKey] = currentProgress;
    window.localStorage.setItem(MATERIAL_PROGRESS_KEY, JSON.stringify(byUser));
    window.CodeBuddyProgressClient?.saveProgress?.("materi", item.id, currentProgress[item.id]).catch(() => {
      // Tetap simpan lokal ketika backend progress belum aktif.
    });
    window.dispatchEvent(new CustomEvent("codebuddy:student-progress", {
      detail: { type: "materi", itemId: item.id, studentKey, activityType }
    }));

    return currentProgress[item.id];
  }

  function markMaterialAsViewed(item) {
    return recordMaterialActivity(item, "view");
  }

  function getMaterialProgressSummary(items) {
    const progress = loadStudentMaterialProgress();
    const total = items.length;
    const read = items.filter((item) => progress[item.id]).length;
    const percent = total ? Math.round((read / total) * 100) : 0;
    const nextMaterial = items.find((item) => !progress[item.id]) || null;

    return { progress, total, read, percent, nextMaterial };
  }

  function updateMaterialStats(items) {
    const { total, read, percent, nextMaterial } = getMaterialProgressSummary(items);
    const totalEl = document.getElementById("studentMateriTotal");
    const totalMetaEl = document.getElementById("studentMateriTotalMeta");
    const readEl = document.getElementById("studentMateriRead");
    const readMetaEl = document.getElementById("studentMateriReadMeta");
    const progressEl = document.getElementById("studentMateriProgress");
    const progressMetaEl = document.getElementById("studentMateriProgressMeta");

    if (totalEl) totalEl.textContent = String(total);
    if (totalMetaEl) totalMetaEl.textContent = total ? "Materi dari guru siap dipelajari" : "Belum ada materi dari guru";
    if (readEl) readEl.textContent = String(read);
    if (readMetaEl) readMetaEl.textContent = total ? `${read} dari ${total} materi sudah dibaca` : "Belum ada materi untuk dicatat";
    if (progressEl) progressEl.textContent = `${percent}%`;
    if (progressMetaEl) {
      progressMetaEl.textContent = percent >= 100
        ? "Semua materi sudah dipelajari"
        : nextMaterial
          ? `Lanjutkan: ${nextMaterial.judul}`
          : "Buka materi untuk menaikkan progress";
    }
  }

  function sanitizeParagraph(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function getMeaningfulMaterialText(value) {
    const text = sanitizeParagraph(value);
    if (!text) return "";
    return /^belum ada\b/i.test(text) ? "" : text;
  }

  function normalizePageNumbers(value) {
    if (!Array.isArray(value)) return [];
    return Array.from(new Set(
      value
        .map((pageNumber) => Number(pageNumber))
        .filter((pageNumber) => Number.isInteger(pageNumber) && pageNumber > 0)
    )).sort((left, right) => left - right);
  }

  function normalizeFilePageMap(value) {
    if (!Array.isArray(value)) return [];
    return value
      .map((entry) => ({
        pageNumber: Number(entry?.pageNumber) || 0,
        text: sanitizeParagraph(entry?.text || ""),
        imageCount: Number(entry?.imageCount) || 0
      }))
      .filter((entry) => entry.pageNumber > 0 && (entry.text || entry.imageCount > 0))
      .sort((left, right) => left.pageNumber - right.pageNumber);
  }

  function normalizeContentSections(value) {
    if (!Array.isArray(value)) return [];

    return value
      .map((section) => ({
        title: sanitizeParagraph(section?.title || ""),
        body: sanitizeParagraph(section?.body || ""),
        points: Array.isArray(section?.points)
          ? section.points.map((point) => sanitizeParagraph(point)).filter(Boolean)
          : [],
        exampleTitle: sanitizeParagraph(section?.exampleTitle || ""),
        code: String(section?.code || "").trim()
      }))
      .filter((section) => section.title || section.body || section.points.length || section.code);
  }

  function normalizeSourceRefs(value) {
    if (!Array.isArray(value)) return [];

    return value
      .map((source) => ({
        label: sanitizeParagraph(source?.label || "Sumber materi"),
        url: getSafeLink(source?.url || "")
      }))
      .filter((source) => source.label && source.url);
  }

  function getMaterialContentText(item) {
    return normalizeContentSections(item.contentSections)
      .map((section) => [
        section.title,
        section.body,
        ...section.points,
        section.exampleTitle,
        section.code
      ].filter(Boolean).join(". "))
      .join("\n");
  }

  function renderMaterialContentSections(item) {
    const sections = normalizeContentSections(item.contentSections);
    if (!sections.length) return "";

    return `
      <section class="detail-section materi-content-section">
        <p class="detail-section-label">Isi Materi</p>
        <div class="materi-content-stack">
          ${sections.map((section) => `
            <article class="materi-content-card">
              ${section.title ? `<h3>${escapeHtml(section.title)}</h3>` : ""}
              ${section.body ? `<p>${escapeHtml(section.body)}</p>` : ""}
              ${section.points.length ? `
                <ul class="materi-content-points">
                  ${section.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}
                </ul>
              ` : ""}
              ${section.code ? `
                <div class="materi-example-card">
                  ${section.exampleTitle ? `<strong>${escapeHtml(section.exampleTitle)}</strong>` : ""}
                  <pre><code>${escapeHtml(section.code)}</code></pre>
                </div>
              ` : ""}
            </article>
          `).join("")}
        </div>
      </section>
    `;
  }

  function renderMaterialSourceRefs(item) {
    const sources = normalizeSourceRefs(item.sourceRefs);
    if (!sources.length) return "";

    return `
      <section class="detail-section materi-source-section">
        <p class="detail-section-label">Sumber Referensi</p>
        <div class="materi-source-list">
          ${sources.map((source) => `
            <a href="${source.url}" target="_blank" rel="noreferrer">
              <i class="fa-solid fa-arrow-up-right-from-square"></i>
              <span>${escapeHtml(source.label)}</span>
            </a>
          `).join("")}
        </div>
      </section>
    `;
  }

  function isPdfMaterial(item) {
    return Boolean(window.materiPdfUtils?.isPdfFile?.(item?.fileName, item?.fileType));
  }

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function tokenizeText(value) {
    return normalizeText(value)
      .split(" ")
      .filter((token) => token && token.length > 2 && !MATERIAL_CHAT_STOPWORDS.has(token));
  }

  function uniqueTokens(tokens) {
    return Array.from(new Set(tokens));
  }

  function formatLabelList(items) {
    const cleanItems = items.filter(Boolean);
    if (!cleanItems.length) return "";
    if (cleanItems.length === 1) return cleanItems[0];
    if (cleanItems.length === 2) return `${cleanItems[0]} dan ${cleanItems[1]}`;
    return `${cleanItems.slice(0, -1).join(", ")}, dan ${cleanItems[cleanItems.length - 1]}`;
  }

  function formatPageList(pageNumbers) {
    const pages = normalizePageNumbers(pageNumbers).map((pageNumber) => `halaman ${pageNumber}`);
    return formatLabelList(pages);
  }

  function splitTextIntoChunks(text, maxLength = 360) {
    const rawText = sanitizeParagraph(text);
    if (!rawText) return [];

    const segments = String(text || "")
      .replace(/\r/g, "")
      .split(/\n+/)
      .map((segment) => sanitizeParagraph(segment))
      .filter(Boolean);

    const sourceSegments = segments.length ? segments : [rawText];
    const chunks = [];

    sourceSegments.forEach((segment) => {
      if (segment.length <= maxLength) {
        chunks.push(segment);
        return;
      }

      const sentenceParts = segment
        .split(/(?<=[.!?])\s+/)
        .map((part) => sanitizeParagraph(part))
        .filter(Boolean);

      if (!sentenceParts.length || sentenceParts.length === 1) {
        let remaining = segment;
        while (remaining.length > maxLength) {
          const slice = remaining.slice(0, maxLength);
          const splitAt = Math.max(slice.lastIndexOf(" "), maxLength - 40);
          chunks.push(sanitizeParagraph(remaining.slice(0, splitAt)));
          remaining = sanitizeParagraph(remaining.slice(splitAt));
        }
        if (remaining) chunks.push(remaining);
        return;
      }

      let currentChunk = "";
      sentenceParts.forEach((part) => {
        const candidate = currentChunk ? `${currentChunk} ${part}` : part;
        if (candidate.length <= maxLength) {
          currentChunk = candidate;
          return;
        }

        if (currentChunk) chunks.push(currentChunk);
        currentChunk = part;
      });

      if (currentChunk) chunks.push(currentChunk);
    });

    return chunks.slice(0, 32);
  }

  function persistMaterialKnowledge(item) {
    try {
      const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(stored)) return;

      const itemIndex = stored.findIndex((entry) => entry?.id === item.id);
      if (itemIndex < 0) return;

      stored[itemIndex] = {
        ...stored[itemIndex],
        fileTextContent: item.fileTextContent || "",
        filePageMap: normalizeFilePageMap(item.filePageMap),
        pageCount: Number(item.pageCount) || 0,
        imagePages: normalizePageNumbers(item.imagePages)
      };

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // Abaikan kegagalan cache indeks PDF di browser.
    }
  }

  async function hydratePdfKnowledgeForItem(item) {
    if (!isPdfMaterial(item) || normalizeFilePageMap(item.filePageMap).length || !getSafeFileData(item.fileData)) {
      return item;
    }

    if (materialPdfIndexJobs.has(item.id)) {
      return materialPdfIndexJobs.get(item.id);
    }

    const indexJob = window.materiPdfUtils?.extractPdfKnowledgeFromDataUrl?.(item.fileData)
      .then((payload) => {
        item.fileTextContent = getMeaningfulMaterialText(payload?.fileTextContent) || item.fileTextContent || "";
        item.filePageMap = normalizeFilePageMap(payload?.filePageMap);
        item.pageCount = Number(payload?.pageCount) || 0;
        item.imagePages = normalizePageNumbers(payload?.imagePages);
        persistMaterialKnowledge(item);
        const existingSession = materialChatSessions.get(item.id);
        if (existingSession?.length) {
          existingSession[0] = getMaterialChatWelcome(item);
        }
        return item;
      })
      .catch(() => item)
      .finally(() => {
        materialPdfIndexJobs.delete(item.id);
      });

    materialPdfIndexJobs.set(item.id, indexJob);
    return indexJob;
  }

  function getMateriKnowledgeSections(item) {
    return [
      { source: "judul materi", text: sanitizeParagraph(item.judul), importance: 2 },
      { source: "ringkasan materi", text: getMeaningfulMaterialText(item.deskripsi), importance: 5 },
      { source: "isi materi", text: getMeaningfulMaterialText(getMaterialContentText(item)), importance: 6 },
      { source: "catatan guru", text: getMeaningfulMaterialText(item.chatbotContext), importance: 5 },
      { source: "teks lampiran", text: getMeaningfulMaterialText(item.fileTextContent), importance: 3 }
    ].filter((section) => section.text);
  }

  function getMateriKnowledgeChunks(item) {
    return getMateriKnowledgeSections(item).flatMap((section) =>
      splitTextIntoChunks(section.text).map((chunk, index) => ({
        source: section.source,
        text: chunk,
        importance: section.importance,
        tokens: uniqueTokens(tokenizeText(chunk)),
        index
      }))
    );
  }

  function isSummaryRequest(question) {
    return /ringkas|ringkasan|inti|poin penting|kesimpulan|jelaskan materi|isi materi|apa saja yang dipelajari|materi ini/.test(
      normalizeText(question)
    );
  }

  function isGreetingQuestion(question) {
    return /^(halo|hai|hi|assalamualaikum|selamat|permisi)\b/.test(normalizeText(question));
  }

  function isPageCountQuestion(question) {
    const normalized = normalizeText(question);
    return /(berapa|jumlah|total).*(halaman|page)|(halaman|page).*(berapa|jumlah|total)/.test(normalized);
  }

  function isImagePageQuestion(question) {
    const normalized = normalizeText(question);
    return /(gambar|ilustrasi|diagram|grafik|foto|bagan).*(halaman|page)|(halaman|page).*(gambar|ilustrasi|diagram|grafik|foto|bagan)/.test(normalized);
  }

  function isPageLookupQuestion(question) {
    const normalized = normalizeText(question);
    return /(di|pada).*(halaman|page)|(halaman|page).*(berapa|mana|bagian)/.test(normalized);
  }

  function getPageLookupTokens(question) {
    const ignoredTokens = new Set(["halaman", "page", "gambar", "ilustrasi", "diagram", "grafik", "foto", "bagan"]);
    return uniqueTokens(tokenizeText(question)).filter((token) => !ignoredTokens.has(token));
  }

  function buildPageCountAnswer(item) {
    if (!item.pageCount) return null;
    return [
      `Lampiran materi ini memiliki ${item.pageCount} halaman.`,
      "Jawaban ini saya ambil dari struktur file PDF yang tersimpan pada materi ini."
    ];
  }

  function buildImagePageAnswer(item) {
    const imagePages = normalizePageNumbers(item.imagePages);
    if (!item.pageCount && !imagePages.length) return null;

    if (!imagePages.length) {
      return [
        "Saya tidak menemukan halaman yang terdeteksi memuat gambar pada lampiran PDF ini.",
        item.pageCount ? `Lampiran ini terindeks sebanyak ${item.pageCount} halaman.` : "Jika guru mengganti file, saya akan membaca ulang PDF-nya."
      ];
    }

    return [
      `Saya mendeteksi gambar pada ${formatPageList(imagePages)}.`,
      `Total halaman PDF yang sudah saya baca: ${item.pageCount || imagePages.length} halaman.`
    ];
  }

  function buildPageLookupAnswer(question, item) {
    const pageMap = normalizeFilePageMap(item.filePageMap);
    const lookupTokens = getPageLookupTokens(question);
    if (!pageMap.length || !lookupTokens.length) return null;

    const matches = pageMap
      .map((entry) => {
        const entryTokens = new Set(tokenizeText(entry.text));
        let score = 0;

        lookupTokens.forEach((token) => {
          if (entryTokens.has(token)) {
            score += 3;
          }
        });

        if (normalizeText(entry.text).includes(normalizeText(question))) {
          score += 4;
        }

        return { ...entry, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((left, right) => right.score - left.score || left.pageNumber - right.pageNumber);

    if (!matches.length || matches[0].score < 3) return null;

    const topMatches = matches
      .filter((entry, index) => index === 0 || entry.score >= matches[0].score - 2)
      .slice(0, 3);
    const pageNumbers = topMatches.map((entry) => entry.pageNumber);
    const paragraphs = [`Pertanyaan itu paling dekat dengan ${formatPageList(pageNumbers)} pada lampiran materi ini.`];

    topMatches.forEach((entry) => {
      if (!entry.text) return;
      paragraphs.push(`Di halaman ${entry.pageNumber}, teks yang paling relevan berbunyi: ${entry.text}`);
    });

    return paragraphs;
  }

  function buildRefusalAnswer(item) {
    const sourceLabels = getMateriKnowledgeSections(item)
      .map((section) => section.source)
      .filter((source) => source !== "judul materi");
    const sourceLine = sourceLabels.length
      ? `Saya hanya bisa menjawab dari ${formatLabelList(sourceLabels)} untuk materi ini.`
      : "Materi ini belum punya ringkasan atau catatan yang cukup untuk dijadikan jawaban.";

    return [
      `Pertanyaan itu tidak sesuai dengan materi "${item.judul}".`,
      sourceLine,
      "Coba tanyakan ulang tentang isi materi, poin penting, istilah, halaman, atau lampiran yang memang ada pada materi ini."
    ];
  }

  function buildSummaryAnswer(item) {
    const sections = getMateriKnowledgeSections(item).filter((section) => section.source !== "judul materi");
    if (!sections.length) return buildRefusalAnswer(item);

    const paragraphs = [`Saya jelaskan dengan bahasa sederhana dari materi "${item.judul}".`];
    sections.slice(0, 3).forEach((section) => {
      paragraphs.push(`Intinya dari ${section.source}: ${section.text}`);
    });
    paragraphs.push("Pahami dulu ide utamanya, lalu coba buat contoh kecil agar konsepnya lebih mudah menempel.");
    paragraphs.push(`Sumber yang saya pakai: ${formatLabelList(sections.slice(0, 3).map((section) => section.source))}.`);
    return paragraphs;
  }

  function scoreKnowledgeChunk(question, questionTokens, chunk) {
    if (!questionTokens.length) return { score: 0, matches: 0 };

    const chunkTokenSet = new Set(chunk.tokens);
    let matches = 0;

    questionTokens.forEach((token) => {
      if (chunkTokenSet.has(token)) {
        matches += 1;
      }
    });

    if (!matches) return { score: 0, matches: 0 };

    let score = chunk.importance + matches * 5;
    const normalizedQuestion = normalizeText(question);
    const normalizedChunk = normalizeText(chunk.text);

    if (normalizedQuestion && normalizedChunk.includes(normalizedQuestion)) {
      score += 6;
    }

    if (matches >= Math.min(2, questionTokens.length)) {
      score += 3;
    }

    return { score, matches };
  }

  function buildTargetedAnswer(question, item) {
    const questionTokens = uniqueTokens(tokenizeText(question));
    const chunks = getMateriKnowledgeChunks(item);

    if (!chunks.length) return buildRefusalAnswer(item);
    if (!questionTokens.length) {
      return isGreetingQuestion(question)
        ? [
            `Halo, saya hanya membantu untuk materi "${item.judul}".`,
            "Tanyakan isi materi, poin penting, atau penjelasan yang memang tertulis di materi ini."
          ]
        : buildRefusalAnswer(item);
    }

    const scoredChunks = chunks
      .map((chunk) => {
        const result = scoreKnowledgeChunk(question, questionTokens, chunk);
        return { ...chunk, score: result.score, matches: result.matches };
      })
      .filter((chunk) => chunk.score > 0)
      .sort((left, right) => right.score - left.score || right.importance - left.importance);

    const bestChunk = scoredChunks[0];
    if (!bestChunk) return buildRefusalAnswer(item);

    const matchRatio = bestChunk.matches / questionTokens.length;
    if (bestChunk.score < 7 || matchRatio < 0.34) {
      return buildRefusalAnswer(item);
    }

    const selectedChunks = scoredChunks
      .filter((chunk, index) => index === 0 || chunk.score >= bestChunk.score - 3)
      .slice(0, 2);

    const paragraphs = [`Saya jelaskan dengan bahasa sederhana dari materi "${item.judul}".`];
    selectedChunks.forEach((chunk, index) => {
      const prefix = index === 0
        ? `Bagian paling relevan dari ${chunk.source} intinya adalah`
        : `Tambahan dari ${chunk.source}:`;
      paragraphs.push(`${prefix} ${chunk.text}`);
    });
    paragraphs.push("Cara belajarnya: baca poin itu pelan-pelan, lalu praktikkan satu contoh sederhana sebelum lanjut ke bagian berikutnya.");
    paragraphs.push(`Sumber yang saya pakai: ${formatLabelList(selectedChunks.map((chunk) => chunk.source))}.`);
    return paragraphs;
  }

  function answerMaterialQuestion(question, item) {
    if (isImagePageQuestion(question)) {
      return buildImagePageAnswer(item) || buildRefusalAnswer(item);
    }

    if (isPageCountQuestion(question)) {
      return buildPageCountAnswer(item) || buildRefusalAnswer(item);
    }

    if (isPageLookupQuestion(question)) {
      return buildPageLookupAnswer(question, item) || buildRefusalAnswer(item);
    }

    if (isSummaryRequest(question)) {
      return buildSummaryAnswer(item);
    }

    return buildTargetedAnswer(question, item);
  }

  function createChatMessage(role, paragraphs, options = {}) {
    return {
      role,
      paragraphs: paragraphs.map((paragraph) => sanitizeParagraph(paragraph)).filter(Boolean),
      isLoading: Boolean(options.isLoading)
    };
  }

  function wait(duration) {
    return new Promise((resolve) => {
      window.setTimeout(resolve, duration);
    });
  }

  function getMaterialChatWelcome(item) {
    const sources = getMateriKnowledgeSections(item)
      .map((section) => section.source)
      .filter((source) => source !== "judul materi");
    const paragraphs = [
      `Saya chatbot khusus untuk materi "${item.judul}".`,
      sources.length
        ? `Saya hanya boleh menjawab dari ${formatLabelList(sources)} untuk materi ini.`
        : "Materi ini belum punya ringkasan atau catatan guru yang cukup, jadi jawaban saya akan sangat terbatas."
    ];

    if (item.pageCount) {
      paragraphs.push(`Lampiran PDF sudah saya indeks sampai ${item.pageCount} halaman, jadi kamu bisa tanya halaman tertentu atau halaman yang memuat gambar.`);
    } else if (item.fileData && !getMeaningfulMaterialText(item.fileTextContent)) {
      paragraphs.push("Lampiran tetap bisa dibuka, tetapi isi file non-teks seperti PDF hanya bisa saya pakai kalau guru menuliskan ringkasan atau catatan chatbot.");
    }

    paragraphs.push("Coba tanyakan isi materi, poin penting, atau istilah yang memang ada di materi ini. Saya akan menjelaskannya dengan bahasa sederhana.");
    return createChatMessage("bot", paragraphs);
  }

  function getMaterialChatSession(item) {
    if (!materialChatSessions.has(item.id)) {
      materialChatSessions.set(item.id, [getMaterialChatWelcome(item)]);
    }

    return materialChatSessions.get(item.id);
  }

  function getMaterialChatPrompts(item) {
    const prompts = [
      `Ringkas materi ${item.judul} jadi 3 poin utama.`,
      "Jelaskan materi ini dengan bahasa sederhana.",
      "Apa yang paling wajib saya pahami dari materi ini?"
    ];

    if (item.pageCount || isPdfMaterial(item)) {
      prompts.push("Materi ini ada berapa halaman?");
      prompts.push("Gambar ada di halaman berapa saja?");
    }

    if (getMeaningfulMaterialText(item.chatbotContext)) {
      prompts.push("Ambil poin penting dari catatan guru pada materi ini.");
    }

    if (getMeaningfulMaterialText(item.fileTextContent)) {
      prompts.push("Cari bagian lampiran yang paling relevan untuk dipelajari lebih dulu.");
    }

    return Array.from(new Set(prompts)).slice(0, 5);
  }

  function renderMaterialChatSuggestions(prompts) {
    return prompts
      .map((prompt) => `
        <button class="materi-chat-suggestion-btn" type="button" data-materi-chat-prompt="${escapeHtml(prompt)}">
          ${escapeHtml(prompt)}
        </button>
      `)
      .join("");
  }

  function renderMaterialChatThread(threadElement, messages) {
    threadElement.innerHTML = "";

    messages.forEach((message) => {
      const messageElement = document.createElement("article");
      messageElement.className = `materi-chat-message ${message.role === "user" ? "is-user" : "is-bot"}`;

      const meta = document.createElement("div");
      meta.className = "materi-chat-message-meta";
      meta.textContent = message.role === "user" ? "Pertanyaan Kamu" : "Chatbot Materi";

      const bubble = document.createElement("div");
      bubble.className = "materi-chat-bubble";

      if (message.isLoading) {
        bubble.classList.add("is-loading");
        const loadingText = document.createElement("span");
        loadingText.textContent = message.paragraphs[0] || "Sedang membaca materi";
        const dots = document.createElement("span");
        dots.className = "materi-chat-loading-dots";
        dots.innerHTML = "<span></span><span></span><span></span>";
        bubble.append(loadingText, dots);
        messageElement.classList.add("is-loading");
        messageElement.append(meta, bubble);
        threadElement.appendChild(messageElement);
        return;
      }

      message.paragraphs.forEach((paragraph) => {
        const paragraphElement = document.createElement("p");
        paragraphElement.textContent = paragraph;
        bubble.appendChild(paragraphElement);
      });

      messageElement.append(meta, bubble);
      threadElement.appendChild(messageElement);
    });

    threadElement.scrollTop = threadElement.scrollHeight;
  }

  function getSafeLink(url) {
    const value = String(url || "").trim();
    if (!value) return "";

    try {
      const parsed = new URL(value, window.location.origin);
      return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
    } catch {
      return "";
    }
  }

  function getSafeFileData(fileData) {
    const value = String(fileData || "").trim();
    return value.startsWith("data:") ? value : "";
  }

  function loadStoredItems() {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultMateriGuru));
        return [...defaultMateriGuru];
      }

      return JSON.parse(stored).map((item, index) => ({
        id: item.id || `materi-${Date.now()}-${index}`,
        kurikulumKey: item.kurikulumKey || "",
        judul: item.judul || "Materi Baru",
        deskripsi: item.deskripsi || "Belum ada deskripsi materi.",
        tanggal: item.tanggal || "-",
        sumber: item.sumber || "Materi Baru",
        link: item.link || "",
        fileData: item.fileData || "",
        fileName: item.fileName || "",
        fileType: item.fileType || "",
        fileSize: Number(item.fileSize) || 0,
        chatbotContext: item.chatbotContext || "",
        contentSections: normalizeContentSections(item.contentSections),
        sourceRefs: normalizeSourceRefs(item.sourceRefs),
        fileTextContent: item.fileTextContent || "",
        filePageMap: normalizeFilePageMap(item.filePageMap),
        pageCount: Number(item.pageCount) || 0,
        imagePages: normalizePageNumbers(item.imagePages)
      }));
    } catch {
      return [...defaultMateriGuru];
    }
  }

  function getFileExtension(fileName = "") {
    return fileName.split(".").pop()?.toLowerCase() || "";
  }

  function formatFileSize(size = 0) {
    if (!size) return "0 KB";
    if (size >= 1024 * 1024) return `${(size / (1024 * 1024)).toFixed(2)} MB`;
    return `${Math.max(1, Math.round(size / 1024))} KB`;
  }

  function canPreviewFile(item) {
    const fileType = String(item.fileType || "").toLowerCase();
    const extension = getFileExtension(item.fileName);
    return (
      fileType.startsWith("image/") ||
      fileType === "application/pdf" ||
      fileType.startsWith("text/") ||
      ["pdf", "txt", "md", "json", "csv", "png", "jpg", "jpeg", "gif", "webp", "svg"].includes(extension)
    );
  }

  function buildFilePreview(item) {
    const safeFileData = getSafeFileData(item.fileData);
    if (!safeFileData || !canPreviewFile(item)) return "";

    const fileType = String(item.fileType || "").toLowerCase();
    const extension = getFileExtension(item.fileName);
    const previewTitle = escapeHtml(item.fileName || item.judul);

    if (fileType.startsWith("image/") || ["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(extension)) {
      return `
        <section class="detail-section">
          <p class="detail-section-label">Preview File</p>
          <div class="materi-preview-card">
            <img src="${safeFileData}" alt="${previewTitle}" class="materi-preview-image">
          </div>
        </section>
      `;
    }

    return `
      <section class="detail-section">
        <p class="detail-section-label">Preview File</p>
        <div class="materi-preview-card">
          <iframe src="${safeFileData}" title="${previewTitle}" class="materi-preview-frame"></iframe>
        </div>
      </section>
    `;
  }

  function ensureMateriModal() {
    let modal = document.getElementById("materiDetailModal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.className = "modal-overlay";
    modal.id = "materiDetailModal";
    document.body.appendChild(modal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal || event.target.closest("[data-close-materi-detail]")) {
        modal.classList.remove("show");
        document.body.style.overflow = "";
      }
    });

    return modal;
  }

  function openMateriModal(item) {
    let activeMaterialProgress = markMaterialAsViewed(item);
    renderRows(materiItems);
    updateMaterialStats(materiItems);
    window.ContentPageStats?.refresh?.();

    const modal = ensureMateriModal();
    const safeLink = getSafeLink(item.link);
    const safeFileData = getSafeFileData(item.fileData);
    const hasLink = Boolean(safeLink);
    const hasFile = Boolean(safeFileData);
    const hasAttachment = hasLink || hasFile;
    const previewMarkup = buildFilePreview({ ...item, fileData: safeFileData });
    const downloadName = escapeHtml(item.fileName || item.sumber || "materi");
    const description = getMeaningfulMaterialText(item.deskripsi) || "Belum ada ringkasan materi untuk topik ini.";
    const chatPrompts = getMaterialChatPrompts(item);
    const activityCount = getMaterialActivityCount(activeMaterialProgress);
    const lastActivityAt = activeMaterialProgress?.lastActivityAt || activeMaterialProgress?.lastViewedAt || activeMaterialProgress?.viewedAt || "-";
    const unavailableFileNote = !hasAttachment && item.sumber && item.sumber !== "Materi Baru"
      ? `
        <div class="detail-note">
          <span class="detail-note-icon"><i class="fa-solid fa-circle-info"></i></span>
          <div class="detail-note-copy">
            <strong>File belum tersedia untuk dibuka</strong>
            <p>File lama untuk materi ini belum tersimpan di browser. Guru bisa unggah ulang file atau menambahkan link materi.</p>
          </div>
        </div>
      `
      : "";

    modal.innerHTML = `
      <div class="modal-card materi-detail-modal">
        <div class="modal-head">
          <div>
            <p class="eyebrow">Detail Materi</p>
            <h2>${escapeHtml(item.judul)}</h2>
            <p class="detail-subtitle">Lihat ringkasan materi, buka lampiran, lalu tanyakan isi materi langsung ke chatbot khusus topik ini.</p>
          </div>
          <button class="modal-close" type="button" data-close-materi-detail>
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="materi-detail-layout">
            <div class="materi-detail-main">
              <div class="table-actions detail-meta">
                <span class="source-pill">${escapeHtml(item.sumber)}</span>
                <span class="table-chip"><i class="fa-regular fa-calendar"></i> ${escapeHtml(item.tanggal)}</span>
                ${item.fileName ? `<span class="table-chip"><i class="fa-regular fa-file-lines"></i> ${escapeHtml(item.fileName)}</span>` : ""}
                <span class="table-chip${item.pageCount ? "" : " is-hidden"}" data-materi-page-count><i class="fa-regular fa-copy"></i> ${item.pageCount || 0} halaman</span>
              </div>
              <section class="detail-section detail-summary-card">
                <p class="detail-section-label">Ringkasan Materi</p>
                <p class="detail-copy">${escapeHtml(description)}</p>
              </section>
              ${renderMaterialContentSections(item)}
              ${renderMaterialSourceRefs(item)}
              <section class="detail-section detail-progress-card" data-materi-progress-panel>
                <div class="detail-progress-head">
                  <span class="detail-progress-icon"><i class="fa-solid fa-chart-line"></i></span>
                  <div>
                    <p class="detail-section-label">Progress Belajar</p>
                    <h3><span data-materi-activity-count>${activityCount}</span> aktivitas tercatat</h3>
                    <p data-materi-last-activity>Terakhir: ${escapeHtml(lastActivityAt)}</p>
                  </div>
                </div>
                <div class="materi-activity-list" data-materi-activity-list>
                  ${renderMaterialActivityList(activeMaterialProgress)}
                </div>
              </section>
              ${getMeaningfulMaterialText(item.chatbotContext) ? `
                <section class="detail-section detail-summary-card detail-chatbot-context">
                  <p class="detail-section-label">Catatan Guru untuk Chatbot</p>
                  <p class="detail-copy">${escapeHtml(item.chatbotContext)}</p>
                </section>
              ` : ""}
              ${hasAttachment ? `
                <section class="detail-section">
                  <p class="detail-section-label">Akses Materi</p>
                  <div class="detail-resource-list">
                    ${hasLink ? `<a href="${safeLink}" class="btn btn-soft" target="_blank" rel="noreferrer" data-materi-activity="link"><i class="fa-solid fa-link"></i> Buka Link</a>` : ""}
                    ${hasFile ? `<a href="${safeFileData}" class="btn btn-primary" target="_blank" rel="noreferrer" data-materi-activity="file"><i class="fa-solid fa-book-open-reader"></i> Buka File</a>` : ""}
                    ${hasFile ? `<a href="${safeFileData}" class="btn btn-soft" download="${downloadName}" data-materi-activity="download"><i class="fa-solid fa-download"></i> Unduh File</a>` : ""}
                    ${hasFile && item.fileSize ? `<span class="table-chip"><i class="fa-solid fa-database"></i> ${formatFileSize(item.fileSize)}</span>` : ""}
                  </div>
                </section>
              ` : unavailableFileNote}
              ${previewMarkup || (hasFile ? `
                <div class="detail-note">
                  <span class="detail-note-icon"><i class="fa-solid fa-file-arrow-down"></i></span>
                  <div class="detail-note-copy">
                    <strong>Preview belum tersedia</strong>
                    <p>File ini belum bisa dipreview langsung di browser. Gunakan tombol unduh untuk membukanya di aplikasi yang sesuai.</p>
                  </div>
                </div>
              ` : "")}
            </div>
            <aside class="materi-chat-panel">
              <div class="materi-chat-panel-head">
                <p class="detail-section-label">Chatbot Materi</p>
                <h3>Tanya isi materi ini</h3>
                <p class="materi-chat-note" data-materi-chat-note>${item.pageCount
                  ? `Chatbot ini hanya membaca materi ini. PDF sudah diindeks sampai ${item.pageCount} halaman dan bisa dipakai untuk pertanyaan tentang halaman atau gambar.`
                  : "Chatbot ini hanya membaca ringkasan, catatan guru, dan teks lampiran yang tersedia pada materi ini. Ia tidak membaca halaman lain, tugas, quiz, atau internet."
                }</p>
              </div>
              <div class="materi-chat-suggestions">
                ${renderMaterialChatSuggestions(chatPrompts)}
              </div>
              <div class="materi-chat-thread" id="materiChatThread" aria-live="polite"></div>
              <form class="materi-chat-form" id="materiChatForm">
                <label class="sr-only" for="materiChatInput">Tanya chatbot materi</label>
                <textarea id="materiChatInput" class="materi-chat-input" placeholder="Tanyakan isi materi ini, misalnya: apa inti materi ini?" rows="3"></textarea>
                <button class="btn btn-primary materi-chat-submit" type="submit">
                  <i class="fa-solid fa-paper-plane"></i> Kirim
                </button>
              </form>
            </aside>
          </div>
        </div>
      </div>
    `;

    const threadElement = modal.querySelector("#materiChatThread");
    const formElement = modal.querySelector("#materiChatForm");
    const inputElement = modal.querySelector("#materiChatInput");
    const submitButton = modal.querySelector(".materi-chat-submit");
    const pageCountChip = modal.querySelector("[data-materi-page-count]");
    const panelNote = modal.querySelector("[data-materi-chat-note]");
    const activityCountElement = modal.querySelector("[data-materi-activity-count]");
    const lastActivityElement = modal.querySelector("[data-materi-last-activity]");
    const activityListElement = modal.querySelector("[data-materi-activity-list]");
    const sessionMessages = getMaterialChatSession(item);

    renderMaterialChatThread(threadElement, sessionMessages);

    function refreshMaterialProgressPanel() {
      activeMaterialProgress = getMaterialProgressForItem(item);
      if (activityCountElement) {
        activityCountElement.textContent = String(getMaterialActivityCount(activeMaterialProgress));
      }
      if (lastActivityElement) {
        const latestActivity = activeMaterialProgress?.lastActivityAt || activeMaterialProgress?.lastViewedAt || activeMaterialProgress?.viewedAt || "-";
        lastActivityElement.textContent = `Terakhir: ${latestActivity}`;
      }
      if (activityListElement) {
        activityListElement.innerHTML = renderMaterialActivityList(activeMaterialProgress);
      }
    }

    function trackMaterialActivity(activityType, detail = "") {
      activeMaterialProgress = recordMaterialActivity(item, activityType, detail);
      renderRows(materiItems);
      refreshMaterialProgressPanel();
      window.ContentPageStats?.refresh?.();
    }

    modal.querySelectorAll("[data-materi-activity]").forEach((element) => {
      element.addEventListener("click", () => {
        trackMaterialActivity(element.dataset.materiActivity, element.textContent);
      });
    });

    modal.querySelectorAll("[data-materi-chat-prompt]").forEach((button) => {
      button.addEventListener("click", () => {
        submitMaterialQuestion(button.dataset.materiChatPrompt);
      });
    });

    async function submitMaterialQuestion(rawQuestion) {
      const question = sanitizeParagraph(rawQuestion);
      if (!question) {
        inputElement.focus();
        return;
      }

      trackMaterialActivity("ai", question);

      const defaultButtonMarkup = submitButton.innerHTML;
      inputElement.disabled = true;
      submitButton.disabled = true;
      submitButton.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Membaca Materi';

      sessionMessages.push(createChatMessage("user", [question]));
      const loadingMessage = createChatMessage("bot", ["Sedang membaca materi dan menyiapkan jawaban"], {
        isLoading: true
      });
      sessionMessages.push(loadingMessage);
      renderMaterialChatThread(threadElement, sessionMessages);

      try {
        const loadingDelay = wait(700);

        if (isPdfMaterial(item) && !normalizeFilePageMap(item.filePageMap).length && getSafeFileData(item.fileData)) {
          await Promise.all([hydratePdfKnowledgeForItem(item), loadingDelay]);
          if (item.pageCount && pageCountChip) {
            pageCountChip.classList.remove("is-hidden");
            pageCountChip.innerHTML = `<i class="fa-regular fa-copy"></i> ${item.pageCount} halaman`;
          }
          if (item.pageCount && panelNote) {
            panelNote.textContent = `Chatbot ini hanya membaca materi ini. PDF sudah diindeks sampai ${item.pageCount} halaman dan bisa dipakai untuk pertanyaan tentang halaman atau gambar.`;
          }
        } else {
          await loadingDelay;
        }

        const loadingIndex = sessionMessages.indexOf(loadingMessage);
        if (loadingIndex >= 0) {
          sessionMessages.splice(loadingIndex, 1);
        }
        sessionMessages.push(createChatMessage("bot", answerMaterialQuestion(question, item)));
        renderMaterialChatThread(threadElement, sessionMessages);
        inputElement.value = "";
      } catch {
        const loadingIndex = sessionMessages.indexOf(loadingMessage);
        if (loadingIndex >= 0) {
          sessionMessages.splice(loadingIndex, 1);
        }
        sessionMessages.push(createChatMessage("bot", [
          "Maaf, materi ini belum bisa saya baca sepenuhnya sekarang.",
          "Saya masih bisa membantu dari ringkasan atau catatan guru yang tersedia. Coba tanyakan bagian inti materi atau poin pentingnya."
        ]));
        renderMaterialChatThread(threadElement, sessionMessages);
      } finally {
        inputElement.disabled = false;
        submitButton.disabled = false;
        submitButton.innerHTML = defaultButtonMarkup;
        inputElement.focus();
      }
    }

    formElement.addEventListener("submit", (event) => {
      event.preventDefault();
      submitMaterialQuestion(inputElement.value);
    });

    inputElement.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        submitMaterialQuestion(inputElement.value);
      }
    });

    modal.classList.add("show");
    document.body.style.overflow = "hidden";
    inputElement.focus();
  }

  function getMaterialIconClass(item) {
    const key = String(item.kurikulumKey || "").toLowerCase();
    const title = normalizeText(item.judul);

    if (key === "algoritma" || title.includes("algoritma")) return "fa-solid fa-diagram-project";
    if (key === "flowchart" || title.includes("flowchart")) return "fa-solid fa-sitemap";
    if (key === "pseudocode" || title.includes("pseudocode")) return "fa-solid fa-list-ol";
    if (key === "html" || title.includes("html")) return "fa-brands fa-html5";
    if (key === "css" || title.includes("css")) return "fa-brands fa-css3-alt";
    if (key === "javascript" || title.includes("javascript")) return "fa-brands fa-js";
    if (key === "python" || title.includes("python")) return "fa-brands fa-python";
    if (key === "php" || title.includes("php")) return "fa-brands fa-php";
    if (key === "java" || title.includes("java")) return "fa-brands fa-java";
    if (key === "database" || title.includes("database")) return "fa-solid fa-database";
    if (key === "mysql" || title.includes("mysql")) return "fa-solid fa-server";
    return "fa-solid fa-book-open-reader";
  }

  function getMaterialChapterMeta(item, index) {
    return {
      number: index + 1,
      label: item.kurikulumKey ? `Bab ${index + 1}` : "Materi Guru"
    };
  }

  function renderRows(items) {
    if (!items.length) {
      materiListBody.innerHTML = '<div class="materi-chapter-empty">Belum ada materi yang tersedia.</div>';
      updateMaterialStats(items);
      return;
    }

    const { progress } = getMaterialProgressSummary(items);
    updateMaterialStats(items);

    materiListBody.innerHTML = items.map((item, index) => {
      const searchValue = `${item.judul} ${item.deskripsi} ${item.tanggal} ${item.sumber} ${item.fileName || ""} ${getMaterialContentText(item)}`.toLowerCase();
      const viewed = progress[item.id];
      const activityCount = getMaterialActivityCount(viewed);
      const chapter = getMaterialChapterMeta(item, index);
      const hasContent = normalizeContentSections(item.contentSections).length > 0 || getMeaningfulMaterialText(item.chatbotContext);
      const statusLabel = viewed ? "Selesai" : "Terbuka";
      return `
        <article class="materi-chapter-card${viewed ? " is-complete" : ""}" data-search="${escapeHtml(searchValue)}">
          <div class="materi-chapter-card-bg" aria-hidden="true"></div>
          <div class="materi-chapter-meta">
            <span class="materi-chapter-number">${chapter.number}</span>
            <span class="materi-chapter-pill">${escapeHtml(chapter.label)}</span>
            <span class="materi-chapter-status${viewed ? " is-done" : ""}">${statusLabel}</span>
          </div>
          <div class="materi-chapter-icon"><i class="${getMaterialIconClass(item)}"></i></div>
          <h3>${escapeHtml(item.judul)}</h3>
          <p>${escapeHtml(item.deskripsi)}</p>
          <div class="materi-chapter-foot">
            <span>${hasContent ? "Isi materi tersedia" : "Ringkasan tersedia"}</span>
            ${viewed
              ? `<strong>${activityCount} aktivitas belajar</strong>`
              : "<strong>Mulai Bab</strong>"
            }
          </div>
          ${viewed ? `<small class="materi-chapter-note"><i class="fa-solid fa-circle-check"></i> Terakhir dibuka ${escapeHtml(viewed.lastViewedAt || viewed.viewedAt || "")}</small>` : ""}
          <div class="materi-chapter-action">
            <button class="btn ${viewed ? "btn-soft" : "btn-primary"}" type="button" data-materi-detail="${escapeHtml(item.id)}">
              <i class="fa-solid ${viewed ? "fa-eye" : "fa-book-open-reader"}"></i>
              ${viewed ? "Buka Lagi" : "Buka Materi"}
            </button>
          </div>
        </article>
      `;
    }).join("");
  }

  let materiItems = loadStoredItems();
  renderRows(materiItems);

  async function refreshMateriFromServer() {
    if (!window.CodeBuddyContentClient) return;

    try {
      await window.CodeBuddyProgressClient?.syncLocalStudentProgress?.("materi").catch(() => 0);
      const [serverMateri] = await Promise.all([
        window.CodeBuddyContentClient.fetchItems("materi"),
        window.CodeBuddyProgressClient?.fetchProgress?.("materi", { studentOnly: true }).catch(() => null)
      ]);
      materiItems = serverMateri;
      renderRows(materiItems);
      window.ContentPageStats?.refresh?.();
    } catch {
      // Tetap gunakan data lokal ketika backend belum aktif.
    }
  }

  refreshMateriFromServer();

  materiListBody.addEventListener("click", (event) => {
    const button = event.target.closest("[data-materi-detail]");
    if (!button) return;

    const item = materiItems.find((entry) => entry.id === button.dataset.materiDetail);
    if (item) {
      openMateriModal(item);
    }
  });

  materiSearch?.addEventListener("input", function() {
    const keyword = this.value.trim().toLowerCase();
    Array.from(materiListBody.querySelectorAll(".materi-chapter-card")).forEach((card) => {
      card.style.display = card.dataset.search.includes(keyword) ? "" : "none";
    });
  });

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === MATERIAL_PROGRESS_KEY) {
      window.location.reload();
    }
  });
})();
