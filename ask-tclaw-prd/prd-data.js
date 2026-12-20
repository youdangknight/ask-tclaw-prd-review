/* 问问TCLaw · Living PRD 数据（精简版；统计、跳转、复制给 AI 均由此生成） */
window.PRD = {
  module: { id: 'ask-tclaw', name: 'T信增加快捷入口“问问TCLaw”', short: '问问TCLaw', parent: 'T信' },
  versions: [{ id: 'v1.0', label: 'v1.0（第一期）', current: true }],
  proto: '../ask-tclaw-demo/index.html',
  frame: { w: 1040, h: 680 },
  scenes: [
    { id: 'empty',   name: '入口与空状态',           desc: '顶栏入口打开右侧抽屉，空状态展示吉祥物、标题与两个场景胶囊' },
    { id: 'chat',    name: '总结与待办对话',         desc: '点击胶囊自动发送固定提示词，模型基于会话上下文生成回答' },
    { id: 'context', name: '已关联与切换会话',       desc: '「已关联」标签展开固定关联格式；切换左侧会话自动更新标签' }
  ],
  annotations: [
    { id: 'A-01', scene: 'empty', sel: '#askTclawEntryBtn', title: '顶栏入口', body: '在聊天窗口顶栏操作区新增「问问TCLaw」，群聊、单聊通用；点击打开右侧抽屉，再点收起。', req: 'R-ENTRY' },
    { id: 'A-02', scene: 'empty', sel: '#askDrawer', title: '右侧抽屉', body: '复用 TCLaw 现有对话样式；抽屉占用右侧区域（群聊时替换群信息栏，关闭后恢复）。', req: 'R-DRAWER' },
    { id: 'A-03', scene: 'empty', sel: '.empty-chips', title: '空状态与场景胶囊', body: '吉祥物 + 「TCLaw，你的专属AI同事」，下方两个胶囊：总结当前群聊（单聊为总结当前聊天）、提取我的待办。点击自动填入固定提示词并发送。', req: 'R-CHIP' },
    { id: 'A-04', scene: 'empty', sel: '#drawerContextPill', title: '已关联当前会话', body: '输入框内显示「已关联：会话名」，表示本次对话带上当前会话上下文；点 × 取消即通用对话。', req: 'R-CTX' },
    { id: 'A-05', scene: 'empty', sel: '#newChatBtn', title: '＋ 新对话 / × 关闭', body: '顶栏仅保留「＋」与「×」。「＋」开启空白新对话；「×」关闭，再打开保留当前对话。', req: 'R-HEAD' },
    { id: 'A-06', scene: 'empty', sel: '#drawerResizeHandle', title: '拖拽调宽', body: '抽屉左边缘可拖拽调整宽度，默认约 400px。', req: 'R-RESIZE' },

    { id: 'B-01', scene: 'chat', sel: '.ai-msg-user', title: '完整提示词气泡', body: '点击胶囊后，用户气泡展示完整提示词，如「帮我总结今天的群聊，列出主要讨论、已确认的结论和需要跟进的事项。」', req: 'R-CHIP' },
    { id: 'B-02', scene: 'chat', sel: '.ai-prose', title: '模型生成回答', body: '总结与待办都由模型基于会话上下文生成，不是单独取数；待办要求列出事项、负责人、截止时间，缺失标「未明确」。', req: 'R-OUT' },
    { id: 'B-03', scene: 'chat', sel: '#drawerInput', title: '现有输入框', body: '沿用 TCLaw 现有输入框样式，可继续自由追问。', req: 'R-INPUT' },
    { id: 'B-04', scene: 'chat', sel: '#drawerContextPill', title: '关联标签', body: '对话中保持「已关联：会话名」，每次发送都带上固定关联格式。', req: 'R-CTX' },

    { id: 'C-01', scene: 'context', sel: '#drawerContextPill', title: '点击标签看关联内容', body: '点击「已关联」标签弹出小卡片，展示本次传给模型的固定格式。', req: 'R-CTX' },
    { id: 'C-02', scene: 'context', sel: '#ctxCard', title: '固定关联格式', body: 'skill：tchat-im；会话类型；会话ID（群 g@群ID / 单聊 p@uidA‖uidB）；会话名称；当前用户 uid（姓名）；当前时间（北京时间）；拉取范围：最近 50 条。只传上下文，不含场景。', req: 'R-FMT' },
    { id: 'C-03', scene: 'context', sel: '.session-item[data-id="dm-wangzeyu"]', title: '切换会话', body: '切换左侧会话：对话流保留，「已关联」标签与格式自动更新为新会话。', req: 'R-SWITCH' },
    { id: 'C-04', scene: 'context', sel: '#unbindCtxBtn', title: '取消关联', body: '点 × 取消关联 = 通用对话，不再传上述关联格式；切换会话时自动重新关联。', req: 'R-CTX' }
  ],
  changes: [
    { id: 'CH-01', scene: 'empty',   text: '新增顶栏入口「问问TCLaw」，打开右侧抽屉（可拖拽调宽）', target: 'A-01' },
    { id: 'CH-02', scene: 'empty',   text: '空状态：吉祥物 + 标题 + 两个场景胶囊，点击自动发送固定提示词', target: 'A-03' },
    { id: 'CH-03', scene: 'chat',    text: '总结 / 待办由模型基于会话上下文生成', target: 'B-02' },
    { id: 'CH-04', scene: 'context', text: '输入框内「已关联」标签，可展开固定关联格式，× 取消为通用对话', target: 'C-02' },
    { id: 'CH-05', scene: 'context', text: '切换左侧会话时对话流保留、已关联标签自动更新', target: 'C-03' }
  ],
  rules: [
    '入口：顶栏「问问TCLaw」→ 右侧抽屉，群聊/单聊通用；抽屉占用右侧区域，可拖拽调宽。',
    '抽屉复用 TCLaw 现有对话样式：标题、「＋ 新对话」、「× 关闭」、现有输入框。',
    '空状态：吉祥物 + 「TCLaw，你的专属AI同事」 + 两个胶囊（总结当前群聊/聊天、提取我的待办）；点击自动填入固定提示词并发送。',
    '提示词（群）：帮我总结今天的群聊，列出主要讨论、已确认的结论和需要跟进的事项。 / 帮我整理本群本周需要跟进的待办，列出事项、负责人和截止时间。群里没明确的信息请标为「未明确」。单聊把“群聊/本群”改为“聊天/本聊天”。',
    '总结与待办均由模型基于会话上下文生成，不是单独取数。',
    '输入框内「已关联：会话名」，可点 × 取消（取消＝通用对话，不传关联格式）。',
    '固定关联格式（只传上下文，不含场景；两个场景统一最近 50 条）：skill：tchat-im｜会话类型：群聊/单聊｜会话ID：g@群ID（单聊 p@uidA‖uidB）｜会话名称｜当前用户：uid（姓名）｜当前时间：北京时间｜拉取范围：最近 50 条。',
    '切换左侧会话：对话流保留，已关联标签自动更新为新会话。'
  ],
  deps: [
    ['D1', '需 T信 确认：可按会话ID拉取最近 50 条消息', '', '待 T信确认']
  ]
};
