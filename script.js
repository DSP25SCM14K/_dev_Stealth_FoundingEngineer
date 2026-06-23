const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const buildSteps = [
  "shape the smallest useful product",
  "connect AI behavior to a real workflow",
  "turn the prototype into stable contracts",
  "ship, observe, and learn from production",
  "move to the next highest-leverage constraint",
];

const dynamicLine = document.querySelector("#dynamic-line");
let stepIndex = 0;

if (dynamicLine && !reducedMotion) {
  window.setInterval(() => {
    dynamicLine.animate(
      [
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-5px)", offset: 0.45 },
        { opacity: 0, transform: "translateY(5px)", offset: 0.55 },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 520, easing: "ease" }
    );
    stepIndex = (stepIndex + 1) % buildSteps.length;
    window.setTimeout(() => {
      dynamicLine.textContent = buildSteps[stepIndex];
    }, 260);
  }, 3400);
}

const countObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const node = entry.target;
      const target = Number(node.dataset.count);
      const suffix = node.dataset.suffix || "";
      const decimal = String(target).includes(".");
      const duration = reducedMotion ? 1 : 1200;
      const start = performance.now();

      const update = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = target * eased;
        node.textContent = `${decimal ? current.toFixed(2) : Math.round(current).toLocaleString()}${suffix}`;
        if (progress < 1) requestAnimationFrame(update);
      };

      requestAnimationFrame(update);
      countObserver.unobserve(node);
    });
  },
  { threshold: 0.5 }
);

document.querySelectorAll("[data-count]").forEach((element) => countObserver.observe(element));

const filterButtons = document.querySelectorAll(".filter");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    projectCards.forEach((card) => {
      const categories = card.dataset.category.split(" ");
      card.classList.toggle("hidden", filter !== "all" && !categories.includes(filter));
    });
  });
});

const hero = document.querySelector(".hero");
const heroImage = document.querySelector(".hero-image");

if (hero && heroImage && !reducedMotion) {
  hero.addEventListener("pointermove", (event) => {
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroImage.style.transform = `scale(1.045) translate(${x * -8}px, ${y * -6}px)`;
  });
  hero.addEventListener("pointerleave", () => {
    heroImage.style.transform = "";
  });
}

const canvas = document.querySelector("#build-field");
const context = canvas?.getContext("2d");

if (canvas && context && !reducedMotion) {
  const nodes = [];
  const pointer = { x: -1000, y: -1000 };
  let width = 0;
  let height = 0;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    nodes.length = 0;
    const count = Math.min(52, Math.floor(width / 30));
    for (let index = 0; index < count; index += 1) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        radius: Math.random() * 1.15 + 0.35,
      });
    }
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    nodes.forEach((node, index) => {
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < -10) node.x = width + 10;
      if (node.x > width + 10) node.x = -10;
      if (node.y < -10) node.y = height + 10;
      if (node.y > height + 10) node.y = -10;

      context.beginPath();
      context.fillStyle = "rgba(124, 234, 180, 0.26)";
      context.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      context.fill();

      nodes.slice(index + 1).forEach((neighbor) => {
        const distance = Math.hypot(node.x - neighbor.x, node.y - neighbor.y);
        if (distance < 118) {
          context.beginPath();
          context.strokeStyle = `rgba(76, 217, 229, ${0.068 * (1 - distance / 118)})`;
          context.moveTo(node.x, node.y);
          context.lineTo(neighbor.x, neighbor.y);
          context.stroke();
        }
      });

      const pointerDistance = Math.hypot(node.x - pointer.x, node.y - pointer.y);
      if (pointerDistance < 135) {
        context.beginPath();
        context.strokeStyle = `rgba(242, 184, 95, ${0.16 * (1 - pointerDistance / 135)})`;
        context.moveTo(node.x, node.y);
        context.lineTo(pointer.x, pointer.y);
        context.stroke();
      }
    });
    requestAnimationFrame(draw);
  };

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  window.addEventListener("pointerleave", () => {
    pointer.x = -1000;
    pointer.y = -1000;
  });
  resize();
  draw();
}
