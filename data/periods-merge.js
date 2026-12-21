/* ============================================================
 * 建筑 / 结构专业智能组价系统 —— 信息价期号合并
 * 机制：window.MATERIAL_PRICE 由 app.js 在每次取价时实时读取，
 *       本文件按期号重建该对象，即可让主材价随期号切换。
 *       CONCRETE_PRICE 本期无信息价来源，保持市场价不变。
 * ============================================================ */
(function () {
  var BASE = JSON.parse(JSON.stringify(window.MATERIAL_PRICE || {}));
  var BASE_CONC = JSON.parse(JSON.stringify(window.CONCRETE_PRICE || {}));

  function periodOf(p) {
    var list = window.TJ_BLD_PERIODS || [];
    for (var i = 0; i < list.length; i++) if (list[i].period === p) return list[i];
    return null;
  }

  window.TJ_BLD_APPLY = function (p) {
    var src = (p && p !== 'base') ? periodOf(p) : null;
    var out = {};
    for (var k in BASE) out[k] = BASE[k];
    var used = [];
    if (src && src.material) {
      for (var k2 in src.material) {
        if (src.material[k2] != null) { out[k2] = src.material[k2]; used.push(k2); }
      }
    }
    window.MATERIAL_PRICE = out;
    window.CONCRETE_PRICE = BASE_CONC;
    window.TJ_BLD_CUR = src ? src.period : 'base';
    window.TJ_BLD_USED = used;
    return used;
  };

  function initUI() {
    var sel = document.getElementById('periodSelect');
    if (!sel) return;
    var opts = [{ v: 'base', t: '市场价基准' }];
    (window.TJ_BLD_PERIODS || []).forEach(function (p) { opts.push({ v: p.period, t: p.label }); });
    sel.innerHTML = opts.map(function (o) {
      return '<option value="' + o.v + '">' + o.t + '</option>';
    }).join('');
    sel.addEventListener('change', function () {
      var used = window.TJ_BLD_APPLY(sel.value);
      var tip = document.getElementById('periodTip');
      if (tip) {
        tip.textContent = (sel.value === 'base')
          ? '当前按平台市场价（含税）计价。'
          : ('当前按「' + sel.options[sel.selectedIndex].text + '」信息价计价：' +
             (used.length ? used.length + ' 项主材已更新（' + used.join('、') + '），其余沿用市场价' : '本期无可对应信息价，全部沿用市场价') +
             '。切换期号会自动重新计价。');
      }
      /* 已上传过清单时，自动重新解析以应用新价格 */
      var inp = document.getElementById('excelFile');
      if (inp && inp.files && inp.files.length) {
        try {
          var dt = new DataTransfer();
          dt.items.add(inp.files[0]);
          inp.files = dt.files;
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        } catch (e) { /* 旧浏览器不支持 DataTransfer，忽略 */ }
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initUI);
  else initUI();
})();
