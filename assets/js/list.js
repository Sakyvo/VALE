let listsData = [];
let allPacks = [];
let sortByDate = false;
let saveQueue = Promise.resolve();

// Issue 019: build-versioned cache key for lists.json (generate-index.js rewrites it).
const VALE_LISTS_VERSION = 'd7df56c3';

const LIST_PAGE_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>list - VALE</title>
  <link rel="icon" type="image/png" href="/favicon.png">
  <link rel="stylesheet" href="/assets/css/style.css?v=59">
</head>
<body>
  <header>
    <a href="/" class="logo"><img class="logo-mark" src="/favicon.png" alt="VALE" width="40" height="40"></a>
    <nav></nav>
  </header>
  <section class="explore-section">
    <div class="section-header">
      <div class="section-tabs">
        <a href="/" class="tab-btn">explore</a>
        <a href="/l/" class="tab-btn active">lists</a>
      </div>
    </div>
    <div class="list-grid" id="list-grid"></div>
  </section>
  <footer><p><span class="brand">VALE</span> project</p></footer>
  <script src="/assets/js/auth.js?v=10"></script>
  <script src="/assets/js/list.js?v=16"></script>
</body>
</html>`;

async function loadLists() {
  const token = AUTH.getToken();
  // 登录时从 GitHub API 获取最新数据（绕过 CDN 缓存）
  if (token) {
    try {
      const res = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/contents/l/lists.json`, {
        headers: { Authorization: `token ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        listsData = JSON.parse(decodeURIComponent(escape(atob(data.content))));
        localStorage.setItem('vale_lists', JSON.stringify(listsData));
        return listsData;
      }
    } catch (e) {}
  }
  // 未登录时从 CDN 获取
  try {
    const res = await fetch('/l/lists.json?v=' + VALE_LISTS_VERSION);
    listsData = await res.json();
    localStorage.setItem('vale_lists', JSON.stringify(listsData));
  } catch (e) {
    const cached = localStorage.getItem('vale_lists');
    listsData = cached ? JSON.parse(cached) : [];
  }
  return listsData;
}

function getCurrentListId() {
  const pathParts = window.location.pathname.split('/').filter(Boolean);
  if (pathParts[0] === 'l' && pathParts[1]) return pathParts[1];
  return null;
}

async function resyncListsUI() {
  await loadLists();
  const currentListId = getCurrentListId();
  if (currentListId) loadListDetail(currentListId);
  else window.renderLists?.('');
}

async function fetchListsSha(token) {
  try {
    const res = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/contents/l/lists.json`, {
      headers: { Authorization: `token ${token}` }
    });
    if (res.ok) return (await res.json()).sha;
  } catch (e) {}
  return undefined;
}

// 批量提交多个文件（单次 commit，避免多次 workflow）
async function batchCommit(files, message) {
  const token = AUTH.getToken();
  if (!token) return false;

  try {
    // 获取最新的 main 分支 ref
    const refRes = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/git/ref/heads/main`, {
      headers: { Authorization: `token ${token}` }
    });
    if (!refRes.ok) return false;
    const refData = await refRes.json();
    const latestCommitSha = refData.object.sha;

    // 获取最新 commit 的 tree
    const commitRes = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/git/commits/${latestCommitSha}`, {
      headers: { Authorization: `token ${token}` }
    });
    if (!commitRes.ok) return false;
    const commitData = await commitRes.json();
    const baseTreeSha = commitData.tree.sha;

    // 创建 blobs 并构建 tree
    const treeItems = await Promise.all(files.map(async f => {
      const blobRes = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/git/blobs`, {
        method: 'POST',
        headers: { Authorization: `token ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: f.content, encoding: 'utf-8' })
      });
      if (!blobRes.ok) return null;
      const blob = await blobRes.json();
      return { path: f.path, mode: '100644', type: 'blob', sha: blob.sha };
    }));

    if (treeItems.some(t => !t)) return false;

    // 创建新 tree
    const treeRes = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/git/trees`, {
      method: 'POST',
      headers: { Authorization: `token ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ base_tree: baseTreeSha, tree: treeItems })
    });
    if (!treeRes.ok) return false;
    const newTree = await treeRes.json();

    // 创建新 commit
    const newCommitRes = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/git/commits`, {
      method: 'POST',
      headers: { Authorization: `token ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, tree: newTree.sha, parents: [latestCommitSha] })
    });
    if (!newCommitRes.ok) return false;
    const newCommit = await newCommitRes.json();

    // 更新 ref
    const updateRefRes = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/git/refs/heads/main`, {
      method: 'PATCH',
      headers: { Authorization: `token ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sha: newCommit.sha })
    });
    return updateRefRes.ok;
  } catch (e) {
    console.error('Batch commit failed:', e);
    return false;
  }
}

async function doSaveLists() {
  const token = AUTH.getToken();
  if (!token) return false;
  const content = btoa(unescape(encodeURIComponent(JSON.stringify(listsData, null, 2))));
  let lastResponse;
  for (let attempt = 0; attempt < 2; attempt++) {
    const sha = await fetchListsSha(token);
    lastResponse = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/contents/l/lists.json`, {
      method: 'PUT',
      headers: { Authorization: `token ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'Update lists', content, sha })
    });
    if (lastResponse.ok) return true;
  }
  toast(`save failed (${lastResponse?.status || 'network'}). reloading latest data.`, { type: 'error' });
  await resyncListsUI();
  return false;
}

async function saveLists() {
  localStorage.setItem('vale_lists', JSON.stringify(listsData));
  const token = AUTH.getToken();
  if (!token) return false;
  saveQueue = saveQueue.then(() => doSaveLists()).catch(() => doSaveLists());
  return saveQueue;
}

// 创建 list 时同时保存 lists.json 和创建页面（单次 commit）
async function createListWithPage(listId) {
  const token = AUTH.getToken();
  if (!token) return false;

  const listsContent = JSON.stringify(listsData, null, 2);
  const pageContent = LIST_PAGE_HTML;

  const success = await batchCommit([
    { path: 'l/lists.json', content: listsContent },
    { path: `l/${listId}/index.html`, content: pageContent }
  ], `Create list: ${listId}`);

  if (!success) {
    // 降级为串行操作
    await saveLists();
    await createListPage(listId);
  }
  return true;
}

async function createListPage(listId) {
  const token = AUTH.getToken();
  if (!token) return false;

  const content = btoa(unescape(encodeURIComponent(LIST_PAGE_HTML)));
  const path = `l/${listId}/index.html`;

  const res = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/contents/${path}`, {
    method: 'PUT',
    headers: { Authorization: `token ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: `Create list page: ${listId}`, content })
  });
  return res.ok;
}

async function deleteListPage(listId) {
  const token = AUTH.getToken();
  if (!token) throw new Error('Not logged in');

  const path = `l/${listId}/index.html`;

  let sha;
  const getRes = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/contents/${path}`, {
    headers: { Authorization: `token ${token}` }
  });
  if (getRes.status === 404) return true;
  if (!getRes.ok) throw new Error('Failed to get file');
  sha = (await getRes.json()).sha;

  const res = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/contents/${path}`, {
    method: 'DELETE',
    headers: { Authorization: `token ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: `delete list page: ${listId}`, sha })
  });
  if (!res.ok) throw new Error('Failed to delete from repo');
  return true;
}

function sanitizeName(name) {
  return name.replace(/^#/, '').trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '');
}

document.addEventListener('DOMContentLoaded', async () => {
  const pathParts = window.location.pathname.split('/').filter(Boolean);

  // Handle redirect from 404 for non-existent list pages
  const redirectPath = sessionStorage.getItem('listPath');
  if (redirectPath) {
    sessionStorage.removeItem('listPath');
    const parts = redirectPath.split('/').filter(Boolean);
    if (parts[0] === 'l' && parts[1]) {
      await loadLists();
      try {
        const index = await fetch('/data/index.json').then(r => r.json());
        allPacks = index.items;
      } catch (e) {}
      window.history.replaceState({}, '', redirectPath);
      loadListDetail(parts[1]);
      return;
    }
  }

  if (pathParts[0] === 'l' && pathParts[1]) {
    await loadLists();
    try {
      const index = await fetch('/data/index.json').then(r => r.json());
      allPacks = index.items;
    } catch (e) {}
    loadListDetail(pathParts[1]);
    return;
  }

  await loadLists();

  const grid = document.getElementById('list-grid');
  const searchInput = document.getElementById('list-search');
  const searchBtn = document.querySelector('.search-btn');
  const sortBtn = document.getElementById('sort-btn');
  let listSearchQuery = '';

  window.renderLists = function(query = '') {
    const q = query.toLowerCase();
    const overlay = listsData.find(l => l.name === 'Overlay');
    // Issue 019: the 'test' list is a single-member scaffold kept only as the page
    // template (l/test/index.html); hide it from list navigation.
    let filtered = listsData.filter(l =>
      l.name !== 'Overlay' && l.name !== 'test' && l.name.toLowerCase().includes(q)
    );

    if (sortByDate) {
      filtered = [...filtered].reverse();
    } else {
      filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    }

    if (overlay && overlay.name.toLowerCase().includes(q)) {
      filtered = [overlay, ...filtered];
    }

    if (filtered.length === 0) {
      grid.innerHTML = query ? '<p>no lists found.</p>' : '<p>no lists yet.</p>';
      return;
    }

    grid.innerHTML = filtered.map(list => {
      const safeName = sanitizeName(list.name);
      const isOverlay = list.name === 'Overlay';
      return `
        <a class="list-item${isOverlay ? ' overlay-list' : ''}" href="/l/${safeName}/">
          <div class="info">
            <div class="name">${list.name}</div>
            <div class="meta">${list.packs.length} packs</div>
          </div>
        </a>
      `;
    }).join('');
  }

  sortBtn?.addEventListener('click', () => {
    sortByDate = !sortByDate;
    sortBtn.textContent = sortByDate ? 'date' : 'a-z';
    window.renderLists(listSearchQuery);
  });

  function submitListSearch() {
    listSearchQuery = searchInput.value;
    window.renderLists(listSearchQuery);
  }

  function resetListSearchWhenCleared() {
    if (searchInput.value.trim() !== '' || listSearchQuery === '') return;
    listSearchQuery = '';
    window.renderLists(listSearchQuery);
  }

  function updateUI() {
    const isAdmin = window.AUTH?.isLoggedIn();
    document.getElementById('manage-btn').style.display = isAdmin ? 'inline-block' : 'none';
    window.renderLists(listSearchQuery);
  }

  searchBtn?.addEventListener('click', submitListSearch);
  searchInput?.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    submitListSearch();
  });
  searchInput?.addEventListener('input', resetListSearchWhenCleared);

  document.getElementById('manage-btn').onclick = showManageModal;

  window.addEventListener('auth-change', updateUI);
  updateUI();
});

function showManageModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content modal-wide">
      <h2>manage lists</h2>
      <div class="tag-input-group">
        <input type="text" id="new-list-name" placeholder="new list name">
        <button class="btn btn-primary" id="create-list-btn">create</button>
      </div>
      <div id="manage-list" class="modal-scroll"></div>
      <div class="modal-buttons">
        <button class="btn btn-secondary" id="close-manage">close</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  function renderManageList() {
    const listEl = modal.querySelector('#manage-list');
    listEl.innerHTML = listsData.map((l, i) => `
      <div class="option-row">
        <span class="detail-info">${l.name}</span>
        <button class="btn btn-secondary btn-compact delete-list-btn" data-index="${i}">delete</button>
      </div>
    `).join('') || '<p class="empty-note">no lists</p>';

    listEl.querySelectorAll('.delete-list-btn').forEach(btn => {
      btn.onclick = async () => {
        const idx = parseInt(btn.dataset.index);
        const name = listsData[idx].name;
        const listId = sanitizeName(name);
        if (await showConfirm(`delete list "${name}"?`)) {
          try {
            await deleteListPage(listId);
            listsData.splice(idx, 1);
            await saveLists();
            renderManageList();
            window.renderLists?.('');
          } catch (e) {
            toast('delete failed: ' + e.message, { type: 'error' });
          }
        }
      };
    });
  }

  modal.querySelector('#create-list-btn').onclick = async () => {
    const input = modal.querySelector('#new-list-name');
    const name = input.value.trim();
    if (!name) return;
    if (listsData.find(l => l.name === name)) {
      toast('list already exists', { type: 'error' });
      return;
    }
    const listId = sanitizeName(name);
    listsData.push({ name, cover: '', description: '', packs: [] });
    localStorage.setItem('vale_lists', JSON.stringify(listsData));
    await createListWithPage(listId);
    input.value = '';
    renderManageList();
    window.renderLists?.('');
  };

  modal.querySelector('#close-manage').onclick = () => modal.remove();
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  renderManageList();
}

async function loadListDetail(listId) {
  const list = listsData.find(l => sanitizeName(l.name) === listId);

  if (!list) {
    document.querySelector('.explore-section').innerHTML = '<p>list not found. <a href="/l/">back to lists</a></p>';
    return;
  }

  document.title = `${list.name.toLowerCase()} - VALE`;

  const heroEl = document.querySelector('.hero');
  if (heroEl) heroEl.style.display = 'none';

  if (allPacks.length === 0) {
    try {
      const index = await fetch('/data/index.json').then(r => r.json());
      allPacks = index.items;
    } catch (e) {}
  }

  let searchQuery = '';
  let detailSortByDate = false;

  function render() {
    const isAdmin = window.AUTH?.isLoggedIn();
    let packsInList = list.packs.map(name => allPacks.find(p => p.name === name)).filter(Boolean);

    if (searchQuery) {
      packsInList = packsInList.filter(p =>
        p.displayName.toLowerCase().includes(searchQuery) ||
        p.name.toLowerCase().includes(searchQuery)
      );
    }

    if (detailSortByDate) {
      packsInList = [...packsInList].reverse();
    } else {
      packsInList = [...packsInList].sort((a, b) => a.displayName.localeCompare(b.displayName));
    }

    document.querySelector('.explore-section').innerHTML = `
      <div class="section-header">
        <div class="section-tabs">
          <a href="/" class="tab-btn">explore</a>
          <a href="/l/" class="tab-btn active">lists</a>
        </div>
        <button class="sort-btn" id="detail-sort-btn">${detailSortByDate ? 'date' : 'a-z'}</button>
      </div>
      <div class="detail-head">
        <a href="/l/" class="back-link">← back to lists</a>
        <div class="detail-title-row">
          <h1>${list.name}</h1>
          ${isAdmin ? `<button class="btn btn-secondary btn-compact" id="edit-list-btn">edit</button>` : ''}
        </div>
        ${list.description ? `<p class="list-description">${list.description}</p>` : ''}
        <p class="meta">${list.packs.length} packs</p>
      </div>
      <div class="search-box pack-search-box">
        <input type="text" id="list-pack-search" placeholder="search packs..." value="${searchQuery}">
        <button class="search-btn" id="list-pack-search-btn" aria-label="search"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></button>
      </div>
      ${isAdmin ? `
        <div class="detail-head">
          <button class="btn btn-primary" id="add-packs-btn">add packs</button>
          <button class="btn btn-secondary" id="delete-list-btn">delete list</button>
        </div>
      ` : ''}
      <div class="pack-grid">
        ${packsInList.length === 0 ? '<p>no packs found.</p>' : packsInList.map(pack => `
          <div class="pack-card-wrapper">
            <a class="pack-card" href="/p/${pack.name}/" target="_blank" rel="noopener noreferrer">
              <img class="cover" src="${valeCoverUrl(pack.cover)}" alt="${pack.displayName}">
              ${(pack.lists || []).includes('Overlay') ? '<span class="overlay-badge">overlay</span>' : ''}
              <div class="info">
                <img class="pack-icon" src="${pack.packPng}" alt="">
                <div class="name">${pack.coloredName || pack.displayName}</div>
              </div>
            </a>
            ${isAdmin ? `<button class="remove-pack-btn" data-pack="${pack.name}">×</button>` : ''}
          </div>
        `).join('')}
      </div>
    `;

    document.getElementById('detail-sort-btn')?.addEventListener('click', () => {
      detailSortByDate = !detailSortByDate;
      render();
    });

    function submitPackSearch() {
      const input = document.getElementById('list-pack-search');
      searchQuery = (input?.value || '').toLowerCase();
      render();
    }

    const packSearchInput = document.getElementById('list-pack-search');
    document.getElementById('list-pack-search-btn')?.addEventListener('click', submitPackSearch);
    packSearchInput?.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      submitPackSearch();
    });
    packSearchInput?.addEventListener('input', () => {
      if (packSearchInput.value.trim() !== '' || searchQuery === '') return;
      searchQuery = '';
      render();
    });

    if (isAdmin) {
      document.getElementById('edit-list-btn')?.addEventListener('click', () => showEditModal(list, render));
      document.getElementById('add-packs-btn')?.addEventListener('click', () => showAddPackModal(list, render));
      document.getElementById('delete-list-btn')?.addEventListener('click', async () => {
        if (await showConfirm(`delete list "${list.name}"?`)) {
          try {
            const listId = sanitizeName(list.name);
            await deleteListPage(listId);
            listsData = listsData.filter(l => l.name !== list.name);
            await saveLists();
            window.location.href = '/l/';
          } catch (e) {
            toast('delete failed: ' + e.message, { type: 'error' });
          }
        }
      });

      document.querySelectorAll('.remove-pack-btn').forEach(btn => {
        btn.onclick = async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const packName = btn.dataset.pack;
          if (await showConfirm(`remove "${packName}" from list?`)) {
            list.packs = list.packs.filter(p => p !== packName);
            const saved = await saveLists();
            if (!saved) {
              await loadLists();
              loadListDetail(listId);
              return;
            }
            render();
          }
        };
      });
    }
  }

  window.addEventListener('auth-change', render);
  render();
}

function showEditModal(list, onDone) {
  const listId = sanitizeName(list.name);
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content">
      <h2>edit list</h2>
      <div class="form-group">
        <label>name</label>
        <input type="text" id="edit-name" value="${list.name}">
      </div>
      <div class="form-group">
        <label>cover image</label>
        <input type="file" id="edit-cover-file" accept="image/*">
        ${list.cover ? `<p class="field-note">current: ${list.cover}</p>` : ''}
      </div>
      <div class="form-group">
        <label>description</label>
        <textarea id="edit-desc" rows="3" class="form-textarea">${list.description || ''}</textarea>
      </div>
      <div class="modal-buttons">
        <button class="btn btn-primary" id="save-edit">save</button>
        <button class="btn btn-secondary" id="cancel-edit">cancel</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector('#save-edit').onclick = async () => {
    const newName = modal.querySelector('#edit-name').value.trim();
    if (!newName) return;
    const newListId = sanitizeName(newName);
    const coverFile = modal.querySelector('#edit-cover-file').files[0];

    if (coverFile) {
      const token = AUTH.getToken();
      if (token) {
        const coverPath = `l/${newListId}/${newListId}_cover.png`;
        const content = await fileToBase64(coverFile);
        let sha;
        try {
          const res = await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/contents/${coverPath}`, {
            headers: { Authorization: `token ${token}` }
          });
          if (res.ok) sha = (await res.json()).sha;
        } catch (e) {}
        await fetch(`https://api.github.com/repos/${AUTH.REPO_OWNER}/${AUTH.REPO_NAME}/contents/${coverPath}`, {
          method: 'PUT',
          headers: { Authorization: `token ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: `Upload cover for ${newListId}`, content, sha })
        });
        list.cover = `/${coverPath}`;
      }
    }

    list.name = newName;
    list.description = modal.querySelector('#edit-desc').value.trim();
    await saveLists();
    modal.remove();
    window.history.replaceState({}, '', '/l/' + newListId + '/');
    onDone();
  };

  modal.querySelector('#cancel-edit').onclick = () => modal.remove();
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function showAddPackModal(list, onDone) {
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal-content modal-wide">
      <h2>add packs</h2>
      <input type="text" id="pack-search" class="form-input-lg" placeholder="search packs...">
      <div id="pack-list" class="modal-scroll"></div>
      <div class="modal-buttons">
        <button class="btn btn-primary" id="confirm-add-packs">add selected</button>
        <button class="btn btn-secondary" id="cancel-add-packs">cancel</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  const selected = new Set();
  const searchInput = modal.querySelector('#pack-search');
  const packList = modal.querySelector('#pack-list');

  function renderPackList(query = '') {
    const filtered = allPacks.filter(p =>
      !list.packs.includes(p.name) &&
      (p.displayName.toLowerCase().includes(query) || p.name.toLowerCase().includes(query))
    );

    packList.innerHTML = filtered.map(p => `
      <label class="option-row">
        <input type="checkbox" value="${p.name}" ${selected.has(p.name) ? 'checked' : ''}>
        <img src="${p.packPng}" class="pixel-icon-32">
        <span>${p.displayName}</span>
      </label>
    `).join('') || '<p class="empty-note">no packs found</p>';

    packList.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.onchange = () => {
        if (cb.checked) selected.add(cb.value);
        else selected.delete(cb.value);
      };
    });
  }

  searchInput.oninput = () => renderPackList(searchInput.value.toLowerCase());
  renderPackList();

  modal.querySelector('#cancel-add-packs').onclick = () => modal.remove();
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };

  modal.querySelector('#confirm-add-packs').onclick = async () => {
    selected.forEach(name => {
      if (!list.packs.includes(name)) list.packs.push(name);
    });
    modal.remove();
    onDone();
    saveLists();
  };
}

function showConfirm(message) {
  return new Promise(resolve => {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-content modal-confirm">
        <p class="modal-message">${message}</p>
        <div class="modal-buttons">
          <button class="btn btn-primary" id="confirm-yes">confirm</button>
          <button class="btn btn-secondary" id="confirm-no">cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector('#confirm-yes').onclick = () => { modal.remove(); resolve(true); };
    modal.querySelector('#confirm-no').onclick = () => { modal.remove(); resolve(false); };
    modal.onclick = (e) => { if (e.target === modal) { modal.remove(); resolve(false); } };
  });
}
