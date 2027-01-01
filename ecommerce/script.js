// ===== CHRONO LUXE: cart and demo checkout =====
const $ = (selector) => document.querySelector(selector);
const money = (n) => '₹' + n.toLocaleString('en-IN');

// Read products from the cards, so names and prices live only in index.html
const products = {};
document.querySelectorAll('.card').forEach((card) => {
  products[card.id] = {
    name: card.querySelector('h3').textContent,
    price: Number(card.querySelector('.buy strong').textContent.replace(/\D/g, ''))
  };
  card.querySelector('.add').addEventListener('click', () => {
    change(card.id, 1);
    $('#message').textContent = '';
    $('#cart').showModal();
  });
});

// Restore cart contents when possible
let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem('cart')) || {};
  for (const id in products) if (saved[id] > 0) cart[id] = saved[id];
} catch (error) { /* storage blocked or empty: start with an empty cart */ }

function change(id, amount) {
  cart[id] = (cart[id] || 0) + amount;
  if (cart[id] <= 0) delete cart[id];
  render();
}

function render() {
  const list = $('#items');
  list.innerHTML = '';
  let total = 0, count = 0;
  for (const id in cart) {
    const { name, price } = products[id];
    total += price * cart[id];
    count += cart[id];
    const row = document.createElement('li');
    row.innerHTML = `<span>${name}<br>${money(price)}</span>
      <span><button type="button" aria-label="Remove one">−</button> ${cart[id]}
      <button type="button" aria-label="Add one">+</button></span>`;
    const [minus, plus] = row.querySelectorAll('button');
    minus.addEventListener('click', () => change(id, -1));
    plus.addEventListener('click', () => change(id, 1));
    list.append(row);
  }
  if (!count) list.innerHTML = '<li>Your cart is empty. Add a watch from the collection.</li>';
  $('#total').textContent = money(total);
  $('#count').textContent = count;
  $('#checkout').hidden = !count;
  try { localStorage.setItem('cart', JSON.stringify(cart)); } catch (error) {}
}

$('#open-cart').addEventListener('click', () => { $('#message').textContent = ''; $('#cart').showModal(); });
$('#close-cart').addEventListener('click', () => $('#cart').close());
$('#checkout').addEventListener('submit', (event) => {
  event.preventDefault();
  const method = $('input[name="pay"]:checked').value;
  const total = $('#total').textContent;
  cart = {};
  event.target.reset();
  render();
  $('#message').textContent = `Demo order placed: ${total} by ${method}. No money was charged.`;
});

render();