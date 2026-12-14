var decorationSections = document.querySelectorAll(
  ".main > section:not(.hero), .page > section",
);
var decorationImages = [
  "./images/decoration/decoration01.webp",
  "./images/decoration/decoration02.webp",
  "./images/decoration/decoration03.webp",
  "./images/decoration/decoration04.webp",
  "./images/decoration/decoration05.webp",
  "./images/decoration/decoration06.webp",
  "./images/decoration/decoration07.webp",
  "./images/decoration/decoration08.webp",
  "./images/decoration/decoration09.webp",
  "./images/decoration/decoration10.webp",
  "./images/decoration/decoration11.webp",
  "./images/decoration/decoration12.webp",
  "./images/decoration/decoration13.webp",
  "./images/decoration/decoration14.webp",
  "./images/decoration/decoration15.webp",
  "./images/decoration/decoration16.webp",
  "./images/decoration/decoration17.webp",
  "./images/decoration/decoration18.webp",
  "./images/decoration/decoration19.webp",
];
var decorationSize = 60;
var decorationSafeSize = decorationSize * 1.7;

function shuffleItems(items) {
  for (var i = items.length - 1; i > 0; i -= 1) {
    var randomIndex = Math.floor(Math.random() * (i + 1));
    var currentItem = items[i];

    items[i] = items[randomIndex];
    items[randomIndex] = currentItem;
  }
}

function placeDecorations() {
  var availableImages = decorationImages.slice();
  var sections = [];
  var nextImage = 0;

  for (var i = 0; i < decorationSections.length; i += 1) {
    sections.push(decorationSections[i]);
  }

  shuffleItems(availableImages);
  shuffleItems(sections);

  for (var j = 0; j < sections.length && nextImage < availableImages.length; j += 1) {
    var section = sections[j];
    var sectionRect = section.getBoundingClientRect();
    var sectionWidth = section.offsetWidth;
    var sectionHeight = section.offsetHeight;
    var contents = section.querySelectorAll(
      "h1, h2, h3, h4, p, span, a, button, figure, img, ul, ol, dl, table, time, address, blockquote, label, summary, video, iframe, canvas, svg, .card, .work-card, .service__item, .process__item",
    );
    var occupiedAreas = [];

    for (var k = 0; k < contents.length; k += 1) {
      var content = contents[k];

      if (content.classList.contains("decoration-layer")) {
        continue;
      }

      if (content.offsetWidth === 0 || content.offsetHeight === 0) {
        continue;
      }

      occupiedAreas.push(content.getBoundingClientRect());
    }

    section.classList.add("has-decorations");

    if (sectionWidth < decorationSafeSize || sectionHeight < decorationSafeSize) {
      continue;
    }

    // 各セクションに多めに配置し、素材を使い切るまで続ける。
    var decorationCount = Math.floor(Math.random() * 5) + 8;

    for (
      var decorationNumber = 0;
      decorationNumber < decorationCount && nextImage < availableImages.length;
      decorationNumber += 1
    ) {
      var foundSpace = false;
      var attempt = 0;

      while (!foundSpace && attempt < 500) {
        var safeLeft = Math.random() * (sectionWidth - decorationSafeSize);
        var safeTop = Math.random() * (sectionHeight - decorationSafeSize);
        var rotationSpace = (decorationSafeSize - decorationSize) / 2;
        var left = safeLeft + rotationSpace;
        var top = safeTop + rotationSpace;
        var decorationArea = {
          left: sectionRect.left + safeLeft,
          top: sectionRect.top + safeTop,
          right: sectionRect.left + safeLeft + decorationSafeSize,
          bottom: sectionRect.top + safeTop + decorationSafeSize,
        };
        var overlapsContent = false;

        for (var areaIndex = 0; areaIndex < occupiedAreas.length; areaIndex += 1) {
          var area = occupiedAreas[areaIndex];

          if (
            decorationArea.left < area.right &&
            decorationArea.right > area.left &&
            decorationArea.top < area.bottom &&
            decorationArea.bottom > area.top
          ) {
            overlapsContent = true;
            break;
          }
        }

        if (!overlapsContent) {
          var decoration = document.createElement("img");

          decoration.className = "decoration-layer";
          decoration.src = availableImages[nextImage];
          decoration.alt = "";
          decoration.setAttribute("aria-hidden", "true");
          decoration.draggable = false;
          decoration.style.left = (left / sectionWidth) * 100 + "%";
          decoration.style.top = (top / sectionHeight) * 100 + "%";
          decoration.style.animationDuration =
            Math.floor(Math.random() * 26) + 45 + "s";
          decoration.style.animationDirection =
            Math.random() < 0.5 ? "normal" : "reverse";

          section.insertBefore(decoration, section.firstChild);
          occupiedAreas.push(decorationArea);
          nextImage += 1;
          foundSpace = true;
        }

        attempt += 1;
      }

      if (!foundSpace) {
        break;
      }
    }
  }
}

window.addEventListener("load", placeDecorations);
