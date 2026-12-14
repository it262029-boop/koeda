(() => {
  const heroInner = document.querySelector(".hero__inner");
  const parseJstDate = (value) => {
    const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
    if (!match) return null;

    const [, yearText, monthText, dayText] = match;
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    if (
      month < 1 ||
      month > 12 ||
      utcDate.getUTCMonth() !== month - 1 ||
      utcDate.getUTCDate() !== day
    )
      return null;

    return {
      year,
      month,
      day,
      iso: `${yearText}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      timestamp: Date.UTC(year, month - 1, day) - 9 * 60 * 60 * 1000,
    };
  };
  const exhibitionStartDate = parseJstDate("2026-12-3");
  const exhibitionEndDate = parseJstDate("2026-12-6");
  const exhibitionStart = exhibitionStartDate?.timestamp ?? NaN;
  const exhibitionEnd = exhibitionEndDate
    ? exhibitionEndDate.timestamp + 24 * 60 * 60 * 1000
    : NaN;

  const renderExhibitionNotice = () => {
    heroInner?.querySelector(".hero-notice")?.remove();
    const now = Date.now();

    if (heroInner && now >= exhibitionStart && now < exhibitionEnd) {
      const notice = document.createElement("aside");
      notice.className = "hero-notice";
      notice.setAttribute("aria-label", "開催中の展示のお知らせ");
      notice.innerHTML = `
        <p class="hero-notice__title">グループ展開催中</p>
        <p class="hero-notice__name">絵のある生活 vol.56</p>
        <p class="hero-notice__date">
          <time datetime="${exhibitionStartDate.iso}">${exhibitionStartDate.year}.${String(exhibitionStartDate.month).padStart(2, "0")}.${String(exhibitionStartDate.day).padStart(2, "0")}</time>–<time datetime="${exhibitionEndDate.iso}">${String(exhibitionEndDate.month).padStart(2, "0")}.${String(exhibitionEndDate.day).padStart(2, "0")}</time>
        </p>
        <p class="hero-notice__place">場所：UPSTAIRS GALLERY<br>東京都渋谷区恵比寿西2-18-6<br>SPビル2F</p>
        <a class="hero-notice__link" href="#news">詳しくはこちら <span aria-hidden="true">→</span></a>
      `;
      heroInner.append(notice);
    }

    const nextBoundary =
      now < exhibitionStart
        ? exhibitionStart
        : now < exhibitionEnd
          ? exhibitionEnd
          : null;
    if (nextBoundary) {
      window.setTimeout(renderExhibitionNotice, nextBoundary - now + 50);
    }
  };

  renderExhibitionNotice();

  const worksSection = document.querySelector(".works");
  const viewport = worksSection?.querySelector(".works__viewport");
  const track = worksSection?.querySelector(".works__track");
  const worksList = worksSection?.querySelector(".works__list");
  const pauseButton = worksSection?.querySelector(".works__toggle");

  if (!viewport || !track || !worksList || !pauseButton) return;

  // 作品のランダム配置処理
  const widthPattern = [210, 270, 180, 240, 300, 195, 255, 225];
  const preferredRows = [0, 7, 2, 14, 5, 11, 1, 18, 8, 4, 15, 3];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let isPaused = false;

  const updateLayout = () => {
    const items = Array.from(worksList.children).filter((item) =>
      item.matches(".works__item"),
    );
    const style = window.getComputedStyle(worksList);
    const cellWidth = parseFloat(style.gridAutoColumns) || 10;
    const cellHeight = parseFloat(style.gridAutoRows) || 10;
    const columnGap = parseFloat(style.columnGap) || 10;
    const rowGap = parseFloat(style.rowGap) || 10;
    const columnStep = cellWidth + columnGap;
    const rowStep = cellHeight + rowGap;
    const occupied = [];
    let columnCount = 0;
    let rowCount = 1;

    items.forEach((item, index) => {
      const image = item.querySelector("img");
      const ratio =
        image?.naturalWidth && image?.naturalHeight
          ? image.naturalWidth / image.naturalHeight
          : 1;
      const widthScale = Math.max(0.55, Math.min(1, window.innerWidth / 1200));
      const targetWidth =
        widthPattern[index % widthPattern.length] * widthScale;
      const columnSpan = Math.max(6, Math.round(targetWidth / columnStep));
      const renderedWidth = columnSpan * columnStep - columnGap;
      const renderedHeight = renderedWidth / ratio;
      const rowSpan = Math.max(
        1,
        Math.ceil((renderedHeight + rowGap) / rowStep),
      );
      const preferredRow = preferredRows[index % preferredRows.length];
      let placement = null;
      let bestScore = Infinity;

      for (let row = 0; row <= preferredRow + 8; row += 1) {
        const rowDistance = Math.abs(row - preferredRow);
        for (
          let column = 0;
          column <= columnCount + columnSpan + 4;
          column += 1
        ) {
          const score = column + rowDistance * 5;
          if (score >= bestScore) continue;

          let overlaps = false;
          for (let y = row; y < row + rowSpan && !overlaps; y += 1) {
            for (let x = column; x < column + columnSpan; x += 1) {
              if (occupied[y]?.[x]) {
                overlaps = true;
                break;
              }
            }
          }
          if (!overlaps) {
            placement = { column, row };
            bestScore = score;
          }
        }
      }

      if (!placement) placement = { column: columnCount, row: 0 };
      for (let y = placement.row; y < placement.row + rowSpan; y += 1) {
        occupied[y] ??= [];
        for (
          let x = placement.column;
          x < placement.column + columnSpan;
          x += 1
        ) {
          occupied[y][x] = true;
        }
      }

      item.style.gridColumn = `${placement.column + 1} / span ${columnSpan}`;
      item.style.gridRow = `${placement.row + 1} / span ${rowSpan}`;
      columnCount = Math.max(columnCount, placement.column + columnSpan);
      rowCount = Math.max(rowCount, placement.row + rowSpan);
    });
    worksList.style.setProperty(
      "--works-column-count",
      Math.max(1, columnCount),
    );
    worksList.style.setProperty("--works-row-count", rowCount);
  };

  const makeInert = (element) => {
    element.setAttribute("aria-hidden", "true");
    element.inert = true;
    element.querySelectorAll("a, button, [tabindex]").forEach((focusable) => {
      focusable.setAttribute("tabindex", "-1");
    });
  };

  const updateMarquee = () => {
    const clone = track.querySelector(".works__list--clone");
    if (!clone) return;

    const shift =
      clone.getBoundingClientRect().left -
      worksList.getBoundingClientRect().left;
    const duration = Math.max(22, shift / 34);

    track.style.setProperty("--works-marquee-shift", `${-shift}px`);
    track.style.setProperty("--works-marquee-duration", `${duration}s`);
  };

  const updatePauseButton = () => {
    track.classList.toggle("works__track--paused", isPaused);
    pauseButton.setAttribute("aria-pressed", String(isPaused));
    pauseButton.textContent = isPaused ? "再生" : "一時停止";
  };

  const rebuildMarquee = () => {
    mutationObserver.disconnect();
    worksList.querySelectorAll("img").forEach((image) => {
      if (image.complete || image.dataset.worksLayoutBound) return;
      image.dataset.worksLayoutBound = "true";
      image.addEventListener(
        "load",
        () => {
          delete image.dataset.worksLayoutBound;
          rebuildMarquee();
        },
        { once: true },
      );
    });
    track.classList.remove("works__track--marquee");
    track
      .querySelectorAll(".works__list--clone")
      .forEach((clone) => clone.remove());

    updateLayout();
    worksList.classList.add("works__list--collage");
    pauseButton.classList.toggle(
      "works__toggle--ready",
      !reducedMotion.matches,
    );

    if (!reducedMotion.matches && worksList.children.length > 0) {
      const clone = worksList.cloneNode(true);
      clone.classList.add("works__list--clone");
      makeInert(clone);
      track.append(clone);
      requestAnimationFrame(() => {
        updateMarquee();
        track.classList.add("works__track--marquee");
      });
    }

    updatePauseButton();
    mutationObserver.observe(worksList, { childList: true });
  };

  const mutationObserver = new MutationObserver(rebuildMarquee);
  mutationObserver.observe(worksList, { childList: true });

  pauseButton.addEventListener("click", () => {
    isPaused = !isPaused;
    updatePauseButton();
  });

  reducedMotion.addEventListener("change", rebuildMarquee);

  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver(() =>
      requestAnimationFrame(rebuildMarquee),
    );
    resizeObserver.observe(viewport);
  } else {
    window.addEventListener("resize", rebuildMarquee, { passive: true });
  }

  rebuildMarquee();
})();
