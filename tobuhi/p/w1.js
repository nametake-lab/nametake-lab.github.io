// W1 リンクのページ（UI設計書 7.9、アーキテクチャ設計書 6.3・6.4）
// - リンクの中身は # 以降にあり、サーバーには送られない。ここではページの中だけで読む
// - 中身は誰でも作れるので、すべて確かめる。文字は textContent で出し、innerHTML は使わない
// - 形と確かめ方は、アプリの PinLink.read と同じにする
(function () {
  "use strict";
  var ja = (navigator.language || "").toLowerCase().indexOf("ja") === 0;
  var T = ja ? {
    title: "集合場所", titleMemo: "{memo}で待ち合わせ", place: "集合場所",
    store: "App Store で入手", maps: "地図アプリで開く",
    again: "アプリを入れたら、もう一度このリンクを開いてください",
    invalid: "このリンクは開けません。リンクが途中で切れているかもしれません。",
    expired: "このピンは期限が過ぎています。送った人に、新しいリンクを送ってもらってください。",
    meeting: "集合 {time}", about: "烽 Tobuhi について", until: "{time} まで有効"
  } : {
    title: "Meeting place", titleMemo: "Meet at {memo}", place: "Meeting place",
    store: "Get it on the App Store", maps: "Open in Maps",
    again: "After installing the app, open this link again.",
    invalid: "This link can't be opened. It may have been cut off.",
    expired: "This pin has expired. Ask the sender for a new link.",
    meeting: "Meet at {time}", about: "About Tobuhi", until: "Valid until {time}"
  };
  var VERSION = "1", MAX_FRAGMENT = 4000, MAX_PINS = 10, MEMO_LENGTH = 30, MAX_LIFETIME = 7 * 24 * 3600;
  var $ = function (id) { return document.getElementById(id); };

  if (!ja) {
    document.documentElement.lang = "en";
    $("about").href = "/tobuhi/en/";
  }
  $("store").textContent = T.store;
  $("maps").textContent = T.maps;
  $("again").textContent = T.again;
  $("about").textContent = T.about;
  $("title").textContent = T.title;

  function sanitize(text) {
    var out = "";
    for (var ch of text) {
      var c = ch.codePointAt(0);
      if (c < 0x20 || (c >= 0x7f && c <= 0x9f)) continue;            // 制御文字
      if (c >= 0x202a && c <= 0x202e) continue;                      // 文字の向きの制御
      if (c >= 0x2066 && c <= 0x2069) continue;
      if (c === 0x2028 || c === 0x2029) continue;                    // 行・段落の区切り
      out += ch;
    }
    return Array.from(out.trim()).slice(0, MEMO_LENGTH).join("");
  }

  function number(text) {
    if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
    var n = Number(text);
    return isFinite(n) ? n : null;
  }

  function parse(fragment, now) {
    if (!fragment || fragment.length > MAX_FRAGMENT) return null;
    var parts = fragment.split("~");
    if (parts.length < 2 || parts.length > MAX_PINS + 1 || parts[0] !== VERSION) return null;
    var items = [];
    for (var i = 1; i < parts.length; i++) {
      var f = parts[i].split(",");
      if (f.length !== 8) return null;
      var lat = number(f[0]), lon = number(f[1]), expiry = number(f[3]);
      if (lat === null || lon === null || expiry === null) return null;
      if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
      var memo;
      try { memo = decodeURIComponent(f[7]); } catch (e) { return null; }
      var meeting = number(f[4]);
      if (meeting !== null && Math.abs(meeting - now) > MAX_LIFETIME) meeting = null;
      items.push({
        lat: lat, lon: lon,
        expiresAt: Math.min(expiry, now + MAX_LIFETIME),
        meeting: meeting,
        memo: sanitize(memo)
      });
    }
    var alive = items.filter(function (p) { return p.expiresAt > now; });
    return alive.length ? alive : "expired";
  }

  function mapsURL(p) {
    var q = new URLSearchParams();
    q.set("ll", p.lat.toFixed(6) + "," + p.lon.toFixed(6));
    q.set("q", p.memo || T.place);
    return "https://maps.apple.com/?" + q.toString();
  }

  function time(seconds) {
    return new Date(seconds * 1000).toLocaleString(ja ? "ja-JP" : "en-US",
      { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" });
  }

  var now = Math.floor(Date.now() / 1000);
  var result = parse(location.hash.slice(1), now);
  if (result === null) {
    $("status").textContent = T.invalid;
    return;
  }
  if (result === "expired") {
    $("status").textContent = T.expired;
    return;
  }
  var first = result[0];
  $("title").textContent = first.memo ? T.titleMemo.replace("{memo}", first.memo) : T.title;
  if (first.meeting !== null) {
    $("meeting").textContent = T.meeting.replace("{time}", time(first.meeting));
    $("meeting").hidden = false;
  }
  $("status").textContent = T.until.replace("{time}", time(first.expiresAt));
  $("maps").href = mapsURL(first);
  $("maps").hidden = false;
  if (result.length > 1) {
    var list = $("pins");
    result.forEach(function (p) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = mapsURL(p);
      a.textContent = p.memo || T.place;
      li.appendChild(a);
      list.appendChild(li);
    });
    list.hidden = false;
  }
})();
