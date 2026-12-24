$httpClient.get({url:"https://cdn.jsdelivr.net/gh/ZenmoFeiShi/Qx@main/cmcc_sign.js",timeout:15},function(e,r,d){
  $notification.post("diag3", e?String(e).slice(0,120):("status "+(r&&r.status)), "len "+(d?d.length:0));
  $done({});
});
