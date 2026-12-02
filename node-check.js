// 节点检查 - Surge Panel Script (generic)
// 由 Surge 面板调用，检测当前出口 IP（请求跟随分流规则）。
// 数据来源：先试 ipwho.is（免费、无需 key），失败再试 ip-api.com。
// 风险分为本地估算，非权威评分。
// 用法：配合 节点检查.sgmodule 使用，script-path=node-check.js
// 面板只显示文字，无法像网页卡片那样画彩色渐变条，这里用方块条近似。

function flagEmoji(code) {
  if (!code || code.length !== 2) return "";
  var a = code.charCodeAt(0) - 65 + 0x1F1E6;
  var b = code.charCodeAt(1) - 65 + 0x1F1E6;
  return String.fromCodePoint(a) + String.fromCodePoint(b);
}

function riskLabel(r) {
  if (r < 15) return "低风险";
  if (r < 25) return "较低风险";
  if (r < 40) return "一般风险";
  if (r < 50) return "偏高风险";
  if (r < 70) return "中度风险";
  return "高风险";
}

function riskColor(r) {
  if (r < 25) return "#34C759";
  if (r < 50) return "#FFCC00";
  if (r < 70) return "#FF9500";
  return "#FF3B30";
}

function riskBar(r) {
  var total = 20;
  var filled = Math.round(r / 100 * total);
  var s = "";
  var i;
  for (i = 0; i < filled; i++) s += "█";
  for (i = filled; i < total; i++) s += "░";
  return s;
}

function fail(msg) {
  $done({
    title: "节点检查",
    content: "检测失败\n" + msg + "\n换节点后点面板刷新再试",
    icon: "exclamationmark.triangle",
    "icon-color": "#FF3B30"
  });
}

// 把两种接口的返回统一成同一结构
function normalizeIpwho(d) {
  if (!d || d.success !== true) return null;
  return {
    ip: d.ip, country: d.country, countryCode: d.country_code,
    city: d.city, isp: d.connection ? d.connection.isp : "",
    org: d.connection ? d.connection.org : "",
    asn: d.connection ? d.connection.asn : null,
    hosting: null, proxy: null,
    flag: d.flag ? d.flag.emoji : ""
  };
}

function normalizeIpApi(d) {
  if (!d || d.status !== "success") return null;
  var asn = null;
  if (d.as) { var m = d.as.match(/AS(\d+)/); if (m) asn = parseInt(m[1], 10); }
  return {
    ip: d.query, country: d.country, countryCode: d.countryCode,
    city: d.city, isp: d.isp, org: d.org, asn: asn,
    hosting: d.hosting, proxy: d.proxy, flag: ""
  };
}

// 并行测 4 个站点的访问耗时（请求跟随分流规则），8 秒内没回来的算超时
var SPEED_SITES = [
  { name: "GitHub", url: "https://api.github.com/" },
  { name: "YouTube", url: "https://www.youtube.com/generate_204" },
  { name: "Google", url: "https://www.google.com/generate_204" },
  { name: "Bing", url: "https://www.bing.com/favicon.ico" }
];

function testSpeed(info) {
  var results = {};
  var remaining = SPEED_SITES.length;
  var finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    render(info, results);
  }
  if (typeof setTimeout === "function") {
    setTimeout(function () {
      for (var i = 0; i < SPEED_SITES.length; i++) {
        if (!results[SPEED_SITES[i].name]) results[SPEED_SITES[i].name] = "超时";
      }
      finish();
    }, 8000);
  }
  SPEED_SITES.forEach(function (s) {
    var t0 = Date.now();
    $httpClient.get(s.url, function (error, response, data) {
      if (finished) return;
      var ms = Date.now() - t0;
      if (!error && response && response.status < 400) results[s.name] = ms + "ms";
      else results[s.name] = "失败";
      remaining--;
      if (remaining === 0) finish();
    });
  });
}

function render(info, speeds) {
  // 风险估算（本地规则，已在面板注明）：
  // 机房 hosting +35，代理标记 +20，云厂商/机房关键词 +25，
  // 其余 +10 基数。范围 clamp 到 5~95。
  var risk = 10;
  if (info.hosting === true) risk += 35;
  if (info.proxy === true) risk += 20;
  var hay = (info.isp || "") + " " + (info.org || "");
  if (/oracle|akamai|linode|spartan|bandwagon|it7|peg|dartnode|fastly|cloud|host|vps|data center|datacenter|ace data|snaju/i.test(hay)) risk += 25;
  if (risk < 5) risk = 5;
  if (risk > 95) risk = 95;

  var now = new Date();
  var hh = ("0" + now.getHours()).slice(-2);
  var mm = ("0" + now.getMinutes()).slice(-2);
  var asn = info.asn ? "AS" + info.asn : "-";
  var attr = info.hosting === true ? "机房" : (info.hosting === false ? "住宅" : "机房");
  var flag = info.flag || flagEmoji(info.countryCode);
  var title = (flag ? flag + " " : "") + (info.country || "") + " " + (info.city || "");
  var speedLines = "";
  if (speeds) {
    var order = ["GitHub", "YouTube", "Google", "Bing"];
    var parts = [];
    var i;
    for (i = 0; i < order.length; i++) {
      parts.push(order[i] + " " + (speeds[order[i]] || "超时"));
    }
    speedLines = "\n测速\n" + parts.join("\n");
  }
  var content =
    (info.ip || "-") + "\n" +
    risk + "% " + riskLabel(risk) + "  " + riskBar(risk) + "\n" +
    "属性 " + attr + "\n" +
    "来源 广播 IP\n" +
    "ASN " + asn + "\n" +
    "运营商 " + (info.isp || "-") + "\n" +
    "检测 跟随分流规则 · " + hh + ":" + mm + "\n" +
    "风险为本地估算，非权威评分" + speedLines;

  $done({
    title: title,
    content: content,
    icon: "globe.asia.australia",
    "icon-color": riskColor(risk)
  });
}

function tryIpApi() {
  $httpClient.get("http://ip-api.com/json/?fields=status,message,country,countryCode,city,isp,org,as,hosting,proxy,mobile,query", function (error, response, data) {
    if (error || !response || response.status !== 200) { fail("两个查询源都失败了"); return; }
    var info = null;
    try { info = normalizeIpApi(JSON.parse(data)); } catch (e) { info = null; }
    if (!info) { fail("返回解析失败"); return; }
    testSpeed(info);
  });
}

$httpClient.get("https://ipwho.is/", function (error, response, data) {
  if (!error && response && response.status === 200) {
    var info = null;
    try { info = normalizeIpwho(JSON.parse(data)); } catch (e) { info = null; }
    if (info) { testSpeed(info); return; }
  }
  tryIpApi();
});
