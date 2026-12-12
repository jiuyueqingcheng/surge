const token = ($argument || "").trim();
$httpClient.get({
  url: "https://checkin.168434.xyz/summary",
  headers: { "Authorization": "Bearer " + token },
  timeout: 10
}, function (error, response, data) {
  if (error || !data) {
    $done({ title: "签到汇总", content: "获取失败：" + (error || "无响应"), style: "error",
            icon: "exclamationmark.triangle", "icon-color": "#FF3B30" });
    return;
  }
  try {
    const r = JSON.parse(data);
    $done({ title: r.title, content: r.content, style: r.style,
            icon: r.icon, "icon-color": r["icon-color"] });
  } catch (e) {
    $done({ title: "签到汇总", content: "数据解析失败", style: "error",
            icon: "exclamationmark.triangle", "icon-color": "#FF3B30" });
  }
});
