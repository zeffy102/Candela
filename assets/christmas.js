// Mini hunt: tap something in the art to photograph it into the album below.
(function () {
  var finder = document.getElementById('finder');
  var status = document.getElementById('hunt-status');
  var items = document.querySelectorAll('.find');
  var found = 0;

  function frame(item) {
    ['left', 'top', 'width', 'height'].forEach(function (side) {
      finder.style[side] = item.style[side];
    });
    finder.classList.add('on');
    finder.classList.toggle('got', item.classList.contains('found'));
  }

  items.forEach(function (item) {
    var name = item.getAttribute('aria-label');
    item.addEventListener('pointerenter', function () { frame(item); });
    item.addEventListener('focus', function () { frame(item); });
    item.addEventListener('click', function () {
      if (!item.classList.contains('found')) {
        item.classList.add('found');
        item.setAttribute('aria-label', name + ', photographed');
        document.querySelector('.prints [data-item="' + item.dataset.item + '"]').classList.add('found');
        found += 1;
        status.textContent = found === items.length
          ? 'You photographed all six. Merry Christmas!'
          : name + ' photographed. ' + (items.length - found) + ' to go.';
      }
      frame(item);
    });
  });
})();
