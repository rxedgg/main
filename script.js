const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const preorderForm = document.querySelector(".preorder-form");
const year = document.querySelector("#year");
const productStage = document.querySelector(".product-stage");

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

if (year) {
  year.textContent = new Date().getFullYear();
}

if (preorderForm) {
  preorderForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const button = preorderForm.querySelector("button");

    if (button) {
      const originalLabel = button.textContent;
      button.textContent = "You're on the list";
      button.setAttribute("disabled", "true");

      window.setTimeout(() => {
        button.textContent = originalLabel;
        button.removeAttribute("disabled");
        preorderForm.reset();
      }, 2200);
    }
  });
}

if (productStage) {
  productStage.addEventListener("pointermove", (event) => {
    const rect = productStage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    productStage.style.setProperty("--tilt-x", `${x * 10}deg`);
    productStage.style.setProperty("--tilt-y", `${y * -10}deg`);

    const jacket = productStage.querySelector(".jacket");
    if (jacket) {
      jacket.style.transform = `rotateX(${y * -8}deg) rotateY(${x * 8}deg) translateY(-4px)`;
    }
  });

  productStage.addEventListener("pointerleave", () => {
    const jacket = productStage.querySelector(".jacket");
    if (jacket) {
      jacket.style.transform = "";
    }
  });
}
