# Earth Model · 彩铅地球（v0.3.0，P0 阶段）
基于真实地理数据的彩铅风格三维地球，纯 HTML + Three.js r128（单文件，无需服务器）。

## 直接预览
打开 `dist/earth.html`（需联网加载 cdnjs 上的 three.min.js），或用 Claude Artifacts 发布。

## 重新构建
```
sh tools/fetch_data.sh        # 下载原始数据到 data/
pip install pillow
python3 tools/build.py        # 生成 dist/earth.html（约 3 MB，数据已内嵌）
```
源码在 `src/earth.template.html`；`__LAND__ __LAKES__ __RIV__ __RELIEF__` 为构建时内嵌数据的占位符。

## 自动化测试（无头 Chrome + SwiftShader）
```
cd tests && npm i && node run.js
```
## 文档
`docs/CHANGELOG.md` 版本记录 · `docs/DATA_SOURCES.md` 数据来源与授权 · `docs/KNOWN_ISSUES.md` 已知问题与未验证项 · `docs/TEST_REPORT.md` 测试记录

版权：作者保留所有权利，暂未选择开源协议，请勿公开仓库（建议 GitHub 设为 Private）。
