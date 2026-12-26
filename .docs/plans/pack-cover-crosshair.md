# Pack Cover：在 HUD 条上加入材质包准星

## 摘要

每个 pack card（以及 SBI 结果卡、List 页、详情页封面）用同一张 `cover-hud-v1.png`。在现有 182×49 HUD 合成器中新增一步：从该包自己的 `icons.png` 取 16×16 基础单位的准星格子，画在顶部一行、水平居中对齐经验等级数字 `15` 的正上方（即盔甲条右侧与饥饿条左侧之间的空档）。渲染器对全站所有包统一生效，随后重建并重新发布全量封面，并提升封面 URL 缓存版本号让线上立即生效。

已核实事实（与需求原文的一处偏差）：实例包 `Eum3_Blue_Edit_by_Kyeick/icons.png`（2048×2048，8× HD 图集）以及另外抽查的 4 个包（`Eum3Blue_Revamp_New_Crosshair`、`Zonix_Crosshair_164x`、`Purple_Deqal_1.7`、`Deqal64x64v2_Square_Crosshair`、`Joyzu_-_Crosshair`）的准星都位于图集 **左上角** 的 16×16 基础格 `(0, 0, 16, 16)`（256 基础坐标，背景透明），这也就是原版 1.8 渲染准星所采样的格子。实现按 `(0,0,16,16)` 取样。

## 行为变更

### 合成器（`scripts/thumbnail-preview-utils.js#generateCoverFromOutputDir`）

- 在 `icons` 分支内新增一次 `drawSprite(target, icons, 0, 0, 16, 16, CROSSHAIR_X, CROSSHAIR_Y)`：
  - 源区域：`icons.png` 256-基础坐标 `(0,0,16,16)`，沿用现有 `drawSprite` 的 `atlas.width/256` 缩放，自动适配 256、512、1024、2048 等任意分辨率图集。
  - 目标区域：`CROSSHAIR_X = Math.round(HUD_WIDTH/2 - 8) = 83`，`CROSSHAIR_Y = 0`，即基础单位 `x 83..98, y 0..15`（输出像素 `332..396, 0..64`）。水平中心 `x=91` 与等级数字 `15` 的中心一致；左邻盔甲条最右端 `x=81`，右邻饥饿条起点 `x=100`，均不重叠。
  - 保持 1:1 基础尺寸，不裁剪也不缩放源格，忠实反映原版准星形状（实例包内容实际落在格子 `y 3..11`，与等级字形 `y 14..21` 之间留有空隙）。
  - 透明像素沿用 `blit` 的 alpha 合成，直接透出天空蓝底；等级数字在 `icons` 之后绘制，任何包若准星画满整格，数字仍画在最上层。
- 回退语义不变：包内缺 `icons.png` 时整张走 `Default_Texture`（其 `(0,0,16,16)` 自带原版准星，卡片自然出现准星）；包自带 `icons.png` 但准星格透明/空白时，该处就保持天空底色，不做逐区域回退。

### 缓存版本

- `assets/js/asset-base.js`：`VALE_COVER_VERSION` 由 `'2'` 升到 `'3'`（对象名仍是 `cover-hud-v1.png`，就地覆盖发布）。
- 因为改了共享 JS，按仓库规则同步把 `asset-base.js?v=3` 升到 `?v=4`：`index.html`、`pack.html`、`admin/index.html`、`sbi/index.html`、`sbi/history/index.html`、`l/` 下各 `index.html`，然后执行 `node scripts/build.js` 由 `pack.html` 重新生成全部 `p/*/index.html`。全站 HTML 保持同一版本号。

### 全量重建与发布

1. `node scripts/fix-thumbnail-preview-alpha.js --covers-only`：重建 `thumbnails/*/cover.png` 本地母版（含 Eum3 Blue Edit，抽查其生成图确认准星落点）。
2. `node scripts/upload-assets-all.js --covers-only`：对 `data/index.json` 的每个公开包 id 重新生成并上传 `cover-hud-v1.png`，逐个校验远程 ETag 与尺寸后才算完成（需要环境中的 R2 凭据；缺凭据时停下并报告，不宣称完成）。
3. 仓库规则：开始前 `git pull`，全部校验通过后提交并 `git push`。

## 测试与验收

- `tests/pack-cover.test.js`：
  - `SPRITES.icons` 增加准星矩形 `{ rect: [0, 0, 16, 16], color: <唯一色> }`。
  - 布局用例新增断言：目标格内采样为准星色（如 `(85, 4)`、`(91, 7)`），格外的 `(82, 4)`、`(99, 4)` 仍为天空蓝，确认在盔甲条右侧、饥饿条左侧且不覆盖它们。
  - 新增透明背景用例：准星格只画一小块笔画、其余透明，验证透明像素处仍是 `#87CEEB`，不会出现不透明方块。
  - HD 图集等价用例的采样点列表加入一个准星像素点。
  - 缺纹理回退用例增加断言：纯 `Default_Texture` 生成的封面在准星中心 (`x=90, y=7` 基础单位) 非天空蓝。
- `npm test` 全绿；`node --check scripts/thumbnail-preview-utils.js`。
- 重建后打开 `thumbnails/Eum3_Blue_Edit_by_Kyeick/cover-hud-v1.png` 目检：准星出现在 `15` 正上方、盔甲条右侧，无遮挡；线上 `?v=3` 的 URL 返回新图（上传脚本 ETag 校验通过）。

## Documentation intent

- `.docs/spec/pack-cover.md`（spec）：在 Composition 增加准星条目（`icons.png` `(0,0,16,16)`、目标基础坐标 `83,0` 16×16、水平居中对齐等级数字、原版 1.8 准星格），并在 Contracts 注明该格随 `icons.png` 依赖与回退语义、封面内容变化需提升 `VALE_COVER_VERSION`。
- 不涉及 AGENTS.md 规则、CONTEXT.md 术语或 ADR。

## 假设与默认值

- 需求原文写“右上角正方形区域”，实测所有被检包的准星都不在右上角而在左上角 `(0,0,16,16)`，按图集实际位置实现并记录在 spec 中。
- 准星保持 16×16 原尺寸整格绘制并顶部对齐（`y=0`），不为 9 单位高的盔甲行缩小或裁剪；准星内容居中于格内，视觉上正落在盔甲行与等级数字之间。
- 单格透明不做逐区域回退；包整体的 `icons.png` 缺失仍走原版图集。
- 覆盖范围是全部公开包（`data/index.json`），与既有 `--covers-only` 发布契约一致；注册包也在内。
