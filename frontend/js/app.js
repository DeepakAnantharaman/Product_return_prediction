/* Product Return Predictor — vanilla JS UI */

/* ---------- Form configuration ---------- */

// Values below come from the training dataset (dataset/returns_dataset.csv),
// so the model always receives categories it has actually seen.
const SUB_CATEGORIES = {
  "Beauty": ["Haircare", "Makeup", "Skincare"],
  "Books": ["Academic", "Fiction", "Non-Fiction"],
  "Electronics": ["Audio", "Laptops", "Mobiles"],
  "Fashion": ["Accessories", "Footwear", "Kids", "Men", "Women"],
  "Home": ["Decor", "Furniture", "Kitchen"],
  "Sports": ["Fitness", "Outdoor", "Team Sports"],
  "Toys": ["Action Figures", "Educational", "Outdoor Play"]
};

const BRANDS = Array.from({ length: 30 }, function (_, i) { return "Brand_" + (i + 1); });

const DEFAULTS = {
  product_category: "Electronics",
  sub_category: "Mobiles",
  brand: "Brand_1",
  product_price: 500,
  discount_percent: 15,
  product_rating: 4.2,
  review_count: 120,
  fragile_item: 0,
  warranty_available: 1,
  product_return_rate: 0.12,
  category_return_rate: 0.18,
  brand_return_rate: 0.1,
  defect_rate: 0.03,
  seller_rating: 4.5,
  seller_return_rate: 0.08,
  fulfillment_type: "Marketplace Fulfilled",
  payment_method: "Credit Card",
  quantity: 1,
  shipping_distance_km: 250,
  delayed_delivery: 0,
  wishlist_before_purchase: 1,
  product_page_views: 35,
  customer_support_calls: 1,
  chat_interactions: 0
};

const FIELD_GROUPS = [
  {
    title: "Product", icon: "🛍️",
    fields: [
      { key: "product_category", label: "Category", type: "select", options: Object.keys(SUB_CATEGORIES) },
      { key: "sub_category", label: "Sub-category", type: "select", options: SUB_CATEGORIES[DEFAULTS.product_category] },
      { key: "brand", label: "Brand", type: "select", options: BRANDS },
      { key: "product_price", label: "Price (₹)", type: "number", step: "0.01", min: 0 },
      { key: "discount_percent", label: "Discount %", type: "number", step: "0.1", min: 0, max: 100 },
      { key: "product_rating", label: "Rating", type: "number", step: "0.1", min: 0, max: 5 },
      { key: "review_count", label: "Review Count", type: "number", step: "1", min: 0 },
      { key: "quantity", label: "Quantity", type: "number", step: "1", min: 1 },
      { key: "fragile_item", label: "Fragile", type: "toggle" },
      { key: "warranty_available", label: "Warranty", type: "toggle" }
    ]
  },
  {
    title: "Risk Rates", icon: "📊",
    fields: [
      { key: "product_return_rate", label: "Product Return Rate", type: "number", step: "0.01", min: 0, max: 1 },
      { key: "category_return_rate", label: "Category Return Rate", type: "number", step: "0.01", min: 0, max: 1 },
      { key: "brand_return_rate", label: "Brand Return Rate", type: "number", step: "0.01", min: 0, max: 1 },
      { key: "defect_rate", label: "Defect Rate", type: "number", step: "0.01", min: 0, max: 1 }
    ]
  },
  {
    title: "Seller & Logistics", icon: "🚚",
    fields: [
      { key: "seller_rating", label: "Seller Rating", type: "number", step: "0.1", min: 0, max: 5 },
      { key: "seller_return_rate", label: "Seller Return Rate", type: "number", step: "0.01", min: 0, max: 1 },
      { key: "fulfillment_type", label: "Fulfillment", type: "select", options: ["Marketplace Fulfilled", "Seller Fulfilled"] },
      { key: "shipping_distance_km", label: "Distance (km)", type: "number", step: "0.1", min: 0 },
      { key: "delayed_delivery", label: "Delayed", type: "toggle" }
    ]
  },
  {
    title: "Customer", icon: "👤",
    fields: [
      { key: "payment_method", label: "Payment", type: "select", options: ["Credit Card", "Debit Card", "UPI", "COD", "Wallet"] },
      { key: "wishlist_before_purchase", label: "Wishlisted", type: "toggle" },
      { key: "product_page_views", label: "Page Views", type: "number", step: "1", min: 0 },
      { key: "customer_support_calls", label: "Support Calls", type: "number", step: "1", min: 0 },
      { key: "chat_interactions", label: "Chat Messages", type: "number", step: "1", min: 0 }
    ]
  }
];

/* ---------- Helpers ---------- */

function $(id) { return document.getElementById(id); }

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) {
    if (k === "class") node.className = attrs[k];
    else if (k === "text") node.textContent = attrs[k];
    else node.setAttribute(k, attrs[k]);
  });
  (children || []).forEach(function (c) { node.appendChild(c); });
  return node;
}

function allFields() {
  return FIELD_GROUPS.reduce(function (acc, g) { return acc.concat(g.fields); }, []);
}

/* ---------- Form ---------- */

let formState = Object.assign({}, DEFAULTS);

function buildForm() {
  const container = $("form-groups");
  container.innerHTML = "";

  FIELD_GROUPS.forEach(function (group, gi) {
    const wrap = el("div", { class: "form-group" });
    if (gi > 0) wrap.appendChild(el("hr", { class: "separator" }));
    wrap.appendChild(el("p", { class: "group-title", text: group.icon + " " + group.title }));

    const grid = el("div", { class: "field-grid" });
    group.fields.forEach(function (f) { grid.appendChild(buildField(f)); });
    wrap.appendChild(grid);
    container.appendChild(wrap);
  });
}

function buildField(f) {
  const id = "field-" + f.key;
  const wrap = el("div", { class: f.type === "toggle" ? "field field-toggle" : "field" });
  wrap.appendChild(el("label", { for: id, class: "label", text: f.label }));

  if (f.type === "number") {
    const input = el("input", { id: id, name: f.key, type: "number", class: "input", step: f.step });
    if (f.min !== undefined) input.min = f.min;
    if (f.max !== undefined) input.max = f.max;
    input.value = formState[f.key];
    input.addEventListener("input", function () {
      formState[f.key] = input.value === "" ? "" : parseFloat(input.value);
    });
    wrap.appendChild(input);
  }

  if (f.type === "select") {
    const select = el("select", { id: id, name: f.key, class: "input select" });
    fillSelect(select, f.options, formState[f.key]);
    select.addEventListener("change", function () {
      formState[f.key] = select.value;
      if (f.key === "product_category") updateSubCategories();
    });
    wrap.appendChild(select);
  }

  if (f.type === "toggle") {
    const btn = el("button", { id: id, type: "button", role: "switch", class: "switch" }, [
      el("span", { class: "switch-thumb" })
    ]);
    btn.setAttribute("aria-checked", String(formState[f.key] === 1));
    btn.addEventListener("click", function () {
      formState[f.key] = formState[f.key] === 1 ? 0 : 1;
      btn.setAttribute("aria-checked", String(formState[f.key] === 1));
    });
    wrap.appendChild(btn);
  }

  return wrap;
}

function fillSelect(select, options, selected) {
  select.innerHTML = "";
  options.forEach(function (opt) {
    const o = el("option", { value: opt, text: opt });
    if (opt === selected) o.selected = true;
    select.appendChild(o);
  });
}

// Sub-category choices depend on the selected category
function updateSubCategories() {
  const subs = SUB_CATEGORIES[formState.product_category] || [];
  formState.sub_category = subs[0] || "";
  fillSelect($("field-sub_category"), subs, formState.sub_category);
}

function validate() {
  const errors = [];
  allFields().forEach(function (f) {
    if (f.type !== "number") return;
    const v = formState[f.key];
    if (v === "" || Number.isNaN(v)) { errors.push(f.label + " is required"); return; }
    if (f.min !== undefined && v < f.min) errors.push(f.label + " must be at least " + f.min);
    if (f.max !== undefined && v > f.max) errors.push(f.label + " must be at most " + f.max);
  });
  if (formState.product_price <= 0) errors.push("Price must be greater than 0");
  return errors;
}

async function handleSubmit(e) {
  e.preventDefault();
  const errBox = $("form-error");
  errBox.hidden = true;

  const errors = validate();
  if (errors.length) {
    errBox.textContent = errors.join(". ");
    errBox.hidden = false;
    return;
  }

  renderLoading();
  $("predict-btn").disabled = true;
  try {
    const result = await predictReturn(formState);
    renderResult(result);
  } catch (err) {
    renderEmpty();
    errBox.textContent = err.message || "Prediction failed";
    errBox.hidden = false;
  } finally {
    $("predict-btn").disabled = false;
  }
}

function handleReset() {
  formState = Object.assign({}, DEFAULTS);
  buildForm();
  $("form-error").hidden = true;
}

/* ---------- Result card ---------- */

const RISK = {
  Low:    { cls: "risk-low",    label: "Low Risk" },
  Medium: { cls: "risk-medium", label: "Medium Risk" },
  High:   { cls: "risk-high",   label: "High Risk" }
};

function renderEmpty() {
  const card = $("result");
  card.className = "card card-dashed";
  card.innerHTML =
    '<div class="card-content empty-state">' +
      '<div class="empty-icon"><svg class="icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"/></svg></div>' +
      '<p class="muted">Fill in order details and click <strong>Predict</strong></p>' +
    '</div>';
}

function renderLoading() {
  const card = $("result");
  card.className = "card";
  card.innerHTML =
    '<div class="card-content empty-state">' +
      '<div class="spinner"></div>' +
      '<p class="muted">Analyzing order…</p>' +
    '</div>';
}

function renderResult(result) {
  const cfg = RISK[result.risk_level] || RISK.Medium;
  const p = result.return_probability;
  // Semi-circle arc of radius 70 → length = π·70
  const arcLen = Math.PI * 70;
  const filled = arcLen * Math.min(Math.max(p, 0), 1);

  const card = $("result");
  card.className = "card fade-up";
  card.innerHTML =
    '<div class="card-header"><h2 class="card-title">Prediction Result</h2></div>' +
    '<div class="card-content result-body ' + cfg.cls + '">' +
      '<div class="gauge">' +
        '<svg width="160" height="90" viewBox="0 0 160 90" role="img" aria-label="Return probability ' + (p * 100).toFixed(1) + ' percent">' +
          '<path class="gauge-track" d="M 10 80 A 70 70 0 0 1 150 80" fill="none" stroke-width="12" stroke-linecap="round"/>' +
          '<path class="gauge-fill gauge-animate" d="M 10 80 A 70 70 0 0 1 150 80" fill="none" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + filled + ' ' + arcLen + '"/>' +
          '<text class="gauge-text" x="80" y="70" text-anchor="middle">' + (p * 100).toFixed(1) + '%</text>' +
        '</svg>' +
        '<span class="badge risk-badge"><span class="dot pulse-glow"></span>' + cfg.label + '</span>' +
      '</div>' +
      '<div class="stat-grid">' +
        '<div class="stat"><p class="muted small">Probability</p><p class="stat-value mono">' + (p * 100).toFixed(2) + '%</p></div>' +
        '<div class="stat"><p class="muted small">Prediction</p><p class="stat-value">' + (result.predicted_returned ? "Will Return" : "Won't Return") + '</p></div>' +
      '</div>' +
    '</div>';
}

/* ---------- Model info (charts) ---------- */

const METRIC_COLORS = {
  Accuracy: "var(--chart-1)",
  Precision: "var(--chart-2)",
  Recall: "var(--chart-3)",
  F1: "var(--chart-5)"
};

function renderMetrics(metrics) {
  const body = $("metrics-body");
  body.innerHTML = "";
  const list = el("div", { class: "bar-list" });

  metrics.forEach(function (m, i) {
    const pct = m.value * 100;
    const fill = el("div", { class: "bar-fill bar-animate" });
    fill.style.width = pct + "%";
    fill.style.background = METRIC_COLORS[m.name] || "var(--primary)";
    fill.style.animationDelay = (i * 100) + "ms";

    list.appendChild(el("div", { class: "metric" }, [
      el("div", { class: "metric-head" }, [
        el("span", { class: "muted", text: m.name }),
        el("span", { class: "mono strong", text: pct.toFixed(1) + "%" })
      ]),
      el("div", { class: "bar-track bar-lg" }, [fill])
    ]));
  });
  body.appendChild(list);
}

function cleanFeatureName(raw) {
  return raw
    .replace(/^(brand_|payment_method_|product_category_|sub_category_|fulfillment_type_)/, function (m) {
      return m.replace(/_$/, ": ").replace(/_/g, " ");
    })
    .replace(/_/g, " ")
    .replace(/\b\w/g, function (c) { return c.toUpperCase(); });
}

function renderFeatures(features) {
  const body = $("features-body");
  body.innerHTML = "";
  const top = features.slice(0, 15);
  const maxVal = top.length ? top[0].importance : 1;
  const list = el("div", { class: "bar-list tight" });

  top.forEach(function (f, i) {
    const fill = el("div", { class: "bar-fill gradient bar-animate" });
    fill.style.width = (f.importance / maxVal * 100) + "%";
    fill.style.animationDelay = (i * 60) + "ms";

    const row = el("div", { class: "feature-row", title: f.feature + ": " + f.importance.toFixed(4) }, [
      el("span", { class: "feature-name muted", text: cleanFeatureName(f.feature) }),
      el("div", { class: "bar-track" }, [fill]),
      el("span", { class: "feature-val mono muted", text: f.importance.toFixed(2) })
    ]);
    list.appendChild(row);
  });
  body.appendChild(list);
}

async function loadModelInfo() {
  try {
    const info = await fetchModelInfo();
    const badge = $("model-badge");
    badge.textContent = "Model: " + info.model_name;
    badge.hidden = false;
    renderMetrics(info.metrics);
    renderFeatures(info.feature_importance);
  } catch (err) {
    const e = $("model-error");
    e.textContent = "⚠ " + (err.message || "Failed to load model info");
    e.hidden = false;
    $("metrics-body").innerHTML = '<p class="muted center pad">Metrics unavailable</p>';
    $("features-body").innerHTML = '<p class="muted center pad">Feature importance unavailable</p>';
  }
}

/* ---------- Init ---------- */

document.addEventListener("DOMContentLoaded", function () {
  buildForm();
  renderEmpty();
  $("prediction-form").addEventListener("submit", handleSubmit);
  $("reset-btn").addEventListener("click", handleReset);
  loadModelInfo();
});
