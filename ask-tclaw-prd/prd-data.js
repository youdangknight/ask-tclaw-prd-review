/* 问问TCLaw · Living PRD 数据（单一数据源：统计、跳转、复制给 AI 均由此生成） */
window.PRD = {
  module: { id: 'ask-tclaw', name: 'T信增加快捷入口“问问TCLaw”', short: '问问TCLaw', parent: 'T信' },
  versions: [{ id: 'v1.0', label: 'v1.0（第一期）', current: true }],
  proto: '../ask-tclaw-demo/index.html',
  frame: { w: 1040, h: 680 },
  scenes: [
    { id: 'empty',   name: '群聊空状态与入口互斥',     desc: '群聊 · 点击「问问TCLaw」打开抽屉，群信息侧栏临时隐藏' },
    { id: 'summary', name: '群聊总结与追问',           desc: '点击场景胶囊自动发送提示词，结构化总结 + 追问' },
    { id: 'switch',  name: '跨会话切换（群聊→单聊）',   desc: '抽屉保持打开，切到单聊后对话流保留、胶囊刷新' },
    { id: 'edge',    name: '边界与异常规则',           desc: '未加机器人的群、取消关联、权限/截断/中断兜底' }
  ],
  /* 标注：anchor 为原型中的稳定选择器；找不到（需特定操作或属纯规则）计入「本页其他」 */
  annotations: [
    { id: 'A-01', scene: 'empty', sel: '#askTclawEntryBtn', title: '统一入口', body: '位于顶栏操作区最前端，群聊、单聊、未加机器人的群均可用。悬停提示「问问TCLaw (Ctrl/Cmd+J)」，再次点击收起。', req: 'R-ENTRY' },
    { id: 'A-02', scene: 'empty', sel: '#botPillBtn', title: '区别于 TCLaw机器人', body: '红色胶囊是群内公开协作；问问TCLaw 为个人私密对话，内容仅自己可见。两者并存，视觉与心智区隔。', req: 'R-ENTRY' },
    { id: 'A-03', scene: 'empty', sel: '#askDrawer', title: '与群信息侧栏互斥', body: '群聊打开抽屉时临时隐藏群信息侧栏，关闭后恢复此前展开状态；单聊无侧栏，形成三栏。', req: 'R-EXCL' },
    { id: 'A-04', scene: 'empty', sel: '.empty-chips', title: '空状态与场景胶囊', body: '沿用 TCLaw 现有空状态：左对齐吉祥物 + 标题「TCLaw，你的专属AI同事」，下方白底细边圆角胶囊一行一个，仅「总结当前群聊（单聊为总结当前聊天）」「提取我的待办」。点击即自动填入提示词并发送。', req: 'R-CHIP' },
    { id: 'A-05', scene: 'empty', sel: '#drawerContextPill', title: '已关联当前会话', body: '内嵌输入框左上角。点 × 取消关联后变为通用对话；切换会话时自动重新吸附。', req: 'R-CTX' },
    { id: 'A-06', scene: 'empty', sel: '#newChatBtn', title: '顶栏仅「＋」与「×」', body: '「＋」直接开启空白新对话，无历史归档；「×」关闭，保留对话流与草稿，再开直接续接。', req: 'R-HEAD' },
    { id: 'A-07', scene: 'empty', sel: '#drawerResizeHandle', title: '拖拽调宽', body: '抽屉左边缘可拖拽，默认 400px，设最小/最大宽度（建议 360–640px，待设计确认）。已去掉「展开」按钮。', req: 'R-RESIZE' },

    { id: 'B-01', scene: 'summary', sel: '.ai-msg-user', title: '完整提示词气泡', body: '点击胶囊后，用户气泡展示完整提示词，如「帮我总结今天的群聊，列出主要讨论、已确认的结论和需要跟进的事项。」', req: 'R-CHIP' },
    { id: 'B-02', scene: 'summary', sel: '.ai-prose', title: '结构化回答', body: '总结＝主要讨论 / 已确认结论 / 需跟进事项；待办＝事项 / 负责人 / 截止时间表，缺失项标「未明确」。', req: 'R-OUT' },
    { id: 'B-03', scene: 'summary', sel: '.todo-list', title: '待办纯对话输出', body: '第一期仅文本清单，可复制与继续追问；不展示「加入行动工作台」（二期）。', req: 'R-OUT' },
    { id: 'B-04', scene: 'summary', sel: '.ai-msg-assistant .source-pill', title: '来源溯源标签', body: '每条依赖会话上下文的回答底部标明来源与范围，如「基于「群名」今天的消息」。', req: 'R-SRC' },
    { id: 'B-05', scene: 'summary', sel: '#contextChipsBar', title: '追问推荐', body: '回答结束后在输入框上方出现 2–3 个追问气泡，点击即作为用户消息发出。', req: 'R-FOLLOW' },
    { id: 'B-06', scene: 'summary', sel: '#modeBtn', title: '输入框控件一致', body: '附件 / 截图 / 工具 / 极速 / 语音与 TCLaw 现有输入框保持一致，不新增控件。', req: 'R-INPUT' },
    { id: 'B-07', scene: 'summary', sel: '.stop-gen-btn', title: '停止生成', body: '生成中可点「停止生成」，保留已输出文本并标注「（已停止生成）」。', req: 'R-EDGE' },

    { id: 'C-01', scene: 'switch', sel: '.session-item[data-id="dm-wangzeyu"]', title: '切换会话不打断', body: '抽屉打开时切换左侧会话，右侧既有对话流不清空，便于跨会话对照阅读。', req: 'R-SWITCH' },
    { id: 'C-02', scene: 'switch', sel: '#contextChipsBar .action-chip.highlight', title: '胶囊实时刷新', body: '输入框上方即刻出现新会话专属胶囊，如「总结与王泽宇的聊天」「提取我的待办」。', req: 'R-SWITCH' },
    { id: 'C-03', scene: 'switch', sel: '#drawerContextPill', title: '关联标签同步更新', body: '「已关联」标签随主窗口会话实时变更为当前单聊对象。', req: 'R-CTX' },
    { id: 'C-04', scene: 'switch', sel: '.ai-msg-assistant .source-pill', title: '来源可区分', body: '穿插问答时，每条回答的溯源标签标明所属会话，避免上下文混淆。', req: 'R-SRC' },
    { id: 'C-05', scene: 'switch', sel: '#askDrawer', title: '单聊三栏布局', body: '单聊聊天区向左收缩，右侧抽屉形成三栏；无群信息侧栏可互斥。', req: 'R-EXCL' },

    { id: 'D-01', scene: 'edge', sel: '.drawer-notice', title: '无权限提示', body: '无权限 / 已退群 / 受限会话：不越权读取，抽屉提示「暂无当前会话的查看权限，无法生成内容总结」，仍可直接提问。', req: 'R-EDGE' },
    { id: 'D-05', scene: 'edge', sel: '#askTclawEntryBtn', title: '入口保持可用', body: '即使当前会话受限，入口与通用提问能力不变；普通群（未加机器人）同样可用。', req: 'R-ENTRY' },
    { id: 'D-02', scene: 'edge', sel: '#unbindCtxBtn', title: '取消关联', body: '点 × 后为无会话上下文的通用对话；切换会话时自动重新吸附。', req: 'R-CTX' },
    { id: 'D-03', scene: 'edge', sel: '.drawer-notice-trunc', title: '无消息 / 超限截断', body: '无消息：提示「当前范围暂无消息记录，你可以直接向我提问」；超限：回答首句透明提示已优先总结的范围（待 T信确认能力）。', req: 'R-EDGE' },
    { id: 'D-04', scene: 'edge', sel: '.drawer-error-card', title: '网络 / 服务异常', body: '展示错误卡片与「重试」，不丢失已输入内容。', req: 'R-EDGE' }
  ],
  /* 本版改动：v1.0 为首版基线，列出全部新增能力；target = 标注 ID 或 doc:章节ID */
  changes: [
    { id: 'CH-01', scene: 'empty',   text: '新增顶栏入口「问问TCLaw」，群聊/单聊/普通群通用', target: 'A-01' },
    { id: 'CH-02', scene: 'empty',   text: '群聊抽屉与群信息侧栏互斥，关闭后恢复', target: 'A-03' },
    { id: 'CH-03', scene: 'empty',   text: '空状态改为 TCLaw 现有样式（吉祥物+标题），仅保留两个场景胶囊，点击即自动发送', target: 'A-04' },
    { id: 'CH-04', scene: 'empty',   text: '抽屉顶栏仅「＋ / ×」，支持拖拽调宽，不做历史记录与展开', target: 'A-06' },
    { id: 'CH-05', scene: 'summary', text: '总结/待办结构化回答 + 来源溯源 + 追问推荐', target: 'B-02' },
    { id: 'CH-06', scene: 'switch',  text: '跨会话切换保留对话流，胶囊与关联标签实时刷新', target: 'C-01' },
    { id: 'CH-07', scene: 'edge',    text: '权限 / 无消息 / 截断 / 中断异常兜底规则', target: 'doc:sec-edge' }
  ],
  rules: [
    '入口：顶栏操作区最前端，群聊/单聊/未加机器人的群均可用；快捷键 Ctrl/Cmd+J。',
    '互斥：群聊打开抽屉时隐藏群信息侧栏，关闭后恢复；单聊无侧栏。',
    '抽屉顶栏仅「＋ 新对话」与「× 关闭」；不做历史记录与展开按钮；左边缘拖拽调宽。',
    '「＋」直接开启空白对话；「×」关闭后保留对话流与草稿，再开续接。',
    '空状态：吉祥物 + 标题「TCLaw，你的专属AI同事」（无副标题），左对齐；胶囊：群聊「总结当前群聊」「提取我的待办」，单聊「总结当前聊天」「提取我的待办」；点击自动填入并发送。',
    '提示词（群）：帮我总结今天的群聊，列出主要讨论、已确认的结论和需要跟进的事项。 / 帮我整理本群本周需要跟进的待办，列出事项、负责人和截止时间。群里没明确的信息请标为「未明确」。单聊把“群聊/本群”改为“聊天/本聊天”。',
    '回答结构：总结＝主要讨论/已确认结论/需跟进事项；待办＝事项/负责人/截止时间表（缺失标「未明确」）；底部来源溯源标签 + 追问气泡。',
    '切换会话：对话流不清空；输入框上方胶囊刷新为新会话；每条回答带来源标签。',
    '取消关联(×)：变为通用对话，切换会话自动重新吸附。',
    '输入框控件（附件/截图/工具/极速/语音）与 TCLaw 现有一致。',
    '第一期待办纯对话输出，「加入行动工作台」为二期。'
  ],
  deps: [
    ['D1', '消息读取范围（今天/本周/近 N 天）与单次条数上限', '建议：先触发者为准（近15天或最近300条），超限透明提示', '待 T信确认实际能力'],
    ['D2', '会话消息读取权限接口（含已退群、加密/外部受限群）', '无权限返回码 → 抽屉提示，不越权读取', '待 T信确认'],
    ['D3', '主窗口会话切换事件（含会话 ID/类型/名称）', '用于刷新关联标签与胶囊', '待 T信确认'],
    ['D4', '顶栏操作区入口位挂载与宿主右侧辅助区（群信息侧栏）显隐控制', '用于互斥替换与恢复', '待 T信确认'],
    ['D5', '客户端生命周期内对话流/草稿的本地保留', '关闭再开续接，重启不保证', '待 T信确认']
  ]
};


