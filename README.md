# 谁抢拍了？ · Who Rushed?

从架子鼓后面看一场五人乐队排练。跟着 90 BPM 演奏，试试漏一拍、抢快或拖慢，再观察前面四个人的反应。

## 直接试玩

[打开网页版，开始打鼓](https://texasforever48.github.io/who-rushed/)

下载并解压整个仓库，用支持 WebGL 2 和 Web Audio 的浏览器打开 `dist/index.html`。点“开始打鼓”解锁音频。这个文件已经包含渲染器、模型和合成音频逻辑，离线也能玩。

- 点击屏幕左右两侧、按空格或交替按 F 和 J 击鼓。按 Esc 或 P 暂停，R 重新开始。
- 右下方的节拍器图标可以单独开关提示音。连续打准四拍会重置误差积累。
- 第一关从第一次击鼓开始计时，暂停不计时。满一分钟后可以点“收尾”，继续演奏没有时间限制。“12 秒演示”只播放短片段。

## 本地开发

使用 Node.js 18 或更高版本和 npm，在仓库根目录运行

```sh
npm ci
npm test
npm run build
```

构建结果在 `dist/index.html`。修改源文件后重新构建并刷新即可。
## 自动发布

每次推送到 `main`（包括合并拉取请求），[GitHub Actions](https://github.com/Texasforever48/who-rushed/actions/workflows/static.yml) 都会安装锁定的依赖，运行测试并从源码构建游戏。测试和构建通过后，GitHub Pages 才会更新。首页和旧的 `/who-rushed/dist/index.html` 地址都可以继续使用。

线上发布无需手动提交构建文件。仓库中的 `dist/index.html` 是离线快照，想在本地运行最新源码时，请按上面的步骤重新构建。

| 文件 | 用途 |
| --- | --- |
| stage.js | Three.js 舞台、人物、镜头、表演、输入和游戏流程 |
| music.js | Web Audio 合成鼓组、伴奏及节拍器 |
| meter.mjs | 节拍位置与音频时间换算 |
| rhythm.mjs | 速度判定、漏拍和队友反应 |
| session.mjs | 演奏计时、收尾与合奏复位 |
| shell.html | 页面结构及界面样式 |
| build.cjs | 用 esbuild 打包为单文件 HTML |
| checks.mjs | 节拍、计时和反应逻辑测试 |

这是第一乐章 V4 的可独立运行版本。角色、乐器与舞台由程序生成，不需要外部模型、参考照片或录音。Three.js 的许可声明随构建文件保留。

## 开源许可

本项目采用 [MIT 许可证](./LICENSE)。分发源码或独立游戏文件时，请保留版权和许可声明。构建脚本会把项目和 Three.js 的许可声明一同写入 `dist/index.html`。
