let authMode = 'login';
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let myPosts = JSON.parse(localStorage.getItem('myPosts')) || [];

window.onload = () => {
    updateNav();
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const view = params.get('view');

    if (id) showDetail(id);
    else if (view && view !== 'auth') showView(view);
    else showView('home');
};

// MODAL FUNCTIONS
function openAuthModal() { document.getElementById('auth-modal').style.display = 'flex'; }
function closeAuthModal() { document.getElementById('auth-modal').style.display = 'none'; }

function showView(viewName) {
    // Agar login nahi hai to Add Post ki jagah Popup khule
    if (viewName === 'add-post' && !currentUser) {
        openAuthModal();
        return;
    }

    document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
    document.getElementById(`view-${viewName}`).style.display = 'block';
    
    if (viewName === 'home') {
        window.history.pushState({}, '', window.location.pathname);
        loadProducts();
    } else {
        window.history.pushState({}, '', `?view=${viewName}`);
    }
}

function updateNav() {
    const navMenu = document.getElementById('nav-user-menu');
    if (currentUser) {
        navMenu.innerHTML = `
            <span style="font-weight:bold">Hi, ${currentUser.email.split('@')[0]}</span>
            <button class="sell-btn" onclick="showView('add-post')">+ SELL</button>
            <button onclick="logout()" style="border:none; background:none; cursor:pointer; color:red; margin-left:10px;">Logout</button>
        `;
    } else {
        navMenu.innerHTML = `
            <button onclick="openAuthModal()" style="border:none; background:none; font-weight:bold; cursor:pointer; margin-right:15px;">Login</button>
            <button class="sell-btn" onclick="openAuthModal()">+ SELL</button>
        `;
    }
}

function handleAuth() {
    const email = document.getElementById('auth-email').value;
    const pass = document.getElementById('auth-pass').value;

    if (authMode === 'signup') {
        localStorage.setItem(email, JSON.stringify({ email, pass }));
        alert("Account Created! Now Login.");
        toggleAuthMode();
    } else {
        const user = JSON.parse(localStorage.getItem(email));
        if (user && user.pass === pass) {
            currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            updateNav();
            closeAuthModal();
            showView('home');
        } else { alert("Invalid Credentials"); }
    }
}

function toggleAuthMode() {
    authMode = authMode === 'login' ? 'signup' : 'login';
    document.getElementById('auth-title').innerText = authMode === 'login' ? 'Login' : 'Signup';
    document.getElementById('auth-toggle-text').innerText = authMode === 'login' ? "Don't have an account? Register" : "Have an account? Login";
}

function logout() { localStorage.removeItem('currentUser'); location.reload(); }

async function loadProducts() {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = "Loading...";
    const res = await fetch('https://dummyjson.com/products');
    const data = await res.json();
    grid.innerHTML = "";
    
    // User ads hamesha top par ayenge
    const allProducts = [...myPosts, ...data.products];

    allProducts.forEach(p => {
        const card = document.createElement('div');
        card.className = 'card';
        card.onclick = () => {
            window.history.pushState({}, '', `?id=${p.id}`);
            showDetail(p.id);
        };
        card.innerHTML = `
            <img src="${p.thumbnail || p.img}">
            <div class="p-data">
                <span class="price">$${p.price}</span>
                <p>${p.title}</p>
            </div>
        `;
        grid.appendChild(card);
    });
}

function submitPost() {
    const newPost = {
        id: Date.now(),
        title: document.getElementById('post-title').value,
        price: document.getElementById('post-price').value,
        img: document.getElementById('post-img').value,
        description: document.getElementById('post-desc').value
    };
    myPosts.unshift(newPost); // Top par add karne ke liye
    localStorage.setItem('myPosts', JSON.stringify(myPosts));
    alert("Ad Posted!");
    showView('home');
}

async function showDetail(id) {
    showView('detail');
    const content = document.getElementById('detail-content');
    content.innerHTML = "Loading...";
    let p = myPosts.find(item => item.id == id);
    if (!p) {
        const res = await fetch(`https://dummyjson.com/products/${id}`);
        p = await res.json();
    }
    content.innerHTML = `
        <img src="${p.thumbnail || p.img}" style="width:50%; border-radius:8px;">
        <div style="padding:20px;">
            <h1>${p.title}</h1>
            <h2 style="color:var(--primary)">$${p.price}</h2>
            <p>${p.description || 'No description provided.'}</p>
            <button class="btn-main">Chat with Seller</button>
        </div>
    `;
}