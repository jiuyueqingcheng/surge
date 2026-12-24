var urls=["https://surge.168434.xyz/qx/catalog.json","https://www.baidu.com"];
function t(i){ if(i>=urls.length){$done({});return;}
 $httpClient.get({url:urls[i],timeout:10},function(e,r,d){
  $notification.post("diag5",urls[i], e?String(e).slice(0,80):("status "+(r&&r.status)+" len "+(d?d.length:0)));
  t(i+1);});}
t(0);
