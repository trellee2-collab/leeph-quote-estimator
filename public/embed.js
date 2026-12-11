/**
 * Resize a Leeph quote iframe from the height message the app posts.
 * The message is only a pixel height. It does not include the prospect's answers.
 *
 * <iframe data-leeph-quote src="https://trellee2-collab.github.io/leeph-quote-estimator/?embed=1" title="Leeph Studio website quote" style="width:100%;border:0;min-height:720px"></iframe>
 * <script src="https://trellee2-collab.github.io/leeph-quote-estimator/embed.js"></script>
 */
(function () {
  var TYPE = "leeph-estimator-resize";
  window.addEventListener("message", function (event) {
    var data = event.data;
    if (!data || data.type !== TYPE || typeof data.height !== "number") return;
    if (!isFinite(data.height) || data.height < 0 || data.height > 20000) return;
    var frames = document.querySelectorAll("iframe[data-leeph-quote]");
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].contentWindow === event.source) {
        frames[i].style.height = Math.ceil(data.height) + "px";
      }
    }
  });
})();
