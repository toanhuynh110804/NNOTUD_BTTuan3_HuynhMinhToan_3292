const API_URL = 'https://api.escuelajs.co/api/v1/products';

let products = [];
let filtered = [];
let currentPage = 1;
let pageSize = 10;
let sortState = { field: null, dir: 1 }; // dir: 1 asc, -1 desc

const els = {
  tbody: document.querySelector('#productsTable tbody'),
  search: document.querySelector('#search'),
  pageSize: document.querySelector('#pageSize'),
  prev: document.querySelector('#prev'),
  next: document.querySelector('#next'),
  pageInfo: document.querySelector('#pageInfo'),
  sortPrice: document.querySelector('#sortPrice'),
  sortName: document.querySelector('#sortName')
};

async function getAll(){
  try{
    const res = await fetch(API_URL);
    if(!res.ok) throw new Error('Network response not ok');
    products = await res.json();
    currentPage = 1;
    pageSize = parseInt(els.pageSize.value,10) || 10;
    applyFiltersAndRender();
  }catch(err){
    console.error('getAll error', err);
    els.tbody.innerHTML = `<tr><td colspan="5">Lỗi tải dữ liệu: ${err.message}</td></tr>`;
  }
}

function applyFiltersAndRender(){
  const q = (els.search.value || '').trim().toLowerCase();
  filtered = products.filter(p => (p.title||'').toLowerCase().includes(q));

  if(sortState.field){
    const f = sortState.field;
    const dir = sortState.dir;
    filtered.sort((a,b)=>{
      const va = a[f] ?? '';
      const vb = b[f] ?? '';
      if(typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
      return String(va).localeCompare(String(vb)) * dir;
    });
  }

  renderPage();
}

function renderPage(){
  pageSize = parseInt(els.pageSize.value,10) || 10;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if(currentPage > totalPages) currentPage = totalPages;
  const start = (currentPage - 1) * pageSize;
  const pageItems = filtered.slice(start, start + pageSize);

  els.tbody.innerHTML = pageItems.map(item=>{
      const placeholder = 'https://placehold.co/600x400?text=No+Image';
      const img = (item.images && item.images.length>0 && item.images[0]) ? item.images[0] : placeholder;
    const cat = item.category && item.category.name ? item.category.name : '';
    const safeTitle = escapeHtml(item.title || '');
    return `
      <tr>
        <td>${item.id}</td>
        <td><img class="product-image" src="${img}" alt="${safeTitle}" data-placeholder="${placeholder}" onerror="if(!this.dataset._fallback){this.dataset._fallback=1;this.src=this.dataset.placeholder||'${placeholder}';}"/></td>
        <td>${safeTitle}</td>
        <td>${item.price ?? ''}</td>
        <td>${escapeHtml(cat)}</td>
      </tr>`;
  }).join('') || '<tr><td colspan="5">Không có dữ liệu</td></tr>';

  els.pageInfo.textContent = `${currentPage} / ${totalPages}`;
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[c]);
}

// Controls
els.search.addEventListener('input', ()=>{ currentPage = 1; applyFiltersAndRender(); });
els.pageSize.addEventListener('change', ()=>{ currentPage = 1; applyFiltersAndRender(); });
els.prev.addEventListener('click', ()=>{ if(currentPage>1){currentPage--; renderPage();}});
els.next.addEventListener('click', ()=>{ const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize)); if(currentPage<totalPages){currentPage++; renderPage();}});

els.sortPrice.addEventListener('click', ()=>{
  if(sortState.field === 'price') sortState.dir *= -1; else { sortState.field = 'price'; sortState.dir = 1; }
  applyFiltersAndRender();
});
els.sortName.addEventListener('click', ()=>{
  if(sortState.field === 'title') sortState.dir *= -1; else { sortState.field = 'title'; sortState.dir = 1; }
  applyFiltersAndRender();
});

// expose getAll for external call if needed
window.getAll = getAll;

// auto-load on script run
getAll();
