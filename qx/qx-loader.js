// QX -> Surge compatibility loader.
// Surge module passes the original Quantumult X script URL via $argument.
// This loader fetches that script and runs it with QX-style globals
// ($prefs / $notify / $task.fetch / $done normalization) mapped onto Surge APIs.
(function () {
  var scriptURL = (typeof $argument === "string" ? $argument : "").trim();
  if (!scriptURL) { $done({}); return; }

  var doneCalled = false;
  function qxDone(result) {
    if (doneCalled) return;
    doneCalled = true;
    result = result || {};
    // QX echo-response style: $done({status: "HTTP/1.1 200 OK", headers, body})
    if (result.status !== undefined && result.response === undefined &&
        (result.headers !== undefined || result.body !== undefined)) {
      var code = parseInt(String(result.status).replace(/[^0-9]/g, ""), 10) || 200;
      $done({ response: { status: code, headers: result.headers || {}, body: result.body || "" } });
      return;
    }
    // QX response-body style: $done({body}) / $done({headers, body})
    if (typeof $response !== "undefined" && result.body !== undefined && result.response === undefined) {
      var out = { body: result.body };
      if (result.headers) out.headers = result.headers;
      $done(out);
      return;
    }
    $done(result);
  }

  var $prefs = {
    valueForKey: function (key) {
      var v = $persistentStore.read(key);
      return v === null || v === undefined ? null : v;
    },
    setValueForKey: function (value, key) {
      return $persistentStore.write(value === null || value === undefined ? "" : String(value), key);
    },
    removeValueForKey: function (key) {
      return $persistentStore.write(null, key);
    }
  };

  function $notify(title, subtitle, body) {
    $notification.post(title || "", subtitle || "", body || "");
  }

  var $task = {
    fetch: function (options) {
      if (typeof options === "string") options = { url: options };
      return new Promise(function (resolve, reject) {
        var method = (options.method || "GET").toUpperCase();
        var params = {
          url: options.url,
          headers: options.headers || {},
          timeout: options.timeout || 30
        };
        if (options.body !== undefined) params.body = options.body;
        var fn = $httpClient[method.toLowerCase()] || $httpClient.get;
        fn.call($httpClient, params, function (error, response, data) {
          if (error) { reject(error); return; }
          resolve({
            statusCode: response.status,
            status: response.status,
            headers: response.headers || {},
            body: data || ""
          });
        });
      });
    }
  };

  // Normalize $response for QX scripts expecting statusCode.
  var responseObj = (typeof $response !== "undefined") ? $response : undefined;
  if (responseObj && responseObj.statusCode === undefined && responseObj.status !== undefined) {
    responseObj.statusCode = responseObj.status;
  }
  var requestObj = (typeof $request !== "undefined") ? $request : undefined;

  var urls = [];
  var m = /^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/(?:refs\/heads\/)?([^/]+)\/(.+)$/.exec(scriptURL.split("?")[0]);
  if (m) urls.push("https://cdn.jsdelivr.net/gh/" + m[1] + "/" + m[2] + "@" + m[3] + "/" + m[4]);
  urls.push(scriptURL);
  function fetchScript(i) {
    if (i >= urls.length) { qxDone({}); return; }
    $httpClient.get({ url: urls[i], timeout: 15 }, function (error, response, data) {
      if (error || !data) { fetchScript(i + 1); return; }
      runScript(data);
    });
  }
  function runScript(data) {
    try {
      var run = new Function(
        "$prefs", "$notify", "$task", "$done", "$request", "$response", "$argument",
        data
      );
      var ret = run($prefs, $notify, $task, qxDone, requestObj, responseObj, $argument);
      if (ret && typeof ret.then === "function") {
        ret.then(function () { /* script calls $done itself */ },
                 function () { qxDone({}); });
      }
    } catch (e) {
      qxDone({});
    }
  }
  fetchScript(0);
})();
