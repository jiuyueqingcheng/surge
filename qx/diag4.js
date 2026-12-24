var urls=["https://cdn.jsdelivr.net/gh/ZenmoFeiShi/Qx@main/cmcc_sign.js","https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/cmcc_sign.js"];
function t(i,policy){
  if(i>=urls.length){$done({});return;}
  $httpClient.get({url:urls[i],timeout:10,policy:policy},function(e,r,d){
    $notification.post("diag4",policy+" "+i, e?String(e).slice(0,80):("status "+(r&&r.status)+" len "+(d?d.length:0)));
    t(i+1,policy);
  });
}
t(0,"人工智能");
