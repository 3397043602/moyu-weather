# 墨羽的天气手帐

一个会跟着天气换画面的网页时钟。下雨时，墨羽趴在窗边，看着水珠滑到小炭团的爪尖。到了夜里，他们一起等流星。

**[下载项目 ZIP](https://github.com/3397043602/moyu-weather/archive/refs/heads/main.zip)**　·　[单文件版](./index.html)　·　[使用说明](./guide.txt)

![星夜里的墨羽和小炭团，远处的村子亮着灯](./night.jpg)

## 下载后怎么用

打开 [index.html](./index.html)，点右上角的下载按钮，再用 Edge 或 Chrome 打开下载好的文件。也可以[下载整个项目 ZIP](https://github.com/3397043602/moyu-weather/archive/refs/heads/main.zip)，解压后双击 index.html。插画、字体和动效都在这一个文件里，离线也能看。时钟走的是设备时间，标着「演示」的天气和气温是示例值。

小雨、小雪、晴天、酷暑和星夜各有横竖两幅插画。点一下画面可收起或唤出工具栏，左右滑动即可换景。设置里可以调节动效强度、轮播间隔和 12 / 24 小时制。

| 按键 | 操作 |
| --- | --- |
| `←` `→` 或 `1` 至 `5` | 切换或直接选择场景 |
| `0` | 开始自动轮播 |
| `H` | 显示或隐藏时钟 |
| `F` | 进入或退出全屏 |
| `S` | 打开设置 |

## 跟随城市天气

打开设置，在「跟随城市」里输入城市名或拼音，点「查找」。确认地区后点「启用天气」，画面会随当地天气、气温和昼夜变化，每 30 分钟更新一次。时钟仍显示设备时间。

城市查询和天气数据由 [Open-Meteo](https://open-meteo.com/) 提供。查找时会发送搜索词，启用后会发送所选城市的经纬度。页面不请求设备定位。浏览器会在本地保存偏好和所选城市，再次打开时会恢复天气更新。点「切回离线」可停止更新并清除保存的城市。

![竖屏画面预览](./portrait.jpg)

## 本地打包

直接使用只需下载 HTML。编辑 `page.html` 和 `style.css` 可调整界面，`app.js` 管理交互与天气更新，`design.js` 负责时钟与构图，`effects.js` 负责动效。插画、图标及字体以 Base64 形式保存在 `assets.json` 中。安装 Node.js 18 或更高版本后，在项目根目录运行以下命令，即可离线生成根目录的 `index.html`。

```sh
node build.cjs
```

作者 [CasJac (@JouleCarbon)](https://x.com/JouleCarbon) · [使用指南](./guide.txt) · 字体 [Bodoni Moda](./Bodoni-OFL.txt) 和 [霞鹜文楷](./Kai-OFL.txt)
