// Pencarian cepat pada tabel materi, tugas, dan quiz guru.
(function() {
  function bindTableSearch(tableBodyId, placeholder) {
    const tbody = document.getElementById(tableBodyId);
    if (!tbody) return;

    const panel = tbody.closest(".panel-card");
    const tableWrap = tbody.closest(".table-wrap");
    if (!panel || !tableWrap) return;

    const toolbar = document.createElement("div");
    toolbar.className = "table-toolbar";
    toolbar.innerHTML = `
      <label class="search-inline search-table">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input type="text" placeholder="${placeholder}">
      </label>
    `;

    const input = toolbar.querySelector("input");
    panel.insertBefore(toolbar, tableWrap);

    input?.addEventListener("input", function() {
      const keyword = this.value.toLowerCase();
      Array.from(tbody.querySelectorAll("tr")).forEach((row) => {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(keyword) ? "" : "none";
      });
    });
  }

  bindTableSearch("materiGuruTableBody", "Cari materi, tanggal, atau sumber");
  bindTableSearch("tugasGuruTableBody", "Cari tugas, deadline, atau status");
  bindTableSearch("quizGuruTableBody", "Cari quiz, jumlah soal, atau status");
})();
