import { product } from "./product.js";
const $ = (s) => document.querySelector(s);
const icons = {
  user: '<path d="M3 21h18M5 21V4h10v17m0-12h5v12M9 8h2m-2 4h2m-2 4h2"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  demo: '<path d="M3 7h3m4 0h11M3 17h11m4 0h3"/><circle cx="8" cy="7" r="2.4"/><circle cx="16" cy="17" r="2.4"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};
const icon = (k) =>
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  icons[k] +
  "</svg>";
const money = (value) => (value / 100).toLocaleString("ru-RU") + " ₽";
const order = await fetch("./order.json").then((r) => r.json());
const { payer, invoice, items } = order;
$("#number").textContent = order.number;
$("#buyer").innerHTML = icon("user") + payer.name + icon("down");
$("#buyer").onclick = () => $("dialog").showModal();
$("#close").onclick = () => $("dialog").close();
$("dialog").onclick = (e) => {
  if (e.target === $("dialog") && !e.target.matches(":hover")) e.target.close();
};
$("dl").innerHTML = [
  ["Организация", payer.name],
  ["ИНН", payer.inn],
  ["КПП", payer.kpp],
  ["Адрес", payer.address],
  ["Электронная почта", payer.email],
]
  .map(([k, v]) => "<dt>" + k + "</dt><dd>" + v + "</dd>")
  .join("");
$("#demo").insertAdjacentHTML("afterbegin", icon("demo"));
$("#demo").insertAdjacentHTML("beforeend", icon("down"));
const steps = ["Принята", "Подбор товаров", "Согласование", "Завершена"];
const select = $("select");
let filter = 0;
function render() {
  const stage = select.selectedIndex;
  const matched = items.filter((i) => stage && i.status === "matched");

  const amount = matched.reduce((s, i) => s + i.lineTotalKopecks, 0);
  const titles = [
    "Заявка принята",
    "Подбираем товары",
    "Проверьте предложение",
    "Предложение согласовано",
  ];
  const copy = [
    "Получили список из 10 позиций. Дальше проверим наличие и цены. От вас пока ничего не требуется.",
    "Подобрали " +
      matched.length +
      " из " +
      items.length +
      " позиций. Пока ничего делать не нужно. После подбора проверьте предложение.",
    "Тройник DN160/110 пока недоступен. Проверьте цены и сроки по остальным позициям.",
    "Вы согласовали 9 позиций. Подбор завершён. Сроки отгрузки отсчитываются от оплаты.",
  ];
  $("#progress").innerHTML =
    `<div class="intro"><img src="parcel.svg" alt=""><div><h2>${titles[stage]}</h2><p>${copy[stage]}</p>${stage === 2 ? '<button id="agree">Согласовать 9 позиций</button>' : ""}</div></div>
 <ol>${steps.map((s, i) => `<li class="${i < stage || stage === 3 ? "done" : i === stage ? "now" : ""}" ${i === stage ? 'aria-current="step"' : ""}><b>${i < stage || stage === 3 ? icon("check") : i + 1}</b>${s}</li>`).join("")}</ol>`;
  if ($("#agree"))
    $("#agree").onclick = () => {
      select.selectedIndex = 3;
      filter = 0;
      render();
      select.focus();
    };
  $("#bill").innerHTML = stage
    ? `<div class="line"><span>${stage === 1 ? "Предварительный итог" : "Сумма счёта"}</span><span class="badge">${order.paymentStatus === "unpaid" ? "Не оплачен" : "Оплачен"}</span></div>
 <strong>${money(amount)}</strong><p>${stage === 1 ? "Тройник пока не учтён. Итог может измениться." : "В счёт включены 9 доступных позиций."}</p>
 <a href="./${invoice.filename}" download="${invoice.filename}">${icon("download")}Скачать счёт <span>PDF</span></a>`
    : "<h2>Счёт пока не готов</h2><p>Здесь появятся сумма и PDF, когда поставщик предложит товары. Оплата пока не требуется.</p>";
  const groups = [items, matched, items.filter((i) => !matched.includes(i))];
  const labels = ["Все", "Подобраны", stage >= 2 ? "Недоступны" : "В подборе"];
  $("#filters").innerHTML = labels
    .map(
      (l, i) =>
        `<button aria-pressed="${i === filter}" ${groups[i].length ? "" : "disabled"}>${l} <span>${groups[i].length}</span></button>`,
    )
    .join("");
  $("#filters")
    .querySelectorAll("button")
    .forEach(
      (b, i) =>
        (b.onclick = () => {
          filter = i;
          render();
          $("#filters").children[i].focus();
        }),
    );
  $("tbody").innerHTML = groups[filter]
    .map((i) => {
      const ok = matched.includes(i);
      return `<tr><td>${product(i.id)}<div><small>Ваша заявка</small>${i.clientName}</div></td>
 <td>${ok ? "<small>Предложение поставщика</small>" + i.supplierName + "<sub>" + i.supplierSku + "</sub>" : '<span class="pending">' + icon("clock") + (stage >= 2 ? "Нет в наличии" : "Ожидает подбора") + "</span>"}</td>
 <td data-label="Количество">${i.quantity} ${i.unit}</td><td data-label="Цена за ед.">${ok ? money(i.unitPriceKopecks) : "—"}</td>
 <td data-label="Сумма">${ok ? money(i.lineTotalKopecks) : "—"}</td><td data-label="Отгрузка">${ok ? i.shippingEta.replace("-", "–").replace(" после оплаты", "<sub>после оплаты</sub>") : "—"}</td></tr>`;
    })
    .join("");
  $("#total").innerHTML = stage
    ? `<span>Итого по заявке · ${matched.length} из ${items.length} позиций</span><b>${money(amount)}</b>`
    : "Стоимость уточняется";
}
select.onchange = () => {
  filter = 0;
  render();
};
render();
