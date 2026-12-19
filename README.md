# surge

> 📚 [QX 规则库（Surge 版）](https://surge.168434.xyz/qx/) — 49 条规则，点击直接导入 Surge

Surge 模块

## 节点检查

`节点检查.sgmodule` + `node-check.js`

## 签到汇总面板

在 Surge 策略页顶部显示今日签到精简汇总：TG 面板任务、星璇自定义签到、MiniApp、网页签到四区的成功数，有失败时列出名字并变橙色，全部签完变绿色。

安装链接（在 Surge 里添加模块时粘贴）：

```
https://raw.githubusercontent.com/jiuyueqingcheng/surge/main/checkin.sgmodule
```

安装后启用模块时需要填写参数 `token`（签到汇总接口的访问 token）。数据接口为自建服务 `https://checkin.168434.xyz/summary`，未授权访问会被拒绝；没有 token 的人装了也看不到数据。

面板每 5 分钟自动刷新（打开策略页时触发），点面板可手动刷新。
