const BASE_URL = 'http://3.236.203.172:3000';

// DOM references
const productList       = document.querySelector('#products');
const addProductForm    = document.querySelector('#add-product-form');
const updateProductForm = document.querySelector('#update-product-form');
const updateCard        = document.querySelector('#update-card');
const cancelUpdateBtn   = document.querySelector('#cancel-update');
const loadingEl         = document.querySelector('#loading');

// ── Helpers ────────────────────────────────────────────────────────────────

function showToast(msg, type = 'success') {
  const toast = document.querySelector('#toast');
  toast.textContent = msg;
  toast.className = `toast toast-${type} show`;
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function setLoading(visible) {
  loadingEl.style.display = visible ? 'block' : 'none';
}

// ── Fetch all products ─────────────────────────────────────────────────────

async function fetchProducts() {
  setLoading(true);
  try {
    const response = await fetch(`${BASE_URL}/products`);
    const products = await response.json();
    renderProducts(products);
  } catch (err) {
    showToast('Erro ao carregar produtos.', 'error');
  } finally {
    setLoading(false);
  }
}

// ── Render product list ────────────────────────────────────────────────────

function renderProducts(products) {
  productList.innerHTML = '';

  if (!products || products.length === 0) {
    productList.innerHTML = '<li class="empty">Nenhum produto cadastrado ainda.</li>';
    return;
  }

  products.forEach(product => {
    const li = document.createElement('li');
    li.className = 'product-item';

    const info = document.createElement('div');
    info.className = 'product-info';
    info.innerHTML = `
      <strong>${product.name}</strong>
      ${product.description ? `<span class="product-desc">${product.description}</span>` : ''}
      <span class="product-price">R$ ${parseFloat(product.price).toFixed(2)}</span>
    `;

    const actions = document.createElement('div');
    actions.className = 'product-actions';

    const updateButton = document.createElement('button');
    updateButton.className = 'btn btn-warning btn-sm';
    updateButton.textContent = '✏️ Editar';
    updateButton.addEventListener('click', () => openUpdateForm(product));

    const deleteButton = document.createElement('button');
    deleteButton.className = 'btn btn-danger btn-sm';
    deleteButton.textContent = '🗑️ Deletar';
    deleteButton.addEventListener('click', async () => {
      if (confirm(`Deletar "${product.name}"?`)) {
        await deleteProduct(product.id);
        await fetchProducts();
      }
    });

    actions.appendChild(updateButton);
    actions.appendChild(deleteButton);

    li.appendChild(info);
    li.appendChild(actions);
    productList.appendChild(li);
  });
}

// ── Open update form ───────────────────────────────────────────────────────

function openUpdateForm(product) {
  document.querySelector('#update-id').value          = product.id;
  document.querySelector('#update-name').value        = product.name;
  document.querySelector('#update-description').value = product.description || '';
  document.querySelector('#update-price').value       = product.price;

  updateCard.style.display = 'block';
  updateCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeUpdateForm() {
  updateCard.style.display = 'none';
  updateProductForm.reset();
}

// ── Add product ────────────────────────────────────────────────────────────

addProductForm.addEventListener('submit', async event => {
  event.preventDefault();
  const name        = addProductForm.elements['name'].value.trim();
  const description = addProductForm.elements['description'].value.trim();
  const price       = addProductForm.elements['price'].value;

  try {
    await addProduct(name, description, price);
    showToast('Produto adicionado com sucesso!');
    addProductForm.reset();
    await fetchProducts();
  } catch (err) {
    showToast('Erro ao adicionar produto.', 'error');
  }
});

async function addProduct(name, description, price) {
  const response = await fetch(`${BASE_URL}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description, price })
  });
  return response.json();
}

// ── Update product ─────────────────────────────────────────────────────────

updateProductForm.addEventListener('submit', async event => {
  event.preventDefault();
  const id          = document.querySelector('#update-id').value;
  const name        = document.querySelector('#update-name').value.trim();
  const description = document.querySelector('#update-description').value.trim();
  const price       = document.querySelector('#update-price').value;

  try {
    await updateProduct(id, name, description, price);
    showToast('Produto atualizado com sucesso!');
    closeUpdateForm();
    await fetchProducts();
  } catch (err) {
    showToast('Erro ao atualizar produto.', 'error');
  }
});

async function updateProduct(id, name, description, price) {
  const response = await fetch(`${BASE_URL}/products/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description, price })
  });
  return response.json();
}

// ── Delete product ─────────────────────────────────────────────────────────

async function deleteProduct(id) {
  const response = await fetch(`${BASE_URL}/products/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' }
  });
  showToast('Produto deletado.');
  return response.json();
}

// ── Cancel update ──────────────────────────────────────────────────────────

cancelUpdateBtn.addEventListener('click', closeUpdateForm);

// ── Init ───────────────────────────────────────────────────────────────────

window.addEventListener('load', fetchProducts);
