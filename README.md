# 娜宝指针

五张娜宝的毛绒原图，配上樱花粉或薄荷青的小箭头。用左上角的箭尖点击，娜宝会在指向链接时捧脸笑，查看帮助时歪头，后台运行时抱着枕头打盹。

![娜宝的五种表情和两套指针配色](docs/preview.png)

## 下载与使用

[Mac 版](https://github.com/0lalalala0/nabao-cursors/releases/download/v1.0.0/NaBao-Mac.zip) · [Windows 版](https://github.com/0lalalala0/nabao-cursors/releases/download/v1.0.0/NaBao-Windows.zip) · [离线试用页](https://github.com/0lalalala0/nabao-cursors/releases/download/v1.0.0/NaBao-Preview.html) · [透明 PNG 素材](https://github.com/0lalalala0/nabao-cursors/releases/download/v1.0.0/NaBao-PNG.zip)

先下载试用页，用浏览器打开，就能试着点星星、选字和拖动爱心。页面只在本地生效。两个平台的压缩包中也附有试用页和中文说明。

| 平台 | 启用 | 恢复 |
| --- | --- | --- |
| macOS | 解压后打开「娜宝指针.app」，选择颜色、大小和使用范围，点「应用到 Mac」。按 ⌘H 可隐藏窗口并继续使用。 | 点「恢复原指针」，也可以正常退出应用。 |
| Windows | 完整解压，运行 `Install.cmd`。在「鼠标属性 → 指针」中选择 `NaBao - Rose` 或 `NaBao - Mint`，点「应用」。 | 在同一位置选回原来的方案，点「应用」。 |

只想换普通指针时，Mac 选「只换箭头」。Windows 可跳过脚本，直接在「正常选择」中浏览并选择 `Rose/Arrow.cur` 或 `Mint/Arrow.cur`，之后请保留文件位置。

<details>
<summary>查看 Mac 应用界面</summary>

![Mac 应用的樱花粉中号预览](docs/mac.png)

</details>

**兼容性**　Mac 应用包含 Apple 芯片与 Intel 两种架构，使用本地签名，未经 Apple 公证。替换指针依赖非公开的系统接口，系统更新可能影响兼容性。Mac 包也提供两套可选的 Mousecape 主题。Windows 安装脚本仅向当前用户添加两套方案，选中并应用后才会切换指针。

[完整使用说明](src/guide.md) · [版本与文件校验值](https://github.com/0lalalala0/nabao-cursors/releases/tag/v1.0.0)

## 从源码构建

使用 Node.js 20 或更新版本及 npm。以下命令会生成两种配色的 Windows 指针、透明 PNG、离线试用页和 Mac 主题所需的图像，再校验 Windows 文件。

```sh
npm ci
npm run build
npm test
```

在 macOS 上安装 Xcode 命令行工具并准备 Python 3.9 或更新版本，接着运行以下命令即可编译 Mac 应用、生成 Mousecape 主题并打包两个平台的文件。

```sh
npm run build:mac
npm run test:mac
npm run package:mac
```

构建产物在 `dist/`，打包目录记录在 `work/latest-release.txt`。默认打包不会写入桌面。Mac 自检使用临时指针名称，不会启用系统主题。Windows 测试独立解码静态指针和动画，校验尺寸、帧数、像素、透明遮罩和点击位置。Windows 真机安装尚未验证。

## 素材与代码

- `src/assets/` 保存五张原图，`src/source.mjs` 定义兔子的轮廓。
- `src/parts.mjs` 和 `src/roles.mjs` 定义箭头、状态图标、配色和点击位置。
- `src/mac/` 包含 Mac 应用与自检代码，`src/cape.py` 生成主题。
- `src/compile.mjs` 生成指针和图像，`src/windows.mjs` 生成安装脚本。
- `src/web/` 包含离线试用页和预览图排版。修改素材后，可按 1400 × 632 像素重新截取 `work/show.html`，更新 `docs/preview.png` 后再次构建。
