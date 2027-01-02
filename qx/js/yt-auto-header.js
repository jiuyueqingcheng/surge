// QX compatibility prelude (embedded, no runtime fetch)
var $prefs={valueForKey:function(k){var v=$persistentStore.read(k);return v==null?null:v;},setValueForKey:function(v,k){return $persistentStore.write(v==null?"":String(v),k);},removeValueForKey:function(k){return $persistentStore.write(null,k);}};
function $notify(t,s,b){$notification.post(t||"",s||"",b||"");}
var $task={fetch:function(o){if(typeof o==="string")o={url:o};return new Promise(function(res,rej){var m=(o.method||"GET").toUpperCase();var p={url:o.url,headers:o.headers||{},timeout:(o.timeout||30)*1000};if(o.body!==undefined)p.body=o.body;var fn=$httpClient[m.toLowerCase()]||$httpClient.get;fn.call($httpClient,p,function(e,r,d){if(e){rej(e);return;}res({statusCode:r.status,status:r.status,headers:r.headers||{},body:d||""});});});}};
if(typeof $argument!=="undefined"&&$argument&&$argument.capture===false&&(typeof $request!=="undefined"||typeof $response!=="undefined")){$done({});throw "capture disabled";}
if(typeof $response!=="undefined"&&$response&&$response.statusCode===undefined&&$response.status!==undefined)$response.statusCode=$response.status;
var headers = $request.headers || {};
var hasClientKey = false;
try {
  var config = JSON.parse($prefs.valueForKey("YouTubeConfig") || "{}");
  var platform = Object.keys(headers).some(function (name) {
    return name.toLowerCase() === "user-agent" && /music/i.test(headers[name]);
  }) ? "youtubeMusic" : "youtube";
  hasClientKey = !!(config[platform] && config[platform].clientKey);
} catch (e) {}
if (!hasClientKey) {
  Object.keys(headers).forEach(function (name) {
    if (name.toLowerCase() === "x-youtube-hot-hash-data") delete headers[name];
  });
  $done({ headers: headers });
} else {
  $done({});
}
