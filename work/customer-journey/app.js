"use strict";

/* ============================================================
   THE LAST 10%: prototype logic
   Product names, prices and descriptions are quoted from the
   live Growtopia Shop. The interface and order data are fictional.
   ============================================================ */

const stageNumbers = {
  Discover: "01",
  Compare: "02",
  Commit: "03",
  Pay: "04",
  Receive: "05",
  Recover: "06",
};

const stages = ["Discover", "Compare", "Commit", "Pay", "Receive", "Recover"];

const bundles = {
  rain: {
    key: "rain",
    name: "It's Rainin' Gems",
    gems: 2500000,
    price: 38.99,
    items: [
      { singular: "World Lock", plural: "World Locks", qty: 630 },
      { singular: "Growtoken", plural: "Growtokens", qty: 2 },
      { singular: "Megaphone", plural: "Megaphones", qty: 1 },
    ],
    desc: "It's Rainin' Gems is our most popular offer. All the gems you could ever want and more!",
    note: "",
  },
  abundance: {
    key: "abundance",
    name: "Gem Abundance",
    gems: 17500000,
    price: 194.99,
    items: [
      { singular: "World Lock", plural: "World Locks", qty: 3680 },
      { singular: "Growtoken", plural: "Growtokens", qty: 10 },
      { singular: "Megaphone", plural: "Megaphones", qty: 5 },
    ],
    desc: "Get an abundance of gems to add to your wealth. Please note World Locks will be credited as 36 Diamond Locks and 80 World Locks. Please make sure you have room in your inventory to receive these items.",
    note: "World Locks arrive as 36 Diamond Locks and 80 World Locks.",
  },
  bounty: {
    key: "bounty",
    name: "Gem Bounty",
    gems: 9000000,
    price: 114.99,
    items: [
      { singular: "World Lock", plural: "World Locks", qty: 2100 },
      { singular: "Growtoken", plural: "Growtokens", qty: 6 },
      { singular: "Megaphone", plural: "Megaphones", qty: 3 },
    ],
    desc: "Get a plethora of gems to add to your wealth. Please note World Locks will be credited as 21 Diamond Locks. Please make sure you have room in your inventory to receive these items.",
    note: "World Locks arrive as 21 Diamond Locks.",
  },
  fountain: {
    key: "fountain",
    name: "Gem Fountain",
    gems: 900000,
    price: 18.99,
    items: [
      { singular: "World Lock", plural: "World Locks", qty: 260 },
      { singular: "Growtoken", plural: "Growtokens", qty: 1 },
    ],
    desc: "Get a pile of Gems to shop to your heart's desire. 260 World Locks and 1 Growtoken. Please note World Locks will be credited as 2 Diamond Locks and 60 World Locks.",
    note: "World Locks arrive as 2 Diamond Locks and 60 World Locks.",
  },
  chest: {
    key: "chest",
    name: "Chest o' Gems",
    gems: 250000,
    price: 7.69,
    items: [{ singular: "World Lock", plural: "World Locks", qty: 84 }],
    desc: "Get a chest containing gems and 84 World Locks. Please make sure you have room in your inventory to receive these items.",
    note: "",
  },
};

const orderSeed = [
  {
    id: "PG-4821-0931",
    bundle: "It's Rainin' Gems",
    total: 38.99,
    status: "Delivered",
    date: "06 Dec 2026, 14:02",
    account: "builder_4821",
    timeline: ["Paid 14:02", "Delivered to game account 14:02"],
    problem: false,
  },
  {
    id: "PG-4817-1042",
    bundle: "Chest o' Gems",
    total: 7.69,
    status: "Payment failed",
    date: "05 Dec 2026, 20:41",
    account: "builder_4821",
    timeline: ["Payment attempted 20:41", "Declined by bank 20:41", "No charge raised"],
    problem: true,
  },
];

const state = {
  screen: "home",
  device: "desktop",
  notes: true,
  account: "",
  cart: 0,
  cartNote: "",
  bundle: "rain",
  method: "card",
  selectedOrder: 0,
  supportOpen: false,
  error: "",
  timer: null,
};

/* ---------- helpers ---------- */

function esc(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (character) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[character];
  });
}

function money(value) {
  return `AED ${Number(value).toFixed(2)}`;
}

function formatNumber(value) {
  return Number(value).toLocaleString("en-US");
}

function itemLabel(item) {
  return item.qty === 1 ? item.singular : item.plural;
}

function shortItems(bundle) {
  return bundle.items
    .map((item) => `${formatNumber(item.qty)} ${itemLabel(item)}`)
    .join(" · ");
}

function contentsLine(bundle) {
  return `${formatNumber(bundle.gems)} Gems · ${shortItems(bundle)}`;
}

function unitPrice(bundle) {
  const perMillion = bundle.price / (bundle.gems / 1000000);
  return `AED ${perMillion.toFixed(2)} per million gems`;
}

function vatParts(bundle) {
  const vat = bundle.price - bundle.price / 1.05;
  return {
    vat: vat.toFixed(2),
    total: bundle.price.toFixed(2),
  };
}

function currentBundle() {
  return bundles[state.bundle] || bundles.rain;
}

function accountName() {
  return state.account || "builder_4821";
}

function pin(number) {
  return `<span class="wf-pin" aria-hidden="true">${number}</span>`;
}

/* ---------- shared wireframe pieces ---------- */

function storeHeader(active) {
  const accountLabel = state.account ? "Account" : "Login";
  const cartNote = state.cartNote
    ? `<p class="wf-note">${esc(state.cartNote)}</p>`
    : "";

  return `
    <header class="wf-header">
      <div class="wf-brand">
        <span class="wf-mark" aria-hidden="true"></span>
        <span>Growtopia<br>Shop</span>
      </div>
      <nav class="wf-nav" aria-label="Shop categories">
        ${["Featured", "Gems", "Subscriptions"]
          .map((label) => `<span class="${label === active ? "on" : ""}">${label}</span>`)
          .join("")}
      </nav>
      <div class="wf-tools">
        <button class="wf-currency" type="button">AED</button>
        <button class="wf-cart" type="button" data-action="cart">Cart <span class="wf-count">${state.cart}</span></button>
        <button class="wf-account" type="button" data-go="account">${accountLabel}</button>
      </div>
    </header>
    ${cartNote}`;
}

function trustBar() {
  return `
    <div class="wf-trust">
      <span>Instant delivery</span>
      <span>VAT included</span>
      <span>Purchase help</span>
    </div>`;
}

function summaryCard() {
  const bundle = currentBundle();
  const vat = vatParts(bundle);
  return `
    <aside class="wf-summary" aria-label="Order summary">
      <div class="wf-image"><span>${esc(bundle.name)}</span></div>
      <h4>Order summary</h4>
      <strong>${esc(bundle.name)}</strong>
      <p>${contentsLine(bundle)}</p>
      <p>Delivered to <b>${esc(accountName())}</b></p>
      <div class="wf-totals">
        <div><span>Total</span><span>AED ${vat.total}</span></div>
        <div><span>Includes 5% VAT</span><span>AED ${vat.vat}</span></div>
      </div>
    </aside>`;
}

/* ---------- screens ---------- */

function homeScreen() {
  const bundle = bundles.rain;
  const cards = [bundles.abundance, bundles.bounty, bundles.fountain, bundles.chest];

  return `
    <div class="wf-page">
      ${storeHeader("Gems")}
      ${trustBar()}
      <main class="wf-main">
        <p class="wf-breadcrumb">Shop / <b>Gems</b></p>

        <section class="wf-feature">
          <div class="wf-feature-copy">
            <h3>${esc(bundle.name)}</h3>
            <p>${esc(bundle.desc)}</p>
            <p class="wf-feature-contents">${contentsLine(bundle)}</p>
            <div class="wf-meta">
              <span class="wf-price">${money(bundle.price)} <small>incl. VAT</small></span>
              <span class="wf-unit">${unitPrice(bundle)} ${pin(1)}</span>
            </div>
            <button class="wf-cta" type="button" data-bundle="${bundle.key}">View bundle ${pin(2)}</button>
          </div>
          <div class="wf-image wf-image--feature"><span>Bundle image<br>16:9</span></div>
        </section>

        <div class="wf-section-head">
          <h3>Gems ${pin(4)}</h3>
          <span>${cards.length + 1} bundles · prices in AED</span>
        </div>

        <div class="wf-grid">
          ${cards
            .map(
              (card) => `
            <article class="wf-card">
              <div class="wf-image"><span>${esc(card.name)}</span></div>
              <h4>${esc(card.name)}</h4>
              <p class="wf-card-sub">${formatNumber(card.gems)} Gems<br>${shortItems(card)}</p>
              <p class="wf-card-unit">${unitPrice(card)}</p>
              <div class="wf-card-price">
                <strong>${money(card.price)}</strong>
                <span>incl. VAT</span>
              </div>
              <button class="wf-cta wf-cta--sm" type="button" data-bundle="${card.key}">View</button>
            </article>`
            )
            .join("")}
        </div>

        <p class="wf-note">${pin(3)} Currency, VAT and purchase help are visible before a price. No install prompt covers the offers.</p>
      </main>
    </div>`;
}

function bundleScreen() {
  const bundle = currentBundle();
  const vat = vatParts(bundle);

  return `
    <div class="wf-page">
      ${storeHeader("Gems")}
      ${trustBar()}
      <main class="wf-main">
        <p class="wf-breadcrumb">Shop / Gems / <b>${esc(bundle.name)}</b></p>

        <div class="wf-detail">
          <div class="wf-gallery">
            <div class="wf-image"><span>${esc(bundle.name)}<br>product image</span></div>
            <div class="wf-thumbs">
              <div class="wf-image"><span>Detail</span></div>
              <div class="wf-image"><span>Bundle</span></div>
              <div class="wf-image"><span>Items</span></div>
            </div>
          </div>

          <div>
            <h2>${esc(bundle.name)}</h2>
            <p>${esc(bundle.desc)}</p>

            <div class="wf-includes">
              <h4>What is included ${pin(1)}</h4>
              <div class="total"><span>Gems</span><span>${formatNumber(bundle.gems)}</span></div>
              ${bundle.items
                .map(
                  (item) =>
                    `<div><span>${itemLabel(item)}</span><span>${formatNumber(item.qty)}</span></div>`
                )
                .join("")}
              <div><span>Delivery</span><span>Immediate, in-game</span></div>
            </div>
            ${bundle.note ? `<p class="wf-hint">${esc(bundle.note)}</p>` : ""}

            <div class="wf-deliver">
              <strong>Delivered to a Grow ID ${pin(2)}</strong>
              <p>We ask for the ID at the next step. It is only used to deliver this purchase.</p>
            </div>

            <div class="wf-price-row">
              <div>
                <span class="wf-price">${money(bundle.price)} ${pin(4)}</span>
                <p class="wf-hint">Including 5% VAT (AED ${vat.vat})</p>
              </div>
              <span class="wf-unit">${unitPrice(bundle)} ${pin(3)}</span>
            </div>

            <button class="wf-cta" type="button" data-go="account">Continue to checkout</button>
            <button class="wf-link" type="button" data-action="add">Add to cart instead</button>
          </div>
        </div>
      </main>
    </div>`;
}

function accountScreen() {
  const bundle = currentBundle();
  const error = state.error
    ? `<p class="wf-error" role="alert">${esc(state.error)}</p>`
    : "";

  return `
    <div class="wf-page">
      ${storeHeader("Gems")}
      ${trustBar()}
      <main class="wf-main">
        <div class="wf-progress" aria-label="Checkout progress">
          <span class="now"><b>1</b> Account</span>
          <span><b>2</b> Review</span>
          <span><b>3</b> Payment</span>
        </div>

        <div class="wf-checkout-grid">
          <div class="wf-form">
            <h3>Where should we deliver? ${pin(1)}</h3>
            <p>Gems go to your game account. Enter the Grow ID you play on.</p>

            <div class="wf-field">
              <label for="grow-id">Grow ID</label>
              <input id="grow-id" type="text" value="${esc(state.account)}" placeholder="e.g. builder_4821" autocomplete="off">
              <p class="wf-hint">Use the same Grow ID you log in with. ${pin(2)}</p>
            </div>

            ${error}

            <div class="wf-security">
              We use this ID to deliver the purchase. Card details are collected on the payment screen.
            </div>

            <button class="wf-cta" type="button" data-action="link">Continue to review ${pin(4)}</button>
            <button class="wf-link" type="button" data-go="bundle">Back to ${esc(bundle.name)}</button>
          </div>

          ${summaryCard()}
        </div>
      </main>
    </div>`;
}

function reviewScreen() {
  const bundle = currentBundle();
  const vat = vatParts(bundle);

  if (!state.cart) {
    return `
      <div class="wf-page">
        ${storeHeader("Gems")}
        <main class="wf-main">
          <div class="wf-center">
            <h3>Your cart is empty</h3>
            <p>Choose a bundle to see the order summary and delivery details.</p>
            <button class="wf-cta" type="button" data-go="home">Browse bundles</button>
          </div>
        </main>
      </div>`;
  }

  return `
    <div class="wf-page">
      ${storeHeader("Gems")}
      ${trustBar()}
      <main class="wf-main">
        <div class="wf-progress" aria-label="Checkout progress">
          <span class="done"><b>1</b> Account</span>
          <span class="now"><b>2</b> Review</span>
          <span><b>3</b> Payment</span>
        </div>

        <div class="wf-checkout-grid">
          <div class="wf-review">
            <h3>Review your order</h3>
            <p>Nothing is charged yet. Payment comes next.</p>

            <div class="wf-line-item">
              <div class="wf-image"><span>Image</span></div>
              <div>
                <h4>${esc(bundle.name)}</h4>
                <p>${contentsLine(bundle)}</p>
                <p>Delivered to <b>${esc(accountName())}</b></p>
              </div>
            </div>

            <div class="wf-summary" style="margin-top: 10px;">
              <h4>Total ${pin(1)}</h4>
              <div class="wf-totals">
                <div><span>Total</span><span>AED ${vat.total}</span></div>
                <div><span>Includes 5% VAT</span><span>AED ${vat.vat}</span></div>
              </div>
            </div>

            <button class="wf-cta" type="button" data-go="payment" style="margin-top: 10px;">Continue to payment ${pin(2)}</button>
            <button class="wf-link" type="button" data-action="remove">Remove item</button>
            ${pin(3)}
            <p class="wf-note">Card details are collected on the next screen, not here.</p>
          </div>

          <aside class="wf-summary" aria-label="What happens next">
            <h4>What happens next</h4>
            <p>Payment is on the next screen. Card details are not collected here.</p>
            <p>Delivery goes to <b>${esc(accountName())}</b> as soon as the payment clears.</p>
            <p>If the payment fails, the cart and Grow ID stay.</p>
          </aside>
        </div>
      </main>
    </div>`;
}

function paymentScreen() {
  const bundle = currentBundle();
  const vat = vatParts(bundle);
  const method = state.method;
  const methodLabels = {
    card: "Card",
    apple: "Apple Pay",
    wallet: "your local wallet",
  };

  const methodNote =
    method === "card"
      ? `
        <div class="wf-field">
          <label for="card-number">Card number</label>
          <input id="card-number" type="text" placeholder="4242 4242 4242 4242" inputmode="numeric">
        </div>
        <div class="wf-row">
          <div class="wf-field">
            <label for="card-expiry">Expiry</label>
            <input id="card-expiry" type="text" placeholder="MM / YY">
          </div>
          <div class="wf-field">
            <label for="card-cvc">CVC</label>
            <input id="card-cvc" type="text" placeholder="123" inputmode="numeric">
          </div>
        </div>`
      : `<p class="wf-note" style="margin: 10px 0;">You will approve ${money(bundle.price)} in ${methodLabels[method] || "the payment provider"}. No card details are stored here.</p>`;

  return `
    <div class="wf-page">
      ${storeHeader("Gems")}
      ${trustBar()}
      <main class="wf-main">
        <div class="wf-progress" aria-label="Checkout progress">
          <span class="done"><b>1</b> Account</span>
          <span class="done"><b>2</b> Review</span>
          <span class="now"><b>3</b> Payment</span>
        </div>

        <div class="wf-checkout-grid">
          <div class="wf-pay">
            <h3>Payment</h3>
            <p>One charge of ${money(bundle.price)}. Delivered immediately after confirmation.</p>

            <div class="wf-methods" role="group" aria-label="Payment method">
              <button type="button" class="${method === "card" ? "on" : ""}" data-action="method" data-method="card">Card</button>
              <button type="button" class="${method === "apple" ? "on" : ""}" data-action="method" data-method="apple">Apple Pay</button>
              <button type="button" class="${method === "wallet" ? "on" : ""}" data-action="method" data-method="wallet">Local wallet</button>
              ${pin(1)}
            </div>

            ${methodNote}

            <div class="wf-field">
              <label for="receipt-email">Email for the receipt</label>
              <input id="receipt-email" type="email" placeholder="you@example.com" autocomplete="email">
            </div>

            <div class="wf-security">
              Payment is processed by the commerce platform. This store does not store your card number.
            </div>

            <button class="wf-cta" type="button" data-action="pay">Pay ${money(bundle.price)} ${pin(2)}</button>
            <p class="wf-hint">You will not be charged twice. If the payment fails, the cart and Grow ID stay.</p>
          </div>

          <div>
            ${summaryCard()}
            <p class="wf-note">Total includes 5% VAT (AED ${vat.vat}). ${pin(4)}</p>
          </div>
        </div>

        <p class="wf-prototype-note">Prototype control, not part of the proposed UI: <button class="wf-link" type="button" data-action="decline">preview a declined payment</button> ${pin(3)}</p>
      </main>
    </div>`;
}

function processingScreen() {
  const bundle = currentBundle();

  return `
    <div class="wf-page">
      ${storeHeader("Gems")}
      <main class="wf-main">
        <div class="wf-center">
          <div class="wf-spinner" aria-hidden="true"></div>
          <h3>Delivering your purchase ${pin(1)}</h3>
          <p>Payment received. Do not refresh. This usually takes under 30 seconds.</p>

          <ol class="wf-timeline">
            <li class="done">Payment confirmed</li>
            <li class="now">Delivering ${formatNumber(bundle.gems)} Gems and ${bundle.items.length} item types to ${esc(accountName())}</li>
            <li>Receipt sent to your email</li>
          </ol>

          <p class="wf-note">${pin(2)} You will not be charged twice. If this screen takes longer than a minute, check your order status before trying again.</p>
          <button class="wf-link" type="button" data-go="orders">Check order status</button>
        </div>
      </main>
    </div>`;
}

function successScreen() {
  const bundle = currentBundle();
  const today = "06 Dec 2026, 14:02";

  return `
    <div class="wf-page">
      ${storeHeader("Gems")}
      <main class="wf-main">
        <div class="wf-center">
          <div class="wf-check" aria-hidden="true">✓</div>
          <span class="wf-tag wf-tag--ok">Delivered</span>
          <h3>Your bundle is in your account</h3>
          <p>${contentsLine(bundle)} ${pin(1)}</p>

          <div class="wf-order-block">
            <div><span>Order</span><span>PG-4821-0931</span></div>
            <div><span>Bundle</span><span>${esc(bundle.name)}</span></div>
            <div><span>Amount</span><span>${money(bundle.price)}</span></div>
            <div><span>Account</span><span>${esc(accountName())}</span></div>
            <div><span>Time</span><span>${today}</span></div>
            <div><span>Receipt</span><span>Sent by email</span></div>
          </div>

          <button class="wf-cta" type="button" data-go="orders">View order</button>
          <button class="wf-link" type="button" data-go="home">Back to shop</button>

          <p class="wf-note">${pin(2)} Not in your account after 10 minutes? Check order status or contact support. Do not buy the same bundle again.</p>
        </div>
      </main>
    </div>`;
}

function failureScreen() {
  return `
    <div class="wf-page">
      ${storeHeader("Gems")}
      <main class="wf-main">
        <div class="wf-center">
          <span class="wf-tag wf-tag--warn">Payment declined</span>
          <h3>You have not been charged. ${pin(1)}</h3>
          <p>Your bank declined the payment. Your cart and Grow ID are saved, so you can try again without re-entering them.</p>

          <ul class="wf-reasons">
            <li>The bank blocked an online payment.</li>
            <li>The card has insufficient funds or a limit.</li>
            <li>The payment timed out before approval.</li>
          </ul>

          <button class="wf-cta" type="button" data-go="payment">Try another payment method ${pin(2)}</button>
          <button class="wf-link" type="button" data-go="orders">Check order status</button>
          <p class="wf-note">${pin(3)} If your bank shows a pending amount, it is an authorisation hold, not a charge. It is released by the bank.</p>

          ${state.supportOpen ? `
            <div class="wf-support">
              <strong>Support</strong>
              Tell us the order ID and what your bank shows. Support can see the payment state.
            </div>` : ""}
        </div>
      </main>
    </div>`;
}

function ordersScreen() {
  const selected = orderSeed[state.selectedOrder];
  const isFailed = selected.status === "Payment failed";
  const account = state.account || selected.account;

  return `
    <div class="wf-page">
      ${storeHeader("Gems")}
      <main class="wf-main">
        <div class="wf-orders">
          <h2>Your orders ${pin(1)}</h2>

          <div class="wf-order-list">
            ${orderSeed
              .map(
                (order, index) => `
              <button class="wf-order-item ${index === state.selectedOrder ? "is-on" : ""}" type="button" data-order="${index}">
                <strong>#${order.id}</strong>
                <span>${esc(order.bundle)} · ${money(order.total)}</span>
                <span class="wf-status ${order.status === "Payment failed" ? "wf-status--warn" : ""}">${order.status}</span>
              </button>`
              )
              .join("")}
            <button class="wf-link" type="button" data-go="home">Back to shop</button>
          </div>

          <div class="wf-order-detail">
            <h3>Order #${selected.id}</h3>
            <p>${selected.date} · ${esc(account)}</p>
            <p><span class="wf-status ${isFailed ? "wf-status--warn" : ""}">${selected.status}</span> ${pin(2)}</p>

            <div class="wf-order-block">
              <div><span>Bundle</span><span>${esc(selected.bundle)}</span></div>
              <div><span>Amount</span><span>${money(selected.total)}</span></div>
              <div><span>Account</span><span>${esc(account)}</span></div>
              <div><span>Receipt</span><span>${isFailed ? "Not issued" : "Available"}</span></div>
            </div>

            <ol class="wf-timeline">
              ${selected.timeline.map((item, index) => `<li class="${index === selected.timeline.length - 1 ? "done" : ""}">${item}</li>`).join("")}
            </ol>

            <button class="wf-cta wf-cta--sm" type="button" data-action="support">Report a problem ${pin(3)}</button>

            ${state.supportOpen ? `
              <div class="wf-support">
                <strong>Support</strong>
                Include order #${selected.id}. Support can see the payment state and the delivery attempt.
              </div>` : ""}
          </div>
        </div>
      </main>
    </div>`;
}

/* ---------- screen metadata ---------- */

const screens = [
  {
    id: "home",
    label: "Shop home",
    stage: "Discover",
    title: "Shop home",
    question: "Can I tell what this shop sells, what it costs, and whether it is safe, in ten seconds?",
    html: homeScreen,
    notes: [
      { type: "Decision", title: "Unit price does the comparison", body: "Every card states the real contents: Gems, World Locks, Growtokens and Megaphones, plus price per million gems. The featured bundle is AED 15.60; Gem Abundance is AED 11.14." },
      { type: "Decision", title: "One action per card", body: "View bundle is the only card action. Add-to-cart moves into the detail view, so BUY and cart stop competing." },
      { type: "Risk", title: "Trust before price", body: "Currency, VAT and purchase help sit above the offers. The install prompt is gone from the commerce area." },
      { type: "Metric", title: "Bundle view rate", body: "Track shop-to-bundle clicks by card and position. The featured offer is the most popular, not the best value. The unit prices make that visible." },
    ],
    next: "Next: open It's Rainin' Gems to test whether the contents are clear before payment.",
  },
  {
    id: "bundle",
    label: "Bundle detail",
    stage: "Compare",
    title: "Bundle detail",
    question: "Do I know exactly what I get, for which account, and what will be charged?",
    html: bundleScreen,
    notes: [
      { type: "Decision", title: "Contents in plain numbers", body: "Gems, World Locks, Growtokens and Megaphones sit in one table. The icon shorthand becomes text." },
      { type: "Decision", title: "Delivery before payment", body: "The screen says a Grow ID is required and asks for it next. World Lock conversion and inventory caveats appear here when the offer has them." },
      { type: "Risk", title: "Do not hide the total", body: "Price, VAT and price per million gems stay together. The featured bundle is AED 15.60 per million; Gem Abundance is AED 11.14." },
      { type: "Metric", title: "Detail to checkout", body: "The bundle page is where the value argument is won or lost. Measure the drop from this screen to account." },
    ],
    next: "Next: the account step should explain itself before the customer reaches payment.",
  },
  {
    id: "account",
    label: "Account link",
    stage: "Commit",
    title: "Account link",
    question: "Why does this shop need my ID, and what happens after I enter it?",
    html: accountScreen,
    notes: [
      { type: "Decision", title: "Ask after intent", body: "The account ask arrives after the bundle and before payment, once the customer has decided to buy." },
      { type: "Decision", title: "Explain the field", body: "A Grow ID is not a password. An example and a clear label reduce wrong-account purchases." },
      { type: "Risk", title: "Wrong account", body: "The entered ID is shown again on review and success. The live screens I saw did not show it again." },
      { type: "Metric", title: "Account-link completion", body: "Measure drop-off here and support contacts for wrong IDs. This is the step most likely to scare a first-time buyer." },
    ],
    next: "Next: review the order without a card field in sight.",
  },
  {
    id: "review",
    label: "Review",
    stage: "Commit",
    title: "Review",
    question: "Is there one total, and can I still change my mind?",
    html: reviewScreen,
    notes: [
      { type: "Decision", title: "Total before payment", body: "Total and included VAT are visible before any card field. The customer sees the full charge before the pay button." },
      { type: "Decision", title: "One primary action", body: "Continue to payment. Keep shopping and remove are text links, not competing buttons." },
      { type: "Risk", title: "No card fields yet", body: "Review is not checkout. Keeping the fields off this screen makes the total the only thing to judge." },
      { type: "Metric", title: "Checkout-start rate", body: "The drop from review to payment is the clearest signal that the total is trusted." },
    ],
    next: "Next: payment gets its own screen, and the summary stays visible.",
  },
  {
    id: "payment",
    label: "Payment",
    stage: "Pay",
    title: "Payment",
    question: "Is this safe, and what happens if it fails?",
    html: paymentScreen,
    notes: [
      { type: "Decision", title: "Payment has its own screen", body: "Card, Apple Pay and a local wallet sit on one screen. Card fields appear only for the card method, and the order summary stays visible without competing." },
      { type: "Decision", title: "Charge state is explicit", body: "The button names the amount. Copy says when the charge happens and what happens to the cart if it fails." },
      { type: "Risk", title: "Failure is designed", body: "The prototype includes a decline path. The reference flow has no visible failure state until something breaks." },
      { type: "Metric", title: "Payment success", body: "Measure success by method and watch duplicate-charge contacts. A clearer screen should not hide a broken payment." },
    ],
    next: "Next: press Pay to see the processing state, or use the decline preview.",
  },
  {
    id: "processing",
    label: "Processing",
    stage: "Pay",
    title: "Processing",
    question: "Is the payment going through, and can I safely wait?",
    html: processingScreen,
    notes: [
      { type: "Decision", title: "Do not refresh", body: "The screen names the steps and the expected time. The customer has something to wait on." },
      { type: "Risk", title: "Duplicate submission", body: "A single processing state prevents a second charge caused by an impatient refresh or a second click." },
      { type: "Metric", title: "Time to delivery", body: "Median and p95. The copy promises under 30 seconds, so measure it and change the copy if it is false." },
    ],
    next: "This state advances automatically in the prototype.",
  },
  {
    id: "success",
    label: "Delivered",
    stage: "Receive",
    title: "Delivered",
    question: "Did it arrive, and what do I do if it did not?",
    html: successScreen,
    notes: [
      { type: "Decision", title: "Proof first", body: "Order ID, contents, amount, account, time and receipt. The customer can quote something specific to support." },
      { type: "Decision", title: "Recovery starts here", body: "The 10-minute promise links directly to order status and support, before the customer starts a second purchase." },
      { type: "Risk", title: "Silent failure", body: "If delivery is delayed, the success screen must not claim completion. The status has to be real." },
      { type: "Metric", title: "Support contacts", body: "Contacts per 1,000 orders. The success screen should deflect 'where is my order', not create it." },
    ],
    next: "Next: view the order record, then test the failure path.",
  },
  {
    id: "failure",
    label: "Declined",
    stage: "Recover",
    title: "Declined",
    question: "Was I charged, and what are my options?",
    html: failureScreen,
    notes: [
      { type: "Decision", title: "State the charge", body: "'You have not been charged' is the first line, not a footnote. It answers the only question that matters in the moment." },
      { type: "Decision", title: "Keep the cart and account", body: "Retry does not require re-entering the bundle or the Grow ID. The failure does not cost progress." },
      { type: "Risk", title: "Generic errors", body: "Reasons are specific enough to act on without exposing bank details. The support path is one click away." },
      { type: "Metric", title: "Retry success", body: "The share of declined payments that succeed on a second method. Also watch authorisation holds misread as charges." },
    ],
    next: "Next: check the order status to see what the customer can prove.",
  },
  {
    id: "orders",
    label: "Order status",
    stage: "Recover",
    title: "Order status",
    question: "Where is my purchase, and can I prove it?",
    html: ordersScreen,
    notes: [
      { type: "Decision", title: "Orders are a screen", body: "The post-purchase record lives in the store, not in a support email the customer has to find later." },
      { type: "Decision", title: "Status and timeline", body: "Paid, delivered, failed. A receipt and a problem report live with the order, in the same place." },
      { type: "Risk", title: "Support dead ends", body: "Report a problem opens a path with the order ID attached, not a generic mailto with no context." },
      { type: "Metric", title: "Self-serve resolution", body: "Support contacts avoided by order status and receipt downloads. The post-purchase flow should reduce the inbox." },
    ],
    next: "End of flow. Reset to start again.",
  },
];

/* ---------- rendering ---------- */

const frame = document.getElementById("wf");
const device = document.getElementById("device");
const grid = document.getElementById("prototype-grid");
const notesTitle = document.getElementById("notes-title");
const notesQuestion = document.getElementById("notes-question");
const notesList = document.getElementById("notes-list");
const notesNext = document.getElementById("notes-next");
const stepList = document.getElementById("step-list");

function screenById(id) {
  return screens.find((screen) => screen.id === id) || screens[0];
}

function renderRail() {
  const groups = new Map(stages.map((stage) => [stage, []]));
  screens.forEach((screen) => groups.get(screen.stage).push(screen));

  stepList.innerHTML = "";
  stages.forEach((stage) => {
    const items = groups.get(stage);
    if (!items.length) return;

    const group = document.createElement("li");
    group.className = "step-group";
    group.textContent = `${stageNumbers[stage]} ${stage}`;
    stepList.append(group);

    items.forEach((screen) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = `step-btn${screen.id === state.screen ? " is-on" : ""}`;
      button.dataset.screen = screen.id;
      button.textContent = screen.label;
      if (screen.id === state.screen) button.setAttribute("aria-current", "step");
      item.append(button);
      stepList.append(item);
    });
  });
}

function renderNotes(screen) {
  notesTitle.textContent = screen.title;
  notesQuestion.textContent = screen.question;
  notesNext.textContent = screen.next;
  notesList.innerHTML = "";

  screen.notes.forEach((note) => {
    const item = document.createElement("li");
    item.innerHTML = `
      <span class="note-type">${esc(note.type)}</span>
      <strong>${esc(note.title)}</strong>
      <span class="note-body">${esc(note.body)}</span>`;
    notesList.append(item);
  });
}

function render() {
  const screen = screenById(state.screen);

  device.classList.toggle("is-mobile", state.device === "mobile");
  device.classList.toggle("is-desktop", state.device !== "mobile");
  grid.classList.toggle("notes-off", !state.notes);

  frame.innerHTML = screen.html();
  frame.scrollTop = 0;
  renderRail();
  renderNotes(screen);

  document.querySelectorAll("[data-device]").forEach((button) => {
    const on = button.dataset.device === state.device;
    button.classList.toggle("is-on", on);
    button.setAttribute("aria-pressed", String(on));
  });

  const notesButton = document.getElementById("notes-toggle");
  notesButton.textContent = state.notes ? "Hide notes" : "Show notes";
  notesButton.setAttribute("aria-pressed", String(state.notes));

  requestAnimationFrame(keepActiveStepVisible);
}

function keepActiveStepVisible() {
  const rail = document.querySelector(".step-rail");
  const active = stepList.querySelector(".step-btn.is-on");
  if (!rail || !active) return;

  const railBox = rail.getBoundingClientRect();
  const activeBox = active.getBoundingClientRect();
  if (activeBox.top < railBox.top + 8) {
    rail.scrollTop -= railBox.top + 8 - activeBox.top;
  } else if (activeBox.bottom > railBox.bottom - 8) {
    rail.scrollTop += activeBox.bottom - (railBox.bottom - 8);
  }
}

function navigate(id) {
  if (state.timer) {
    clearTimeout(state.timer);
    state.timer = null;
  }
  state.screen = id;
  state.error = "";
  state.supportOpen = false;
  state.cartNote = "";
  render();
}

/* ---------- actions ---------- */

function pay() {
  navigate("processing");
  state.timer = setTimeout(() => {
    state.timer = null;
    state.cart = 0;
    navigate("success");
  }, 1700);
}

function linkAccount() {
  const input = document.getElementById("grow-id");
  const value = input ? input.value.trim() : "";

  if (!value) {
    state.error = "Enter the Grow ID that should receive the gems.";
    render();
    document.getElementById("grow-id")?.focus();
    return;
  }

  state.account = value;
  state.cart = 1;
  state.error = "";
  navigate("review");
}

frame.addEventListener("click", (event) => {
  const bundleButton = event.target.closest("[data-bundle]");
  if (bundleButton) {
    state.bundle = bundleButton.dataset.bundle;
    navigate("bundle");
    return;
  }

  const go = event.target.closest("[data-go]");
  if (go) {
    navigate(go.dataset.go);
    return;
  }

  const order = event.target.closest("[data-order]");
  if (order) {
    state.selectedOrder = Number(order.dataset.order);
    state.supportOpen = false;
    render();
    return;
  }

  const action = event.target.closest("[data-action]");
  if (!action) return;

  switch (action.dataset.action) {
    case "add":
      state.cart = 1;
      navigate("review");
      break;
    case "remove":
      state.cart = 0;
      render();
      break;
    case "link":
      linkAccount();
      break;
    case "pay":
      pay();
      break;
    case "decline":
      navigate("failure");
      break;
    case "method":
      state.method = action.dataset.method;
      render();
      break;
    case "cart":
      if (state.cart) {
        navigate("review");
      } else {
        state.cartNote = "Your cart is empty. Open a bundle to add it.";
        render();
      }
      break;
    case "support":
      state.supportOpen = !state.supportOpen;
      render();
      break;
  }
});

frame.addEventListener("input", (event) => {
  if (event.target.id === "grow-id") {
    state.account = event.target.value;
    if (state.error && event.target.value.trim()) {
      state.error = "";
      event.target.closest(".wf-form")?.querySelector(".wf-error")?.remove();
    }
  }
});

stepList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-screen]");
  if (!button) return;
  navigate(button.dataset.screen);
});

document.querySelectorAll("[data-device]").forEach((button) => {
  button.addEventListener("click", () => {
    state.device = button.dataset.device;
    render();
  });
});

document.getElementById("notes-toggle").addEventListener("click", () => {
  state.notes = !state.notes;
  render();
});

document.getElementById("reset-flow").addEventListener("click", () => {
  if (state.timer) clearTimeout(state.timer);
  state.screen = "home";
  state.account = "";
  state.cart = 0;
  state.cartNote = "";
  state.bundle = "rain";
  state.method = "card";
  state.selectedOrder = 0;
  state.supportOpen = false;
  state.error = "";
  state.timer = null;
  render();
});

document.querySelectorAll("[data-map-screen]").forEach((button) => {
  button.addEventListener("click", () => {
    navigate(button.dataset.mapScreen);
    document.getElementById("prototype").scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

render();
