document.addEventListener("click", (event) => {
  const target = event.target;

  document.querySelectorAll("details.menu[open]").forEach((menu) => {
    if (target instanceof Node && menu.contains(target)) return;
    menu.open = false;
  });
});
