
const API_BASE_URL = 'https://fakestoreapi.com';

let state = {
    cartCount: 0,
    currentProductInModal: null,
    categories: [],
    products: []
};


const elements = {
    productsGrid: document.getElementById('products-grid'),
    trendingGrid: document.getElementById('trending-container'),
    categoryWrapper: document.getElementById('category-wrapper'),
    loader: document.getElementById('products-loader'),
    

    modal: document.getElementById('product-modal'),
    modalContent: document.getElementById('modal-content-area'),
    

    cartBadge: document.getElementById('cart-badge'),
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    mobileMenu: document.getElementById('mobile-menu')
};


function init() {
    console.log("🛒 SwiftCart App Initializing...");
    
    setupEventListeners();
    fetchCategories();
    fetchProducts('all'); 
    fetchTrendingProducts();
}


document.addEventListener('DOMContentLoaded', init);


function setupEventListeners() {
    
    if (elements.mobileMenuBtn) {
        elements.mobileMenuBtn.addEventListener('click', () => {
            elements.mobileMenu.classList.toggle('hidden');
        });
    }


    document.addEventListener('keydown', (e) => {
        if (e.key === "Escape" && !elements.modal.classList.contains('hidden')) {
            closeModal();
        }
    });
}



async function fetchCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/products/categories`);
        const data = await response.json();
        state.categories = data;
        renderCategoryButtons(data);
    } catch (err) {
        console.error("Failed to load categories:", err);
        elements.categoryWrapper.innerHTML = `<span class="text-red-500 text-sm">Unable to load filters.</span>`;
    }
}


async function fetchProducts(category) {

    elements.productsGrid.innerHTML = ''; 
    elements.loader.classList.remove('hidden');


    let url = `${API_BASE_URL}/products`;
    if (category && category !== 'all') {
        url = `${API_BASE_URL}/products/category/${category}`;
    }

    try {
        console.log(`Fetching products for: ${category}...`);
        const response = await fetch(url);
        const data = await response.json();
        

        elements.loader.classList.add('hidden');
        renderProductGrid(data);

    } catch (err) {
        console.error("Error loading products:", err);
        elements.loader.classList.add('hidden');
        elements.productsGrid.innerHTML = `
            <div class="col-span-full text-center text-red-500 py-10">
                <i class="fas fa-exclamation-circle text-2xl mb-2"></i>
                <p>Sorry, we couldn't load the products right now.</p>
            </div>
        `;
    }
}



async function fetchTrending() {

    fetchTrendingProducts();
}

async function fetchTrendingProducts() {
    try {
      
        const response = await fetch(`${API_BASE_URL}/products?limit=3`);
        const data = await response.json();    
        renderTrendingGrid(data);
    } catch (err) {
        console.error("Trending fetch failed", err);
    }
}



function renderCategoryButtons(categories) {
    let buttonsHtml = `
        <button onclick="handleCategoryFilter(this, 'all')" 
                class="filter-btn bg-brand text-white border border-brand px-5 py-2 rounded-full text-sm font-medium transition hover:shadow-lg">
            All
        </button>
    `;


    categories.forEach(cat => {
        buttonsHtml += `
            <button onclick="handleCategoryFilter(this, '${cat}')" 
                    class="filter-btn bg-white text-gray-600 border border-gray-200 px-5 py-2 rounded-full text-sm font-medium transition hover:border-brand hover:text-brand capitalize">
                ${cat}
            </button>
        `;
    });

    elements.categoryWrapper.innerHTML = buttonsHtml;
}

function renderProductGrid(products) {
    if (!products || products.length === 0) {
        elements.productsGrid.innerHTML = '<p class="col-span-full text-center text-gray-500">No products found.</p>';
        return;
    }


    const gridHtml = products.map(product => generateCardHTML(product)).join('');
    elements.productsGrid.innerHTML = gridHtml;
}

function renderTrendingGrid(products) {
    const gridHtml = products.map(product => generateCardHTML(product)).join('');
    elements.trendingGrid.innerHTML = gridHtml;
}


function generateCardHTML(product) {
    const starRatingHtml = generateStarRating(product.rating.rate);

    return `
        <div class="bg-white rounded-xl shadow-sm hover:shadow-xl border border-gray-100 transition duration-300 flex flex-col h-full overflow-hidden group">
            
            <div class="h-64 p-8 flex items-center justify-center bg-white relative overflow-hidden">
                 <img src="${product.image}" alt="${product.title}" 
                      class="max-h-full max-w-full object-contain group-hover:scale-110 transition duration-500 ease-in-out">
                 
                 <span class="absolute top-3 left-3 bg-gray-100 text-brand text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                    ${product.category}
                 </span>
            </div>
            
            <div class="p-5 flex-grow flex flex-col">
                <div class="flex items-center space-x-1 mb-2">
                    ${starRatingHtml} 
                    <span class="text-xs text-gray-400 ml-1">(${product.rating.count})</span>
                </div>

                <h3 class="font-bold text-gray-900 mb-2 text-clamp-2 leading-tight min-h-[40px]" title="${product.title}">
                    ${product.title}
                </h3>

                <p class="text-xl font-bold text-gray-900 mt-auto mb-4">$${product.price.toFixed(2)}</p>
                
                <div class="flex gap-2 mt-auto">
                    <button onclick="openProductModal(${product.id})" class="flex-1 px-3 py-2 border border-gray-200 text-gray-700 text-sm font-semibold rounded-lg hover:bg-gray-50 transition flex items-center justify-center gap-2">
                        <i class="far fa-eye"></i> View
                    </button>
                    <button onclick="addToCart()" class="flex-1 px-3 py-2 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-dark transition flex items-center justify-center gap-2 shadow-md hover:shadow-lg">
                        <i class="fas fa-cart-plus"></i> Add
                    </button>
                </div>
            </div>
        </div>
    `;
}


function generateStarRating(rating) {
    const totalStars = 5;
    const roundedRating = Math.round(rating);
    let html = '';

    for (let i = 0; i < totalStars; i++) {
        const colorClass = i < roundedRating ? 'text-yellow-400' : 'text-gray-300';
        html += `<i class="fas fa-star text-xs ${colorClass}"></i>`;
    }
    return html;
}


function handleCategoryFilter(selectedBtn, category) {
    const allBtns = document.querySelectorAll('.filter-btn');
    allBtns.forEach(btn => {
        btn.classList.remove('bg-brand', 'text-white', 'border-brand');
        btn.classList.add('bg-white', 'text-gray-600', 'border-gray-200');
    });


    selectedBtn.classList.remove('bg-white', 'text-gray-600', 'border-gray-200');
    selectedBtn.classList.add('bg-brand', 'text-white', 'border-brand');

    fetchProducts(category);
}


async function openProductModal(productId) {
    elements.modal.classList.remove('hidden');
    

    elements.modalContent.innerHTML = `
        <div class="w-full h-64 flex items-center justify-center">
            <div class="spinner"></div>
        </div>`;

    try {
        const response = await fetch(`${API_BASE_URL}/products/${productId}`);
        const product = await response.json();
        
        state.currentProductInModal = product; 

        const starRatingHtml = generateStarRating(product.rating.rate);


        elements.modalContent.innerHTML = `
            <div class="w-full md:w-1/2 flex items-center justify-center bg-gray-50 p-8 rounded-xl">
                <img src="${product.image}" alt="${product.title}" class="max-h-[350px] object-contain mix-blend-multiply">
            </div>
            
            <div class="w-full md:w-1/2 flex flex-col justify-center">
                <span class="text-brand font-bold text-xs uppercase tracking-widest mb-3 bg-indigo-50 inline-block w-fit px-2 py-1 rounded">
                    ${product.category}
                </span>
                
                <h2 class="text-2xl md:text-3xl font-bold text-gray-900 mb-3 leading-tight">${product.title}</h2>
                
                <div class="flex items-center mb-6 space-x-3">
                    <div class="flex text-sm">${starRatingHtml}</div>
                    <span class="text-gray-500 text-sm border-l pl-3">${product.rating.count} reviews</span>
                </div>
                
                <p class="text-4xl font-bold text-gray-900 mb-6">$${product.price.toFixed(2)}</p>
                
                <div class="mb-6">
                     <h4 class="font-bold text-gray-900 mb-2">Description</h4>
                     <p class="text-gray-600 text-sm leading-relaxed">${product.description}</p>
                </div>
            </div>
        `;

    } catch (err) {
        console.error("Modal fetch error:", err);
        elements.modalContent.innerHTML = '<p class="text-red-500 text-center w-full">Error loading details. Please try again.</p>';
    }
}

function closeModal() {
    elements.modal.classList.add('hidden');
    state.currentProductInModal = null;
}



function addToCart() {
    state.cartCount++;
    updateCartUI();
    console.log(`Cart updated: ${state.cartCount} items`);
}

function addToCartFromModal() {
    if (state.currentProductInModal) {
        addToCart();
        closeModal();
    }
}

function updateCartUI() {
    elements.cartBadge.innerText = state.cartCount;
    elements.cartBadge.classList.add('scale-125');
    setTimeout(() => {
        elements.cartBadge.classList.remove('scale-125');
    }, 200);
}