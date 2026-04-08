function formatNumber(value) {
  return new Intl.NumberFormat("zh-CN").format(value);
}

function formatRopeTheta(value) {
  if (Number(value) === 1000000) {
    return "1e6";
  }
  return String(value);
}

function createMetricCard(label, value) {
  const card = document.createElement("div");
  card.className = "metric-card";
  card.innerHTML = `<span>${label}</span><strong>${value}</strong>`;
  return card;
}

function createMiniMetric(label, value) {
  const card = document.createElement("div");
  card.className = "mini-metric";
  card.innerHTML = `<span>${label}</span><strong>${value}</strong>`;
  return card;
}

function renderHero(data) {
  const container = document.getElementById("hero-summary");
  const summary = data.architecture.summary;
  const cards = [
    ["参数规模", `${summary.parameter_count_millions}M`],
    ["上下文窗口", `${summary.max_position_embeddings}`],
    ["注意力头数", `${summary.num_attention_heads} / KV ${summary.num_key_value_heads}`],
    ["前馈维度", `${summary.intermediate_size}`]
  ];
  cards.forEach(([label, value]) => container.appendChild(createMetricCard(label, value)));
}

function renderArchitecture(data) {
  const summary = data.architecture.summary;
  const summaryGrid = document.getElementById("architecture-summary");
  const stack = document.getElementById("stack-diagram");
  const moduleGrid = document.getElementById("module-grid");
  const notes = document.getElementById("architecture-notes");

  [
    ["模型类型", data.architecture.type],
    ["隐藏维度", summary.hidden_size],
    ["层数", summary.num_hidden_layers],
    ["激活函数", summary.hidden_act],
    ["词表大小", summary.vocab_size],
    ["RMSNorm eps", summary.rms_norm_eps],
    ["RoPE 基数 theta", formatRopeTheta(summary.rope_theta)],
    ["数据类型", summary.dtype]
  ].forEach(([label, value]) => summaryGrid.appendChild(createMetricCard(label, value)));

  data.architecture.stack.forEach((item) => {
    const node = document.createElement("article");
    node.className = "stack-step";
    node.innerHTML = `
      <h3>${item.name}</h3>
      <p>${item.detail}${item.params ? ` · ${formatNumber(item.params)} params` : ""}</p>
    `;
    stack.appendChild(node);
  });

  data.architecture.modules.forEach((section) => {
    const card = document.createElement("article");
    card.className = "module-card";
    const rows = section.items
      .map(
        (item) => `
          <div class="module-row">
            <div>
              <strong>${item.name}</strong>
              <small>${item.shape}</small>
            </div>
            <div>${formatNumber(item.params)}</div>
          </div>
        `
      )
      .join("");
    card.innerHTML = `
      <div class="module-head">
        <h3>${section.section}</h3>
        <p>单个 Transformer Block 内部模块参数拆解</p>
      </div>
      <div class="module-body">
        ${rows}
        <div class="module-total">
          <span>${section.section} 小计</span>
          <span>${formatNumber(section.total)}</span>
        </div>
      </div>
    `;
    moduleGrid.appendChild(card);
  });

  data.architecture.notes.forEach((item) => {
    const card = document.createElement("div");
    card.className = "note-card";
    card.textContent = item;
    notes.appendChild(card);
  });
}

function renderKvCache(experiments) {
  const kv = experiments.kv_cache;
  if (!kv) return;

  document.getElementById("kv-meta").textContent =
    `prompt tokens ≈ ${kv.meta.prompt_tokens} · ${kv.meta.warmup_runs} 次预热 + ${kv.meta.benchmark_runs} 次正式测试`;

  const highlightContainer = document.getElementById("kv-highlights");
  kv.highlights.forEach((item) => highlightContainer.appendChild(createMiniMetric(item.label, item.value)));

  const table = document.getElementById("kv-table");
  table.innerHTML = `
    <thead>
      <tr>
        <th>输出长度</th>
        <th>关闭 Cache TTFT</th>
        <th>开启 Cache TTFT</th>
        <th>关闭 Cache 总耗时</th>
        <th>开启 Cache 总耗时</th>
        <th>关闭 Cache Tokens/s</th>
        <th>开启 Cache Tokens/s</th>
        <th>加速比</th>
      </tr>
    </thead>
    <tbody>
      ${kv.summary
        .map(
          (row) => `
            <tr>
              <td>${row.output_length}</td>
              <td>${row.no_cache_ttft_ms} ms</td>
              <td>${row.cache_ttft_ms} ms</td>
              <td>${row.no_cache_latency_ms} ms</td>
              <td>${row.cache_latency_ms} ms</td>
              <td>${row.no_cache_tokens_per_sec}</td>
              <td>${row.cache_tokens_per_sec}</td>
              <td>${row.speedup}x</td>
            </tr>
          `
        )
        .join("")}
    </tbody>
  `;
}

function renderSampling(experiments) {
  const sampling = experiments.sampling;
  if (!sampling) return;

  document.getElementById("sampling-meta").textContent =
    `每组参数重复 ${sampling.meta.repeats} 次 · prompt: ${sampling.meta.prompt}`;

  const grid = document.getElementById("sampling-grid");
  sampling.rows.forEach((row) => {
    const outputs = (row.samples || [])
      .map(
        (sample) => `
          <div class="sample-output-block">
            <strong>第 ${sample.run} 次输出</strong>
            <p>${sample.content}</p>
          </div>
        `
      )
      .join("");

    const card = document.createElement("article");
    card.className = "sample-card";
    card.innerHTML = `
      <h4>${row.label}</h4>
      <div class="sample-meta">T=${row.temperature} / top_p=${row.top_p} / top_k=${row.top_k}</div>
      <div class="summary-list">
        <div class="summary-row"><span>平均耗时</span><strong>${row.avg_latency_ms} ms</strong></div>
        <div class="summary-row"><span>平均 Tokens/s</span><strong>${row.avg_tokens_per_sec}</strong></div>
        <div class="summary-row"><span>唯一 Token 比例</span><strong>${row.avg_unique_token_ratio}</strong></div>
        <div class="summary-row"><span>文内重复率</span><strong>${row.avg_repetition_rate}</strong></div>
        <div class="summary-row"><span>跨次一致率</span><strong>${row.cross_run_consistency}</strong></div>
      </div>
      ${outputs}
    `;
    grid.appendChild(card);
  });
}

function renderContext(experiments) {
  const context = experiments.context_length;
  if (!context) return;

  document.getElementById("context-meta").textContent =
    `max_new_tokens=${context.meta.max_new_tokens} · ${context.meta.benchmark_runs} 次正式测试`;

  const highlightContainer = document.getElementById("context-highlights");
  context.highlights.forEach((item) => highlightContainer.appendChild(createMiniMetric(item.label, item.value)));

  const table = document.getElementById("context-table");
  table.innerHTML = `
    <thead>
      <tr>
        <th>输入长度</th>
        <th>平均输入 Token 数</th>
        <th>平均 Prefill</th>
        <th>平均 Decode</th>
        <th>平均 TTFT</th>
        <th>平均总耗时</th>
        <th>平均 Tokens/s</th>
        <th>平均 GPU 显存</th>
      </tr>
    </thead>
    <tbody>
      ${context.rows
        .map(
          (row) => `
            <tr>
              <td>${row.input_length}</td>
              <td>${row.avg_prompt_tokens}</td>
              <td>${row.avg_prefill_latency_ms} ms</td>
              <td>${row.avg_decode_latency_ms} ms</td>
              <td>${row.avg_ttft_ms} ms</td>
              <td>${row.avg_total_latency_ms} ms</td>
              <td>${row.avg_tokens_per_sec}</td>
              <td>${row.avg_gpu_memory_mb} MB</td>
            </tr>
          `
        )
        .join("")}
    </tbody>
  `;
}

function bootstrap() {
  const data = window.SHOWCASE_DATA;
  if (!data) {
    return;
  }
  renderHero(data);
  renderArchitecture(data);
  renderKvCache(data.experiments);
  renderSampling(data.experiments);
  renderContext(data.experiments);
}

bootstrap();
