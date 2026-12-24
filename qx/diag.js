$httpClient.get({url:"https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/cmcc_sign.js?v=1.0.1",timeout:30},function(e,r,d){
  $notification.post("diag2", e?String(e):("status "+(r&&r.status)), "len "+(d?d.length:0)+" cookiehdr "+JSON.stringify(Object.keys(($request&&$request.headers)||{})));
  $done({});
});
