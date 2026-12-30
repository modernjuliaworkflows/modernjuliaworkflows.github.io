/**
 * Adds a "Copy" button to every code block.
 *
 * Each <pre> is wrapped in a `.code-block` element that anchors the button,
 * so that it stays in place while long lines scroll sideways. REPL blocks are
 * copied with their prompts and output, which the Julia REPL strips on paste.
 * Browsers only expose the clipboard on HTTPS and localhost: elsewhere, no
 * buttons are added. Styles live in css/code.css.
 */
(function () {
  if (!navigator.clipboard) return;

  var COPIED_MS = 1500;

  function addCopyButton(pre) {
    var block = document.createElement("div");
    block.className = "code-block";
    pre.replaceWith(block);

    var button = document.createElement("button");
    button.className = "copy-button";
    button.type = "button";
    button.textContent = "Copy";
    block.append(pre, button);

    var resetTimer;
    button.addEventListener("click", function () {
      navigator.clipboard.writeText(pre.textContent.trimEnd()).then(function () {
        button.textContent = "Copied";
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          button.textContent = "Copy";
        }, COPIED_MS);
      });
    });
  }

  document.querySelectorAll(".content pre").forEach(addCopyButton);
})();
