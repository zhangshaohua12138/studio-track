/* 小系统 · 办事进度查询演示 */
(function(){
  "use strict";

  var DB = [
    {
      code: "SLJ-2026-0042",
      phone: "8842",
      kind: "报修 · 水表异常",
      title: "水表读数异常，申请核查",
      status: "处理中",
      applicant: "张女士",
      tel: "138****8842",
      addr: "城东街道 光明小区 3 号楼 2 单元",
      created: "2026-12-02 09:14",
      dept: "城东营业所",
      handler: "李工",
      due: "2026-12-05",
      duration: "已耗时 1 天 6 小时",
      sla: "正常",
      rate: false,
      steps: [
        { t: "已受理", d: "客服中心收到您的报修，已登记工单", tm: "12-02 09:14", s: "done" },
        { t: "已派单", d: "派至城东营业所，承办人：李工", tm: "12-02 10:02", s: "done" },
        { t: "现场核查中", d: "工作人员已到现场，正在核对表具与读数", tm: "12-03 08:40", s: "now" },
        { t: "办理结果", d: "预计 12-05 前完成，办结后会短信通知", tm: "—", s: "pend" },
        { t: "办结回访", d: "办结后可在此对本次办理评价", tm: "—", s: "pend" }
      ]
    },
    {
      code: "SLJ-2026-0057",
      phone: "5713",
      kind: "报装 · 居民新装",
      title: "新购二手房申请办理用水开户",
      status: "已办结",
      applicant: "王先生",
      tel: "139****5713",
      addr: "城西街道 幸福里 12 号楼 501",
      created: "2026-11-21 14:02",
      dept: "城西营业所",
      handler: "赵工",
      due: "2026-11-28",
      duration: "办理用时 4 天 3 小时",
      sla: "按期办结",
      rate: true,
      steps: [
        { t: "已受理", d: "材料齐全，已受理并生成工单", tm: "11-21 14:02", s: "done" },
        { t: "资料审核", d: "产权证明与身份信息核对通过", tm: "11-22 09:26", s: "done" },
        { t: "现场施工", d: "完成表具安装与通水测试", tm: "11-24 15:40", s: "done" },
        { t: "已办结", d: "账户已开通，首期水费从 12 月起计", tm: "11-25 17:12", s: "done" },
        { t: "回访评价", d: "本次办理已完成，欢迎评价", tm: "11-25 17:12", s: "done" }
      ]
    },
    {
      code: "SLJ-2026-0061",
      phone: "2077",
      kind: "投诉 · 水压不足",
      title: "高层住户反映水压不足，影响正常用水",
      status: "已受理",
      applicant: "刘先生",
      tel: "137****2077",
      addr: "南湖街道 江南新村 8 号楼 1102",
      created: "2026-12-04 08:35",
      dept: "待派单",
      handler: "—",
      due: "2026-12-06",
      duration: "已办 5 小时",
      sla: "临期提醒",
      rate: false,
      steps: [
        { t: "已受理", d: "投诉已登记，将按片区指派承办部门", tm: "12-04 08:35", s: "done" },
        { t: "派单中", d: "客服正在按片区匹配承办单位，今日内完成派单", tm: "—", s: "now" },
        { t: "现场处理", d: "承办单位上门查看管网与二次加压设备", tm: "—", s: "pend" },
        { t: "办理结果", d: "处理完成后电话回复投诉人", tm: "—", s: "pend" }
      ]
    }
  ];

  var $ = function(id){ return document.getElementById(id); };
  var current = null;

  function esc(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c];
    });
  }

  function badgeColor(status){
    if (status === "已办结") return "border-color:rgba(61,220,151,.5);color:#3DDC97";
    if (status === "已受理") return "border-color:rgba(150,185,220,.4);color:#A9BCCD";
    return "border-color:rgba(72,199,255,.5);color:#48C7FF";
  }

  function find(q){
    var key = String(q || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!key) return null;
    for (var i = 0; i < DB.length; i++){
      if (DB[i].code === key) return DB[i];
    }
    for (var j = 0; j < DB.length; j++){
      if (DB[j].phone === key) return DB[j];
    }
    return null;
  }

  function renderPhone(r){
    $("tkForm").hidden = true;
    $("tkResult").hidden = false;
    $("tkKind").textContent = r.kind;
    $("tkTitle").textContent = r.title;
    var badge = $("tkBadge");
    badge.textContent = r.status;
    badge.setAttribute("style", "flex:0 0 auto;font-family:var(--mono);font-size:8px;padding:3px 7px;border:1px solid;border-radius:2px;white-space:nowrap;" + badgeColor(r.status));

    $("tkFacts").innerHTML =
      '<div><span>业务编号</span><span>' + esc(r.code) + '</span></div>' +
      '<div><span>承办单位</span><span>' + esc(r.dept) + (r.handler !== "—" ? " · " + esc(r.handler) : "") + '</span></div>' +
      '<div><span>受理时间</span><span>' + esc(r.created) + '</span></div>' +
      '<div><span>承诺办结</span><span>' + esc(r.due) + '</span></div>';

    $("tkSteps").innerHTML = r.steps.map(function(s){
      var cls = "tl-step " + (s.s === "done" ? "done" : s.s === "now" ? "now" : "pend");
      return '<div class="' + cls + '"><div class="st">' + esc(s.t) + '</div>' +
             '<div class="sd">' + esc(s.d) + '<span class="tm">' + esc(s.tm) + '</span></div></div>';
    }).join("");

    $("tkRateWrap").hidden = !r.rate;
    [].slice.call(document.querySelectorAll("#tkStars button")).forEach(function(b){ b.classList.remove("on"); });
  }

  function renderAdmin(r){
    $("tkAdminMeta").textContent = "后台 · " + r.code;
    $("tkSheetTitle").textContent = r.code + " · " + r.kind;
    $("tkSheetSub").textContent = r.title;
    var rows = [
      ["申请人", r.applicant + "（" + r.tel + "）"],
      ["事项地址", r.addr],
      ["受理时间", r.created],
      ["承办部门", r.dept + (r.handler !== "—" ? "（" + r.handler + "）" : "")],
      ["承诺时限", r.due],
      ["当前状态", r.status],
      ["办理时长", r.duration],
      ["时限状态", r.sla]
    ];
    $("tkSheetBody").innerHTML = rows.map(function(row, i){
      var val = esc(row[1]);
      if (i === 5){
        var c = r.status === "已办结" ? "#1c7a49" : r.status === "已受理" ? "#5c6a76" : "#12598a";
        val = '<span style="display:inline-block;padding:1px 8px;border:1px solid ' + c + ';border-radius:2px;color:' + c + ';font-size:11px">' + esc(row[1]) + '</span>';
      } else if (i === 7){
        var warn = (r.sla === "临期提醒" || r.sla === "超时");
        val = '<span style="color:' + (warn ? "#b4552e" : "#1c7a49") + ';font-weight:' + (warn ? "600" : "400") + '">' + esc(row[1]) + '</span>';
      }
      return '<tr><th style="width:110px">' + esc(row[0]) + '</th><td>' + val + '</td></tr>';
    }).join("");
    $("tkSheetFoot").textContent = "市民提交 → 受理 → 派单 → 办理 → 办结";
  }

  function query(val){
    var r = find(val);
    if (!r){
      $("tkErr").textContent = "没查到这条记录，检查一下编号或手机号后四位。";
      return;
    }
    $("tkErr").textContent = "";
    current = r;
    renderPhone(r);
    renderAdmin(r);
  }

  $("tkSubmit").addEventListener("click", function(){ query($("tkCode").value); });
  $("tkCode").addEventListener("keydown", function(e){ if (e.key === "Enter") query($("tkCode").value); });
  $("tkBack").addEventListener("click", function(){
    $("tkResult").hidden = true;
    $("tkForm").hidden = false;
    $("tkCode").value = "";
    $("tkCode").focus();
  });
  [].slice.call(document.querySelectorAll("[data-code]")).forEach(function(b){
    if (!b.classList.contains("btn")) return;
    b.addEventListener("click", function(){
      $("tkCode").value = b.getAttribute("data-code");
      query(b.getAttribute("data-code"));
      $("tkCode").scrollIntoView({block: "center", behavior: "smooth"});
    });
  });
  [].slice.call(document.querySelectorAll("#tkStars button")).forEach(function(b){
    b.addEventListener("click", function(){
      var n = Number(b.getAttribute("data-s"));
      [].slice.call(document.querySelectorAll("#tkStars button")).forEach(function(x, i){
        x.classList.toggle("on", i < n);
      });
    });
  });

  /* 首次进入先在右边放一条示例，左边留空让访客自己查 */
  renderAdmin(DB[0]);
  $("tkCode").focus();
})();
