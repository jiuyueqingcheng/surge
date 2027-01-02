// QX compatibility prelude (embedded, no runtime fetch)
var $prefs={valueForKey:function(k){var v=$persistentStore.read(k);return v==null?null:v;},setValueForKey:function(v,k){return $persistentStore.write(v==null?"":String(v),k);},removeValueForKey:function(k){return $persistentStore.write(null,k);}};
function $notify(t,s,b){$notification.post(t||"",s||"",b||"");}
var $task={fetch:function(o){if(typeof o==="string")o={url:o};return new Promise(function(res,rej){var m=(o.method||"GET").toUpperCase();var p={url:o.url,headers:o.headers||{},timeout:(o.timeout||30)*1000};if(o.body!==undefined)p.body=o.body;var fn=$httpClient[m.toLowerCase()]||$httpClient.get;fn.call($httpClient,p,function(e,r,d){if(e){rej(e);return;}res({statusCode:r.status,status:r.status,headers:r.headers||{},body:d||""});});});}};
if(typeof $argument!=="undefined"&&$argument&&$argument.capture===false&&(typeof $request!=="undefined"||typeof $response!=="undefined")){$done({});throw "capture disabled";}
if(typeof $response!=="undefined"&&$response&&$response.statusCode===undefined&&$response.status!==undefined)$response.statusCode=$response.status;
//2026/5/14

const TICKET = "6AF89DA4E2103AE383549D6BB890ABE5";
let url = $request.url;
if (/[?&]ticket=/.test(url)) {
  url = url.replace(/([?&]ticket=)[^&]*/i, "$1" + TICKET);
} else {
  url += (url.indexOf("?") >= 0 ? "&" : "?") + "ticket=" + TICKET;
}
$done({ url });
