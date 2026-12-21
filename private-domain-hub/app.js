// 自然流 · 私域数据中台 — 真实数据驱动交互逻辑（零外部依赖）

const ROUTES = [
  {
    id: "r3",
    prompt: "处理最新聊天记录 / 跑进线-聊天",
    code: "03",
    module: "03 进线-聊天（4 表防重同步）",
    mode: "write",
    modeLabel: "写前预览 · 确认后写入",
    sop: "modules/03-jinxian-chat/sync_chat_tables.py",
    summary:
      "先校验微信聊天总表起止日期是否断档并过滤客户撤回消息，确认预览后增量防重写入私域大盘 4 张聊天表。",
    allow: [
      "聊天_周汇总",
      "聊天_周x好友",
      "聊天_近30天好友摘要",
      "聊天_近30天聊天记录"
    ],
    deny: [
      "绝不改动云盘《客户聊天卡》",
      "绝不填写《线下课报价情况》17 列",
      "绝不修改 5 张飞书核心公式表定义"
    ],
    previewPath: "outputs/YYYY-MM-DD/ + logs/YYYY-MM-DD_chat_pipeline.md"
  },
  {
    id: "r4",
    prompt: "整理意向客户 / 出意向 17 列",
    code: "04",
    module: "04 意向案例分析（双通道防漏）",
    mode: "write",
    modeLabel: "写前预览 · 确认后写入",
    sop: "modules/04-yixiang-analysis/SOP.md",
    summary:
      "启用「分组 == 意向新客 + 反扫报价表全部老客」双通道防漏机制，配对《行业转型案例库》真实案例，继承原表格式后写入 17 列。",
    allow: [
      "《客户画像与案例库》线下课报价情况表（17 列）",
      "只读检索《行业转型案例库》配对同类案例"
    ],
    deny: [
      "绝不改大盘 4 张 聊天_* 表",
      "绝不改云盘客户聊天卡或大盘营收表",
      "绝不写入外部只读案例库"
    ],
    previewPath: "outputs/YYYY-MM-DD/ 意向变更预览 → 回读核验"
  },
  {
    id: "r5",
    prompt: "存档客户聊天记录 / 更新聊天卡",
    code: "05",
    module: "05 客户聊天存档（按人增量时间线）",
    mode: "write",
    modeLabel: "写前预览 · 确认后写入",
    sop: "modules/05-chat-archive/sync_archive_cards.py",
    summary:
      "按客户微信维度兼容 shortcut 与 docx，仅追加晚于文档末条时间戳的新对话，避免整篇覆盖与重复记录。",
    allow: [
      "飞书云盘《客户聊天记录（存档）》文件夹下按人时间线文档"
    ],
    deny: [
      "绝不修改私域大盘 4 张聊天表",
      "绝不修改《线下课报价情况》表",
      "绝不写入未确认的原始语音转写"
    ],
    previewPath: "outputs/YYYY-MM-DD/ 存档增量预览"
  },
  {
    id: "r7",
    prompt: "出本周周会简报和四端反哺",
    code: "07",
    module: "07 双层周会简报 & 四端增长反哺",
    mode: "write",
    modeLabel: "只读公式表 · 确认后归档发布",
    sop: "modules/07-weekly-report/generate_weekly_brief.py",
    summary:
      "校验底表 0 异常后拉取飞书 5 张核心公式表真数，生成 1→4→5→2 宽屏 HTML 简报与内容/销售/朋友圈/产品四端行动单。",
    allow: [
      "本地生成 outputs/YYYY-MM-DD/自然流_周度经营简报.html",
      "确认后归档《私域周汇报存档》并发布妙搭在线链接"
    ],
    deny: [
      "严禁手算估算覆盖飞书公式表真数",
      "严禁出现客户真名与未授权价格",
      "严禁用工具名冒充客户真实需求"
    ],
    previewPath: "outputs/YYYY-MM-DD/weekly_report + weekly_feedback + HTML"
  },
  {
    id: "r1",
    prompt: "导入本周进线 / 清洗 iCRM 表",
    code: "01",
    module: "01 iCRM 进线清洗",
    mode: "write",
    modeLabel: "写前预览 · 确认后写入",
    sop: "modules/01-icrm-leads/SOP.md",
    summary:
      "清洗每周 iCRM 进线导出表，完成当周与新老客标记、校验「私域_进线数据问题标记」归零，并防重检查自然周行。",
    allow: [
      "飞书大盘《进线源数据》表",
      "缺失自然周时防重唯一补齐 1 行"
    ],
    deny: [
      "绝不开启自然周并发自动补行工作流",
      "绝不改动《营收表》或聊天 4 表"
    ],
    previewPath: "outputs/YYYY-MM-DD/ 进线清洗预览 + 异常拦截清单"
  },
  {
    id: "r2",
    prompt: "登记本周成交 / 更新营收表",
    code: "02",
    module: "02 成交营收登记（含临门唤醒源）",
    mode: "write",
    modeLabel: "写前预览 · 确认后写入",
    sop: "modules/02-revenue-entry/SOP.md",
    summary:
      "登记当周成交明细，专项核验当期情况（第X期/复训）、是否转介绍、是否 2 人同行组队及「临门唤醒源」字段。",
    allow: [
      "飞书大盘《营收表》（含临门唤醒源单选字段）"
    ],
    deny: [
      "绝不修改公式表或《进线源数据》",
      "绝不跳过「私域_清洗提示 == 正常」核验"
    ],
    previewPath: "outputs/YYYY-MM-DD/ 营收录入预览与字段校验表"
  },
  {
    id: "r6",
    prompt: "拉取本周内容供给 / 看视频方向",
    code: "06",
    module: "06 IP 矩阵双号内容拉取",
    mode: "write",
    modeLabel: "写前预览 · 确认后写入",
    sop: "modules/06-douyin-content/SOP.md",
    summary:
      "拉取本周IP 矩阵双号抖音视频条数与核心内容方向，同步大盘内容汇总表，支撑周会简报的「内容 × 进线质量」对照。",
    allow: [
      "Get笔记_订阅博主内容",
      "内容周/月/季汇总表"
    ],
    deny: [
      "绝不修改进线、营收、聊天或报价表"
    ],
    previewPath: "outputs/YYYY-MM-DD/ 抖音内容方向对照汇总"
  },
  {
    id: "r8",
    prompt: "帮我查某行业学员案例",
    code: "RO",
    module: "外部只读案例库检索",
    mode: "readonly",
    modeLabel: "严格只读 · 零写入风险",
    sop: "config/feishu_targets.yaml → readonly_external_references",
    summary:
      "按行业与需求标签检索《行业转型案例库》（19 条深度案例）与《客户画像与案例库》（56+ 条结构化案例），遵循授权口径返回。",
    allow: [
      "只读查询《行业转型案例库》",
      "只读查询《客户画像与案例库》与《已成交客户聊天记录》"
    ],
    deny: [
      "绝对禁止对外部参考源执行任何写入、删除或改结构操作",
      "对外引用严禁泄露客户真名与未授权报价"
    ],
    previewPath: "实时只读返回脱敏案例摘要"
  }
];

const SKILLS = [
  {
    id: "chat-full-pipeline",
    name: "chat-full-pipeline",
    title: "微信聊天总表「一鱼四吃」流水线",
    desc: "一份微信聊天导出 Excel，经断档体检与预览确认后，一条龙同步 4 处核心飞书资产并提炼四端反哺。",
    trigger: "「处理最新聊天记录」「一鱼四吃」",
    steps: [
      "步骤 0 文件体检：核查有效消息数、起止日期、自然周断档，自动过滤撤回消息。",
      "步骤 1 大盘 4 表：运行 sync_chat_tables.py 防重同步周汇总、周x好友与近 30 天记录。",
      "步骤 2 双通道意向 17 列：筛查「分组=意向」新客 + 反扫报价表历史老客防漏更新。",
      "步骤 3 云盘聊天卡增量存档 + 写入 logs/ 审计留痕。"
    ]
  },
  {
    id: "weekly-executive-brief",
    name: "weekly-executive-brief",
    title: "3 分钟周会双层简报 & 四端增长反哺",
    desc: "严格引自飞书 5 张核心公式表真数，按定稿 v3.1 规范输出 1→4→5→2 宽屏 HTML 简报与四端可执行指令。",
    trigger: "「出本周周会简报和四端反哺」",
    steps: [
      "前置质检：确认进线源数据与营收表清洗异常为 0，且自然周公式表无重复周行。",
      "上半页 1→4→5→2：核心大盘 → 未成交主因 Top3 与下周一件事 → 内容×进线质量 → 班期与杠杆。",
      "下半页四端反哺：3 句脱敏原声金句 + 内容/销售/朋友圈/产品四张数字分行行动单。",
      "确认后三步发布：归档飞书周报库 → 推送妙搭在线页 → 写入经营协作区目录。"
    ]
  },
  {
    id: "feishu-data-hygiene",
    name: "feishu-data-hygiene",
    title: "飞书私域大盘质检与防呆维护",
    desc: "面向 18 张核心表与 4 条工作流的专项体检工具，专治脏数据、重复周行与并发工作流隐患。",
    trigger: "「检查大盘有没有异常记录或重复周行」",
    steps: [
      "底表异常巡检：扫描进线表与营收表异常标记，专项核查期数、转介绍、组队与临门唤醒源。",
      "时间维度表防重：核对自然周表及 3 张月度公式表是否缺行或并发重行。",
      "工作流红线守卫：确保自然周并发补行流保持关闭，3 条月度补行流保持开启。",
      "只读保护：零改动所有公式字段定义与外部只读案例库。"
    ]
  }
];

const WEEKLY_CHECKLIST = [
  {
    title: "Step 1 · 01 iCRM 进线清洗",
    sub: "标记当周与新老客，写入《进线源数据》并验证异常为 0"
  },
  {
    title: "Step 2 · 02 成交营收登记",
    sub: "核对期数 / 转介绍 / 2 人同行 / 临门唤醒源，验证异常为 0"
  },
  {
    title: "Step 3 · 聊天总表一鱼四吃（03 → 04 → 05）",
    sub: "防重同步大盘 4 表 + 双通道意向 17 列 + 聊天卡增量存档"
  },
  {
    title: "Step 4 · 06 IP 矩阵双号内容拉取",
    sub: "拉取本周视频条数与内容方向，同步大盘内容汇总表"
  },
  {
    title: "Step 5 · 07 双层周会简报与四端反哺",
    sub: "拉公式表真数 → 出 1→4→5→2 HTML 简报 → 归档发布妙搭"
  }
];

const QUICKSTART_MODES = [
  {
    id: "qs-chat",
    label: "一鱼四吃周例行",
    title: "丢入微信聊天导出 Excel，直接说人话",
    desc: "将本周导出的聊天记录放入 inbox/YYYY-MM-DD/，发出一句话即可走完断档体检 → 预览 → 确认同步全链路。",
    code: `# 在 Orca 打开项目目录 ~/ziranliu-data-hub
"处理最新聊天记录，先给我 03/04/05 三个模块的变更预览"

# 确认预览无误后自动执行：
python modules/03-jinxian-chat/sync_chat_tables.py "<xlsx_path>"
python modules/05-chat-archive/sync_archive_cards.py "<xlsx_path>"`,
    copyText: "处理最新聊天记录，先给我 03/04/05 三个模块的变更预览"
  },
  {
    id: "qs-brief",
    label: "3 分钟出周会简报",
    title: "拉取飞书公式表真数，渲染可投屏 HTML",
    desc: "进线与营收更新且异常归零后，一句指令生成 1→4→5→2 宽屏周会简报，支持浏览器直接投屏、打印存 PDF 与妙搭一键上线。",
    code: `python "~/ziranliu-data-hub\\modules\\07-weekly-report\\generate_weekly_brief.py" \\
  --week "YYYY-MM-DD~YYYY-MM-DD" \\
  --month "YYYY-MM" \\
  --report-json "outputs/YYYY-MM-DD/weekly_report_WXX.json" \\
  --feedback "outputs/YYYY-MM-DD/weekly_feedback_WXX.json"`,
    copyText: "出本周周会简报和四端反哺"
  },
  {
    id: "qs-hygiene",
    label: "大盘质检与单点查案",
    title: "只读体检不冒进，查案严守脱敏边界",
    desc: "随时触发只读体检排查重复自然周行与脏数据，或跨库检索某行业真实 AI 改造学员案例用于销售跟进。",
    code: `# 大盘健康巡检（只读先行）
"检查大盘有没有异常记录或重复周行"

# 外部只读案例库检索（零写入风险）
"帮我查案例库里教培/咨询行业的 AI 改造学员案例"`,
    copyText: "检查大盘有没有异常记录或重复周行"
  }
];

// Sticky 导航显隐控制
function initStickyNav() {
  const nav = document.getElementById("stickyNav");
  const hero = document.querySelector(".hero-stage");
  if (!nav || !hero) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        nav.classList.toggle("visible", !entry.isIntersecting);
      });
    },
    { threshold: 0.08 }
  );
  observer.observe(hero);

  const backBtn = document.getElementById("scrollToEditorial");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      document.getElementById("editorial")?.scrollIntoView({ behavior: "smooth" });
    });
  }
}

// 复制文本小工具
function copyText(text, btn) {
  const original = btn.textContent;
  const finish = () => {
    btn.textContent = "已复制";
    setTimeout(() => {
      btn.textContent = original;
    }, 1500);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(finish).catch(finish);
  } else {
    finish();
  }
}

// 渲染交互 1：自然语言指令路由器
function initRouterSandbox() {
  const listEl = document.getElementById("routerList");
  const inspectorEl = document.getElementById("routerInspector");
  if (!listEl || !inspectorEl) return;

  let activeId = ROUTES[0].id;

  function renderInspector(route) {
    const modeClass = route.mode === "readonly" ? "mode-readonly" : "mode-write";
    inspectorEl.innerHTML = `
      <div class="inspector-top">
        <h3 class="inspector-module">${route.module}</h3>
        <span class="mode-badge ${modeClass}">${route.modeLabel}</span>
      </div>
      <p class="inspector-summary">${route.summary}</p>
      <div class="inspector-grid">
        <div class="guard-box guard-allow">
          <div class="guard-title">允许触达目标（白名单）</div>
          <ul class="guard-list">
            ${route.allow.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </div>
        <div class="guard-box guard-deny">
          <div class="guard-title">严格隔离红线（禁止越权）</div>
          <ul class="guard-list">
            ${route.deny.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        </div>
      </div>
      <div class="inspector-meta-bar">
        <div>
          <strong>SOP / 脚本：</strong><code>${route.sop}</code><br />
          <strong>预览与落点：</strong><span>${route.previewPath}</span>
        </div>
        <button type="button" class="copy-cmd-btn" id="copyRoutePrompt">复制触发指令</button>
      </div>
    `;

    const copyBtn = document.getElementById("copyRoutePrompt");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => copyText(route.prompt.split(" / ")[0], copyBtn));
    }
  }

  function renderList() {
    listEl.innerHTML = "";
    ROUTES.forEach((route) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `route-btn${route.id === activeId ? " active" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(route.id === activeId));
      btn.innerHTML = `
        <span class="route-btn-text">「${route.prompt}」</span>
        <span class="route-btn-code">${route.code}</span>
      `;
      btn.addEventListener("click", () => {
        activeId = route.id;
        renderList();
        renderInspector(route);
      });
      listEl.appendChild(btn);
    });
  }

  renderList();
  renderInspector(ROUTES[0]);
}

// 渲染交互 2：专属 Skill 切换台
function initSkillWorkbench() {
  const tabsEl = document.getElementById("skillTabs");
  const panelEl = document.getElementById("skillPanel");
  if (!tabsEl || !panelEl) return;

  let activeId = SKILLS[0].id;

  function renderPanel(skill) {
    panelEl.innerHTML = `
      <h3>${skill.title}</h3>
      <p class="skill-panel-desc">${skill.desc}</p>
      <ol class="skill-steps">
        ${skill.steps
          .map(
            (step, idx) => `
          <li>
            <span class="step-badge">${idx + 1}</span>
            <span>${step}</span>
          </li>`
          )
          .join("")}
      </ol>
      <div class="skill-trigger-box">
        <span><strong>自然语言触发：</strong>${skill.trigger}</span>
        <button type="button" class="copy-cmd-btn" id="copySkillTrigger">复制口令</button>
      </div>
    `;

    const btn = document.getElementById("copySkillTrigger");
    if (btn) {
      const clean = skill.trigger.replace(/[「」]/g, "").split(/(?<=」)/)[0];
      btn.addEventListener("click", () => copyText(clean, btn));
    }
  }

  function renderTabs() {
    tabsEl.innerHTML = "";
    SKILLS.forEach((skill) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `skill-tab${skill.id === activeId ? " active" : ""}`;
      btn.textContent = skill.name;
      btn.addEventListener("click", () => {
        activeId = skill.id;
        renderTabs();
        renderPanel(skill);
      });
      tabsEl.appendChild(btn);
    });
  }

  renderTabs();
  renderPanel(SKILLS[0]);
}

// 渲染交互 2 右侧：5 步周度核对器
function initChecklist() {
  const itemsEl = document.getElementById("checklistItems");
  const progressEl = document.getElementById("checklistProgress");
  const barEl = document.getElementById("checklistBar");
  const hintEl = document.getElementById("checklistHint");
  const resetBtn = document.getElementById("resetChecklist");
  if (!itemsEl || !progressEl || !barEl || !hintEl) return;

  const state = WEEKLY_CHECKLIST.map((_, idx) => idx < 2);

  function render() {
    const doneCount = state.filter(Boolean).length;
    progressEl.textContent = `${doneCount} / ${state.length}`;
    barEl.style.width = `${(doneCount / state.length) * 100}%`;
    hintEl.textContent =
      doneCount === state.length
        ? "本周全套私域数据已完成，可直接投屏开周会。"
        : "勾选每一步，模拟周度全链路写前预览与校验节奏。";

    itemsEl.innerHTML = "";
    WEEKLY_CHECKLIST.forEach((item, idx) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <label class="check-row${state[idx] ? " done" : ""}">
          <input type="checkbox" ${state[idx] ? "checked" : ""} />
          <div>
            <div class="check-title">${item.title}</div>
            <div class="check-sub">${item.sub}</div>
          </div>
        </label>
      `;
      li.querySelector("input").addEventListener("change", (e) => {
        state[idx] = e.target.checked;
        render();
      });
      itemsEl.appendChild(li);
    });
  }

  resetBtn?.addEventListener("click", () => {
    for (let i = 0; i < state.length; i++) state[i] = false;
    render();
  });

  render();
}

// 快速上手选项卡
function initQuickStart() {
  const tabsEl = document.getElementById("qsTabs");
  const contentEl = document.getElementById("qsContent");
  if (!tabsEl || !contentEl) return;

  let activeId = QUICKSTART_MODES[0].id;

  function renderContent(mode) {
    contentEl.innerHTML = `
      <h3>${mode.title}</h3>
      <p>${mode.desc}</p>
      <pre class="qs-code-block">${mode.code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
      <button type="button" class="copy-cmd-btn" id="copyQsBtn">复制常用指令</button>
    `;
    const btn = document.getElementById("copyQsBtn");
    btn?.addEventListener("click", () => copyText(mode.copyText, btn));
  }

  function renderTabs() {
    tabsEl.innerHTML = "";
    QUICKSTART_MODES.forEach((mode) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `qs-tab${mode.id === activeId ? " active" : ""}`;
      btn.textContent = mode.label;
      btn.addEventListener("click", () => {
        activeId = mode.id;
        renderTabs();
        renderContent(mode);
      });
      tabsEl.appendChild(btn);
    });
  }

  renderTabs();
  renderContent(QUICKSTART_MODES[0]);
}

document.addEventListener("DOMContentLoaded", () => {
  initStickyNav();
  initRouterSandbox();
  initSkillWorkbench();
  initChecklist();
  initQuickStart();
});
