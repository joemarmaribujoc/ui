/* Column-wide hover for journey stages 01–05.
   Hovering a stage header tints every cell in that stage's column. */
(() => {
  const table = document.querySelector('.map-table');
  if (!table) return;

  document.querySelectorAll('.map-stage').forEach((btn) => {
    const cell = btn.closest('th');
    if (!cell) return;

    // Columns: 1 = row labels, 2–7 = stages 01–06. All share the same hover.
    const col = cell.cellIndex + 1;
    if (col < 2 || col > 7) return;

    const on = () => table.setAttribute('data-hover', String(col));
    const off = () => table.removeAttribute('data-hover');

    cell.addEventListener('mouseenter', on);
    cell.addEventListener('mouseleave', off);
    btn.addEventListener('focus', on);
    btn.addEventListener('blur', off);
  });
})();
