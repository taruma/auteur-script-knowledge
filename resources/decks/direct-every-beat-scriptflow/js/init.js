(function () {
  if (window.location.protocol === 'file:') {
    var banner = document.createElement('div');
    banner.className = 'file-protocol-banner';
    banner.innerHTML =
      '<strong>Local HTTP Server Required:</strong> Browser security blocks loading external Markdown slides over <code>file://</code>. ' +
      'Run <code>python -m http.server 8080</code> inside <code>deck/</code> and open <code>http://localhost:8080</code>.';
    document.body.prepend(banner);
    return;
  }

  async function bootDeck() {
    var sections = Array.from(document.querySelectorAll('.slides section[data-markdown]'));
    await Promise.all(
      sections.map(async function (sec) {
        var url = sec.getAttribute('data-markdown');
        if (!url) return;
        var res = await fetch(url);
        if (!res.ok) return;
        var md = await res.text();
        md = md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n+/, '');
        var tpl = document.createElement('script');
        tpl.type = 'text/template';
        tpl.textContent = md;
        sec.replaceChildren(tpl);
        sec.setAttribute('data-markdown', '');
      })
    );

    Reveal.initialize({
      width: 1280,
      height: 720,
      margin: 0.08,
      center: true,
      hash: true,
      slideNumber: 'c/t',
      transition: 'fade',
      controls: true,
      progress: true,
      plugins: [RevealMarkdown, RevealHighlight, RevealNotes, RevealSearch]
    });
  }

  bootDeck();
})();
