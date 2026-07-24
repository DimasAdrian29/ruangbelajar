(function() {
  const PDF_JS_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
  const PDF_WORKER_URL = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  const MAX_PDF_PAGE_TEXT_LENGTH = 1200;
  const MAX_PDF_TOTAL_TEXT_LENGTH = 20000;
  let pdfJsLoaderPromise = null;

  function isPdfFile(fileName = "", fileType = "") {
    const extension = String(fileName || "").split(".").pop()?.toLowerCase() || "";
    return String(fileType || "").toLowerCase() === "application/pdf" || extension === "pdf";
  }

  function sanitizePdfText(text) {
    return String(text || "")
      .replace(/\r/g, "")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\s+/g, " ")
      .trim();
  }

  function truncateText(text, maxLength) {
    const normalized = sanitizePdfText(text);
    return normalized.length > maxLength ? `${normalized.slice(0, maxLength - 1).trimEnd()}...` : normalized;
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === "true") {
          resolve();
          return;
        }

        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error("Library PDF gagal dimuat.")), { once: true });
        return;
      }

      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.addEventListener("load", () => {
        script.dataset.loaded = "true";
        resolve();
      }, { once: true });
      script.addEventListener("error", () => reject(new Error("Library PDF gagal dimuat.")), { once: true });
      document.head.appendChild(script);
    });
  }

  async function ensurePdfJsLoaded() {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
      return window.pdfjsLib;
    }

    if (!pdfJsLoaderPromise) {
      pdfJsLoaderPromise = loadScript(PDF_JS_URL).then(() => {
        if (!window.pdfjsLib) {
          throw new Error("PDF.js tidak tersedia.");
        }

        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_URL;
        return window.pdfjsLib;
      });
    }

    return pdfJsLoaderPromise;
  }

  function dataUrlToUint8Array(dataUrl) {
    const source = String(dataUrl || "");
    const base64Index = source.indexOf("base64,");
    if (!source.startsWith("data:") || base64Index === -1) {
      throw new Error("Format file PDF tidak valid.");
    }

    const base64 = source.slice(base64Index + 7);
    const binary = window.atob(base64);
    const length = binary.length;
    const bytes = new Uint8Array(length);

    for (let index = 0; index < length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }

    return bytes;
  }

  function countPdfImages(pdfjsLib, operatorList) {
    if (!operatorList?.fnArray || !pdfjsLib?.OPS) return 0;

    const imageOperators = new Set([
      pdfjsLib.OPS.paintImageXObject,
      pdfjsLib.OPS.paintImageXObjectRepeat,
      pdfjsLib.OPS.paintInlineImageXObject,
      pdfjsLib.OPS.paintInlineImageXObjectGroup,
      pdfjsLib.OPS.paintImageMaskXObject,
      pdfjsLib.OPS.paintImageMaskXObjectRepeat,
      pdfjsLib.OPS.paintSolidColorImageMask
    ].filter((value) => typeof value === "number"));

    return operatorList.fnArray.reduce((count, fn) => count + (imageOperators.has(fn) ? 1 : 0), 0);
  }

  async function extractPdfKnowledgeFromDataUrl(dataUrl) {
    const pdfjsLib = await ensurePdfJsLoaded();
    const loadingTask = pdfjsLib.getDocument({
      data: dataUrlToUint8Array(dataUrl),
      useWorkerFetch: true,
      isEvalSupported: false
    });

    const pdfDocument = await loadingTask.promise;
    const pageCount = Number(pdfDocument.numPages) || 0;
    const imagePages = [];
    const filePageMap = [];
    const combinedText = [];
    let totalTextLength = 0;

    try {
      for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
        const page = await pdfDocument.getPage(pageNumber);
        let pageText = "";
        let imageCount = 0;

        try {
          const textContent = await page.getTextContent();
          pageText = truncateText(
            textContent.items.map((item) => item.str || "").join(" "),
            MAX_PDF_PAGE_TEXT_LENGTH
          );
        } catch {
          pageText = "";
        }

        try {
          const operatorList = await page.getOperatorList();
          imageCount = countPdfImages(pdfjsLib, operatorList);
        } catch {
          imageCount = 0;
        }

        if (imageCount > 0) {
          imagePages.push(pageNumber);
        }

        if (pageText || imageCount > 0) {
          filePageMap.push({
            pageNumber,
            text: pageText,
            imageCount
          });
        }

        if (pageText && totalTextLength < MAX_PDF_TOTAL_TEXT_LENGTH) {
          const prefix = `Halaman ${pageNumber}: `;
          const available = MAX_PDF_TOTAL_TEXT_LENGTH - totalTextLength - prefix.length;
          if (available > 0) {
            const excerpt = truncateText(pageText, available);
            combinedText.push(`${prefix}${excerpt}`);
            totalTextLength += prefix.length + excerpt.length;
          }
        }

        page.cleanup?.();
      }
    } finally {
      pdfDocument.cleanup?.();
      pdfDocument.destroy?.();
      loadingTask.destroy?.();
    }

    return {
      pageCount,
      imagePages,
      filePageMap,
      fileTextContent: combinedText.join("\n\n")
    };
  }

  window.materiPdfUtils = {
    isPdfFile,
    ensurePdfJsLoaded,
    extractPdfKnowledgeFromDataUrl
  };
})();
