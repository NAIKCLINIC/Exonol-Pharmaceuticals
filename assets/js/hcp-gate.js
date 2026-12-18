/* Exonol — "For healthcare professionals only" confirmation on prescription medicine pages.
   The page carries <html class="hcp-locked"> until the visitor confirms; the choice is kept for 30 days on this device. */
(function () {
  var KEY = 'exonol_hcp_ok', DAYS = 30, root = document.documentElement;
  function ok() { try { var t = +localStorage.getItem(KEY); return t && Date.now() - t < DAYS * 864e5; } catch (e) { return false; } }
  if (ok()) { root.classList.remove('hcp-locked'); return; }
  function build() {
    var d = document.createElement('div');
    d.className = 'hcp-gate';
    d.innerHTML =
      '<div class="hcp-box" role="dialog" aria-modal="true" aria-labelledby="hcp-t" aria-describedby="hcp-d">' +
        '<span class="hcp-rx" aria-hidden="true">Rx</span>' +
        '<h2 id="hcp-t">For healthcare professionals only</h2>' +
        '<p id="hcp-d">This page has information about a prescription medicine. It is meant for registered medical practitioners, pharmacists and other healthcare professionals in India, and is not a substitute for medical advice.</p>' +
        '<p class="hcp-q">Are you a registered healthcare professional?</p>' +
        '<div class="hcp-btns"><button type="button" class="hcp-yes">Yes, I am a healthcare professional</button>' +
        '<a class="hcp-no" href="index.html">No, take me to the home page</a></div>' +
        '<p class="hcp-note">Patients: please speak to your doctor or pharmacist about any medicine.</p>' +
      '</div>';
    document.body.appendChild(d);
    var yes = d.querySelector('.hcp-yes'), no = d.querySelector('.hcp-no');
    yes.addEventListener('click', function () {
      try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      root.classList.remove('hcp-locked'); d.remove();
    });
    d.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === yes) { e.preventDefault(); no.focus(); }
      else if (!e.shiftKey && document.activeElement === no) { e.preventDefault(); yes.focus(); }
    });
    yes.focus();
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
