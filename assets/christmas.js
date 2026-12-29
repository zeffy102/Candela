// Mini hunt: the viewfinder follows the pointer, and tapping an item marks it found.
(function () {
  var room = document.getElementById('room');
  var finder = room.querySelector('.finder');
  var status = document.getElementById('hunt-status');
  var items = room.querySelectorAll('.find');
  var found = 0;

  function moveTo(x, y) {
    finder.style.left = x + 'px';
    finder.style.top = y + 'px';
  }

  function follow(e) {
    var box = room.getBoundingClientRect();
    moveTo(e.clientX - box.left, e.clientY - box.top);
  }

  room.addEventListener('pointermove', follow);
  room.addEventListener('pointerdown', follow);

  items.forEach(function (item) {
    // Keyboard users: the viewfinder jumps to the focused item
    item.addEventListener('focus', function () {
      moveTo(item.offsetLeft + item.offsetWidth / 2, item.offsetTop + item.offsetHeight / 2);
    });
    item.addEventListener('click', function () {
      if (item.classList.contains('found')) return;
      item.classList.add('found');
      document.querySelector('.hunt-list [data-item="' + item.dataset.item + '"]').classList.add('found');
      found += 1;
      if (found === items.length) {
        room.classList.add('done');
        status.textContent = 'You found all five! Merry Christmas.';
      } else {
        status.textContent = item.getAttribute('aria-label') + ' found. ' + (items.length - found) + ' to go.';
      }
    });
  });
})();
