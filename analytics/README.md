# 私人访客后台

下载本分支 ZIP，解压后双击 dashboard.html 可用模拟数据预览。地图底图来自 Natural Earth（公共领域）。线上数据只存在 Cloudflare Durable Objects 的 SQLite 存储中，切勿把密码或日志提交到 GitHub。

## 上线

使用 Node.js 22 或更新版本，进入 analytics 目录。核对 wrangler.toml 的 SITE 为主页实际来源（协议和域名，不含路径和末尾斜杠）。如使用自定义域名请修改。执行下列命令，首次部署在密码设置前返回 503。

```sh
npx wrangler@4 login
npx wrangler@4 deploy
npx wrangler@4 secret put PASSWORD
```

按提示输入密码管理器生成的 32 位随机英文字母和数字。用部署输出的 HTTPS 地址登录，用户名 admin。使用私人浏览窗口，完成后关闭全部私人窗口以清除浏览器缓存的 Basic 登录凭据。更改密码可重新运行最后一条命令。

将 index.html 中的 YOUR_WORKER_ORIGIN 替换为部署输出的 https:// 开头地址，去掉末尾斜杠。确认隐私说明符合当地法规，如需事先同意，将上报代码放在同意回调内。把修改后的 index.html 发布到 GitHub Pages。访问主页后刷新后台验证。未替换时不发送数据。

## 数据范围

每次加载记一次，浏览器禁用脚本、拒绝跟踪信号或网络拦截可能造成漏计。来源只保存域名。位置由 Cloudflare 根据 IP 估算。后台显示最近 30 天内最新 10000 条，整点后 5 分清理超过 30 天的记录，云服务备份可能另有保留期限。浏览器按北京时间分日。机器人、刷新、共享 IP 和代理会影响结果。Origin 校验无法阻止伪造上报。若流量异常，可在 Cloudflare 配置速率限制。只有持有密码的人可以通过后台读取记录，Cloudflare 账户管理员也能管理存储。
