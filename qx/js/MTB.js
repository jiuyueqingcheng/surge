// QX compatibility prelude (embedded, no runtime fetch)
var $prefs={valueForKey:function(k){var v=$persistentStore.read(k);return v==null?null:v;},setValueForKey:function(v,k){return $persistentStore.write(v==null?"":String(v),k);},removeValueForKey:function(k){return $persistentStore.write(null,k);}};
function $notify(t,s,b){$notification.post(t||"",s||"",b||"");}
var $task={fetch:function(o){if(typeof o==="string")o={url:o};return new Promise(function(res,rej){var m=(o.method||"GET").toUpperCase();var p={url:o.url,headers:o.headers||{},timeout:(o.timeout||30)*1000};if(o.body!==undefined)p.body=o.body;var fn=$httpClient[m.toLowerCase()]||$httpClient.get;fn.call($httpClient,p,function(e,r,d){if(e){rej(e);return;}res({statusCode:r.status,status:r.status,headers:r.headers||{},body:d||""});});});}};
if(typeof $argument!=="undefined"&&$argument&&$argument.capture===false&&(typeof $request!=="undefined"||typeof $response!=="undefined")){$done({});throw "capture disabled";}
if(typeof $response!=="undefined"&&$response&&$response.statusCode===undefined&&$response.status!==undefined)$response.statusCode=$response.status;
/*
@Name：磨题帮解锁🔓会员
@Author：怎么肥事
使用方法：打开重写进软件，退出登录再重新登录
[rewrite_local]
^https:\/\/motibang\.com:8001\/api\/1\/user\/info url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/MTB.js

[MITM]
hostname = motibang.com
*/
let obj = JSON.parse($response.body);

obj.vip_plan = 1;
obj.vip_days_left = 999;
obj.is_paid = 1;
obj.is_individual_vip = 1;
obj.had_been_paid = 1;

$done({ body: JSON.stringify(obj) });
