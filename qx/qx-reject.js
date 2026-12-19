// Reject helper for converted QX rules. $argument: "reject" | "reject-200" | "reject-dict" | "reject-array"
(function () {
  var kind = (typeof $argument === "string" ? $argument : "reject").trim();
  if (kind === "reject-200") {
    $done({ response: { status: 200, headers: { "Content-Type": "text/plain" }, body: "" } });
  } else if (kind === "reject-dict") {
    $done({ response: { status: 200, headers: { "Content-Type": "application/json" }, body: "{}" } });
  } else if (kind === "reject-array") {
    $done({ response: { status: 200, headers: { "Content-Type": "application/json" }, body: "[]" } });
  } else if (kind === "reject-img") {
    $done({ response: { status: 200, headers: { "Content-Type": "image/gif" }, body: "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" } });
  } else {
    $done({ response: { status: 404, headers: { "Content-Type": "text/plain" }, body: "" } });
  }
})();
