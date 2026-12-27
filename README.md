# GitHub 星榜

[查看榜单](https://yaowenhu-pm.github.io/github-ranking-cn/)，按总榜、AI、Agent 或六种编程语言查热门开源项目。排名随数据任务更新，中文导读单独维护。首次选型时请核对原仓介绍与维护状态。

## 日期与覆盖

页面顶部列出本次与上次成功保存的快照时间，使用 UTC，北京时间加 8 小时。任务计划每天北京时间 08:30 运行，实际时间可能延后。同日重跑比较当天上一次，漏跑后比较最近一次。早期快照缺少对比时间时明确标注，不倒推日期。

## 榜单

- 总榜 Top 100（按 star 数）
- AI 榜、Agent 榜各 Top 100：按 topic 多路检索合并去重（AI 榜合并 ai / machine-learning / deep-learning / llm，Agent 榜合并 agent / agents / ai-agents / ai-agent / llm-agent / autonomous-agents / multi-agent）；topic 为仓库自标签，蹭标签的错位项目维护在脚本内 EXCLUDE 排除清单
- 语言分榜：Python / JavaScript / TypeScript / Go / Java / Rust 各 Top 100
- 每行显示较上一份快照的排名升降（升 / 降 / 持平 / 新上榜）

## 中文导读状态

| 页面显示 | 说明 |
| --- | --- |
| 中文导读 | 缓存记录与当次原文一致，内容由 AI 辅助撰写，仍需核实 |
| 原文已变，导读待核 | 旧导读不再显示，先读该次原文 |
| 暂无中文导读 | 保留上游原简介 |
| 暂无简介 | 上游无简介且没有可用导读 |
| 导读来源待核 | 早期快照缺少可核对的缓存 |

## 更新与纠错

[scripts/update.py](scripts/update.py) 按 Star 数合并检索结果，比较上次排名，并核对 [导读缓存](data/translations.json)。旧导读保留在缓存中供复查。先检查原文变化，再补写新导读，将原文、中文和版本一同更新。可选翻译服务未启用或失败时继续展示原文。

新的快照记录对比时间和各行导读状态。旧快照在页面端检查缓存。反馈时请附仓库名、榜单、快照时间和建议依据。Star 数反映关注度，无法代表代码质量或实际使用人数。

## 本地预览与测试

运行 `python3 -m http.server 8646`，打开 <http://localhost:8646>。预览不要求刷新数据。运行 `python3 -m unittest discover -s tests` 检查导读规则。需要实际更新时再运行 `python3 scripts/update.py`，这会访问外部服务并改写本地快照与缓存。

## 致谢

数据思路来自 [EvanLi/Github-Ranking](https://github.com/EvanLi/Github-Ranking)。
