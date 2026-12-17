// The terminal: shows what the program prints, and lets the student type input.
// No commands to learn — Run starts the program, and when it asks a question
// a blinking input line appears right where the answer goes.

export function createTerminal(el, { onSubmit }) {
  const screen = document.createElement('div');
  screen.className = 'term-screen';
  screen.setAttribute('dir', 'ltr');
  el.appendChild(screen);

  let current = null;          // span receiving normal output
  let currentStream = null;
  let queue = [];
  let scheduled = false;
  let inputRow = null;
  let placeholder = '';

  const scrollDown = () => { screen.scrollTop = screen.scrollHeight; };

  function flush() {
    scheduled = false;
    for (const { text, stream } of queue) {
      if (!current || currentStream !== stream) {
        current = document.createElement('span');
        current.className = stream === 'err' ? 'term-err' : 'term-out';
        currentStream = stream;
        screen.insertBefore(current, inputRow);
      }
      current.textContent += text;
    }
    queue = [];
    // Keep the page fast: drop the oldest output when there is a lot.
    let size = screen.textContent.length;
    while (size > 120000 && screen.firstChild && screen.firstChild !== inputRow) {
      const first = screen.firstChild;
      const len = first.textContent.length;
      if (size - len < 60000) { // cut the start of this piece instead of removing it all
        first.textContent = '…\n' + first.textContent.slice(len - (60000 - (size - len)));
        break;
      }
      size -= len;
      if (first === current) current = null;
      first.remove();
    }
    scrollDown();
  }

  function write(text, stream = 'out') {
    queue.push({ text, stream });
    if (!scheduled) { scheduled = true; requestAnimationFrame(flush); }
  }

  function system(html, kind = 'info') {
    flush();
    const div = document.createElement('div');
    div.className = `term-sys ${kind}`;
    div.dir = 'auto';
    div.innerHTML = html;
    screen.insertBefore(div, inputRow);
    current = null;
    scrollDown();
    return div;
  }

  function askInput() {
    flush();
    endInput();
    inputRow = document.createElement('span');
    inputRow.className = 'term-input-row';
    const input = document.createElement('input');
    input.className = 'term-input';
    input.spellcheck = false;
    input.autocomplete = 'off';
    input.setAttribute('aria-label', placeholder);
    input.placeholder = placeholder;
    const resize = () => { input.style.width = Math.max(input.value.length + 1, input.value ? 2 : placeholder.length + 2) + 'ch'; };
    input.addEventListener('input', resize);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const value = input.value;
        const echo = document.createElement('span');
        echo.className = 'term-echo';
        echo.textContent = value + '\n';
        screen.insertBefore(echo, inputRow);
        endInput();
        current = null;
        onSubmit(value);
      }
    });
    resize();
    inputRow.appendChild(input);
    screen.appendChild(inputRow);
    scrollDown();
    setTimeout(() => input.focus(), 0);
  }

  function endInput() {
    if (inputRow) { inputRow.remove(); inputRow = null; }
  }

  function clear() {
    queue = [];
    endInput();
    screen.innerHTML = '';
    current = null;
  }

  screen.addEventListener('click', () => {
    const i = screen.querySelector('.term-input');
    if (i) i.focus();
  });

  return {
    write, system, askInput, endInput, clear, flush,
    setPlaceholder(p) { placeholder = p; const i = screen.querySelector('.term-input'); if (i) { i.placeholder = p; } },
    get waiting() { return !!inputRow; },
  };
}
