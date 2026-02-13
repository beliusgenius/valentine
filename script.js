document.addEventListener("DOMContentLoaded", () => {
  const yesBtn = document.getElementById("btn-yes");
  const noBtn = document.getElementById("btn-no");
  const hint = document.getElementById("think-again-text");
  const cardContent = document.getElementById("card-content");
  const heartsLayer = document.getElementById("hearts-layer");

  let noClickCount = 0;
  let confettiStarted = false;
  let activeHearts = 0;
  const MAX_HEARTS = 760;

  if (!yesBtn || !noBtn || !hint || !cardContent || !heartsLayer) {
    return;
  }

  /* ===== ЛОГИКА КНОПКИ "ПОСМОТРИМ" ===== */
  noBtn.addEventListener("click", () => {
    noClickCount += 1;

    // Показать подсказку с лёгким fade-in
    showThinkAgainHint();

    // Увеличивать кнопку "Да" с каждым кликом
    growYesButton(noClickCount);
  });

  /* ===== ЛОГИКА КНОПКИ "ДА" ===== */
  yesBtn.addEventListener("click", () => {
    showSuccessState();
    launchHeartConfetti();
  });

  function showThinkAgainHint() {
    // Чтобы можно было переигрывать анимацию, временно убираем класс
    hint.classList.remove("visible");
    // Форсируем перерисовку
    // eslint-disable-next-line no-unused-expressions
    hint.offsetHeight;
    hint.classList.add("visible");
  }

  function growYesButton(clicks) {
    const baseScale = 1;
    const step = 0.18; // плавный, но заметный рост
    const maxScale = 2.0; // верхняя граница размера (частичное перекрытие)

    const rawScale = baseScale + clicks * step;
    const clampedScale = Math.min(rawScale, maxScale);

    yesBtn.style.position = "relative";
    yesBtn.style.zIndex = "2";

    // Плавный сдвиг вправо, чтобы "Да" игриво нависала над "Посмотрим",
    // но не полностью её закрывала
    const shiftX = Math.min(clicks * 1.9, 20); // в пикселях

    yesBtn.style.transform = `scale(${clampedScale}) translateX(${shiftX}px)`;
    yesBtn.style.transition =
      "transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1), z-index 150ms ease";
  }

  function showSuccessState() {
    cardContent.innerHTML = "";

    const title = document.createElement("h1");
    title.className = "success-title";
    title.textContent = "не сомневался, что ты нажмешь сюда 💋";

    const videoWrapper = document.createElement("div");
    videoWrapper.className = "video-wrapper";

    const video = document.createElement("video");
    video.src = "assets/catcat.mp4";
    video.autoplay = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;

    videoWrapper.appendChild(video);

    // Блок с текстом "мы?" и вторым видео
    const secondSection = document.createElement("div");
    secondSection.className = "second-section";

    const secondText = document.createElement("p");
    secondText.className = "second-text";
    secondText.textContent = "мы?";

    const videoWrapper2 = document.createElement("div");
    videoWrapper2.className = "video-wrapper video-wrapper-second";

    const video2 = document.createElement("video");
    video2.src = "assets/video2.mp4";
    video2.autoplay = true;
    video2.muted = true;
    video2.loop = true;
    video2.playsInline = true;

    videoWrapper2.appendChild(video2);
    secondSection.appendChild(secondText);
    secondSection.appendChild(videoWrapper2);

    cardContent.appendChild(title);
    cardContent.appendChild(videoWrapper);
    cardContent.appendChild(secondSection);

    // Запуск fade-in анимации для второго блока
    setTimeout(() => {
      secondSection.classList.add("visible");
    }, 100);
  }

  function launchHeartConfetti() {
    if (confettiStarted) return;
    confettiStarted = true;

    const totalDuration = 5000; // 5 секунд общего эффекта
    const phase1Duration = 1500;
    const phase2Duration = totalDuration - phase1Duration;

    const isMobile =
      window.matchMedia &&
      window.matchMedia("(max-width: 600px)").matches;

    const emojis = [
      "💖",
      "💗",
      "💓",
      "💕",
      "💘",
      "🌸",
      "✨",
      "🐾",
      "😽",
      "💋",
      "🐈‍⬛",
      "🐈",
      "☕️",
    ];

    const viewportWidth = window.innerWidth || 375;

    // Интервалы спавна для двух фаз
    const mobileOffset = isMobile ? 25 : 0;

    const phase1IntervalMs = 40 + mobileOffset; // ~35–55 мс
    const phase2IntervalMs = 110 + mobileOffset; // ~90–140 мс

    const startTime = performance.now();

    function spawnHeart() {
      if (activeHearts >= MAX_HEARTS) return;

      const now = performance.now();
      if (now - startTime > totalDuration) return;

      const heart = document.createElement("span");
      heart.className = "flying-heart";
      heart.textContent =
        emojis[Math.floor(Math.random() * emojis.length)];

      const startX = Math.random() * viewportWidth;
      const fontSize = 18 + Math.random() * 18; // 18–36 px
      const fallDuration = 2.8 + Math.random() * 2; // 2.8–4.8 s
      const opacity = 0.7 + Math.random() * 0.25; // 0.7–0.95

      heart.style.left = `${startX}px`;
      heart.style.top = "-30px";
      heart.style.fontSize = `${fontSize}px`;
      heart.style.opacity = opacity.toFixed(2);
      heart.style.animationDuration = `${fallDuration}s`;

      activeHearts += 1;
      heartsLayer.appendChild(heart);

      heart.addEventListener("animationend", () => {
        activeHearts -= 1;
        heart.remove();
      });
    }

    // Плотный "пшик" — первая фаза
    const phase1IntervalId = setInterval(spawnHeart, phase1IntervalMs);

    // Запуск второй фазы после первой
    setTimeout(() => {
      clearInterval(phase1IntervalId);

      const phase2IntervalId = setInterval(spawnHeart, phase2IntervalMs);

      setTimeout(() => {
        clearInterval(phase2IntervalId);
        // Дать частицам долететь и затем разрешить повторное использование эффекта (на случай перезапуска страницы)
        setTimeout(() => {
          confettiStarted = false;
        }, 2000);
      }, phase2Duration);
    }, phase1Duration);
  }
});

