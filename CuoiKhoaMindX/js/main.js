import { db, auth } from "./firebase-config.js";
import {
    collection,
    getDocs,
    doc,
    getDoc,
    updateDoc,
    addDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";

// Danh sách các email được cấp quyền Admin
const ADMIN_EMAILS = [
    "admin@gmail.com",
    "nghia.test@gmail.com"
    // Thêm các email admin khác vào đây, cách nhau bởi dấu phẩy:
    // "admin2@gmail.com",
    // "admin3@gmail.com"
];

function isAdminUser(user) {
    return Boolean(user && user.email && ADMIN_EMAILS.includes(user.email.toLowerCase()));
}

if (window.location.pathname.includes("admin.html") || window.location.pathname.includes("admin-feedback.html")) {
    onAuthStateChanged(auth, (user) => {
        if (!isAdminUser(user)) {
            alert("Cảnh báo: Bạn không có quyền truy cập trang quản trị!");
            window.location.href = "index.html";
        }
    });
}

onAuthStateChanged(auth, (user) => {
    const authArea = document.getElementById('auth-nav-area');
    if (user && authArea) {
        let adminButtonHTML = "";
        if (isAdminUser(user)) {
            adminButtonHTML = `
                <a href="admin.html" class="fm-admin-pill"><i class="fa-solid fa-sliders me-1"></i>Quản trị</a>
                <a href="admin-feedback.html" class="fm-admin-pill"><i class="fa-regular fa-envelope me-1"></i>Hộp thư</a>
            `;
        }

        authArea.innerHTML = `
            ${adminButtonHTML}
            <span class="text-muted small">Chào, <strong>${user.email ? user.email.split('@')[0] : 'User'}</strong></span>
            <button id="logout-btn" type="button" class="btn btn-outline-secondary btn-sm">Đăng xuất</button>
        `;

        document.getElementById('logout-btn').addEventListener('click', () => {
            signOut(auth).then(() => {
                window.location.href = "index.html";
            });
        });
    }

    const adminEmailDisplay = document.getElementById('admin-email-display');
    if (adminEmailDisplay) {
        if (user) {
            adminEmailDisplay.innerText = `Admin: ${user.email}`;
        } else {
            adminEmailDisplay.innerText = "Chưa đăng nhập";
        }
    }
});

function updateCartBadge() {
    const cart = JSON.parse(localStorage.getItem('food_cart')) || [];
    const badge = document.getElementById('cart-badge');
    if (badge) badge.innerText = cart.length;
}
updateCartBadge();

function showToast(message) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'fm-toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'fm-toast';
    toast.innerHTML = `
        <span class="fm-toast-icon">✓</span>
        <span>${message}</span>
        <a href="cart.html" class="fm-toast-link">Xem giỏ</a>
    `;

    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 280);
    }, 3000);
}

function formatDate(createdAt) {
    if (!createdAt) return "Vừa xong";
    const dateObj = typeof createdAt.toDate === "function" ? createdAt.toDate() : new Date(createdAt);
    if (Number.isNaN(dateObj.getTime())) return "Vừa xong";
    return dateObj.toLocaleString("vi-VN");
}

// ================= TRANG CHỦ CLIENT (index.html) =================
const productGrid = document.getElementById('product-grid');
if (productGrid) {
    async function loadProducts(categoryFilter = 'all', searchKeyword = '') {
        productGrid.innerHTML = `<div class="col-12 text-center py-5"><div class="spinner-border text-danger"></div></div>`;
        try {
            const querySnapshot = await getDocs(collection(db, "foods"));
            let products = [];
            querySnapshot.forEach((docSnap) => {
                products.push({ id: docSnap.id, ...docSnap.data() });
            });

            if (categoryFilter !== 'all') {
                products = products.filter(p => p.category === categoryFilter);
            }
            if (searchKeyword) {
                products = products.filter(p => p.name.toLowerCase().includes(searchKeyword.toLowerCase()));
            }

            if (products.length === 0) {
                productGrid.innerHTML = `<div class="col-12"><p class="text-center text-muted py-4">Không tìm thấy món ăn nào phù hợp.</p></div>`;
                return;
            }

            productGrid.innerHTML = products.map(p => `
                <div class="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
                    <div class="fm-food-card h-100 d-flex flex-column">
                        <img src="${p.img}" class="w-100" style="height: 180px; object-fit: cover;" alt="${p.name}">
                        <div class="p-3 d-flex flex-column flex-grow-1">
                            <h5 class="fw-bold mb-2" style="font-size: 1rem;">${p.name}</h5>
                            <p class="text-danger fw-bold fs-5 mb-3">${p.price.toLocaleString()} đ</p>
                            <a href="detail.html?id=${p.id}" class="btn btn-outline-danger btn-sm mt-auto py-2 fw-semibold">Xem chi tiết</a>
                        </div>
                    </div>
                </div>
            `).join('');
        } catch (e) {
            console.error(e);
            productGrid.innerHTML = `<div class="col-12"><p class="text-center text-danger py-4">Lỗi tải dữ liệu từ Firebase.</p></div>`;
        }
    }

    loadProducts();

    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            const cat = e.target.getAttribute('data-cat');
            const searchVal = document.getElementById('search-box')?.value || '';
            loadProducts(cat, searchVal);
        });
    });

    const searchBox = document.getElementById('search-box');
    if (searchBox) {
        searchBox.addEventListener('input', (e) => {
            const activeCat = document.querySelector('.category-btn.active')?.getAttribute('data-cat') || 'all';
            loadProducts(activeCat, e.target.value);
        });
    }
}

// ================= TRANG CHI TIẾT & ĐÁNH GIÁ (detail.html) =================
const detailContainer = document.getElementById('detail-container');
if (detailContainer) {
    const urlParams = new URLSearchParams(window.location.search);
    const foodId = urlParams.get('id');

    async function loadFoodDetail() {
        if (!foodId) {
            detailContainer.innerHTML = `<div class="col-12"><p class="text-center text-danger">Không tìm thấy món ăn!</p></div>`;
            return;
        }
        const docRef = doc(db, "foods", foodId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            const food = docSnap.data();
            renderDetailHTML(food, foodId);
        } else {
            detailContainer.innerHTML = `<div class="col-12"><p class="text-center text-danger">Món ăn không tồn tại.</p></div>`;
        }
    }

    function renderDetailHTML(food, foodId) {
        detailContainer.innerHTML = `
            <div class="col-12 col-lg-6">
                <img src="${food.img}" class="food-detail-img shadow-sm" alt="${food.name}">
            </div>
            <div class="col-12 col-lg-6">
                <div class="card shadow-sm p-3 p-md-4 h-100">
                    <h2 class="fw-bold detail-title mb-2">${food.name}</h2>
                    <h3 class="text-danger fw-bold detail-price mb-3">${food.price.toLocaleString()} đ</h3>
                    <p class="text-muted"><strong>Thành phần nguyên liệu:</strong> ${food.ingredients}</p>

                    <div class="mb-3">
                        <label class="form-label fw-bold">Chọn Topping thêm:</label>
                        <div class="form-check">
                            <input class="form-check-input topping" type="checkbox" value="Thêm phô mai (+10,000đ)" data-price="10000" id="t1">
                            <label class="form-check-label" for="t1">Thêm phô mai (+10,000đ)</label>
                        </div>
                        <div class="form-check">
                            <input class="form-check-input topping" type="checkbox" value="Thêm trứng ốp la (+7,000đ)" data-price="7000" id="t2">
                            <label class="form-check-label" for="t2">Thêm trứng ốp la (+7,000đ)</label>
                        </div>
                    </div>

                    <div class="row g-2 align-items-end mt-auto">
                        <div class="col-5 col-sm-4 col-md-3">
                            <label for="food-qty" class="form-label fw-bold">Số lượng:</label>
                            <input type="number" id="food-qty" class="form-control" value="1" min="1">
                        </div>
                        <div class="col-7 col-sm-8 col-md-9">
                            <button id="add-to-cart-btn" type="button" class="btn btn-danger btn-lg w-100 fw-semibold">
                                <i class="fa-solid fa-cart-plus me-2"></i>Thêm vào giỏ hàng
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="col-12 mt-4">
                <div class="card shadow-sm p-3 p-md-4">
                    <h4 class="fw-bold mb-3">Đánh giá từ khách hàng</h4>
                    <div id="reviews-list" class="mb-4">
                        ${food.reviews && food.reviews.length > 0 ? food.reviews.map(r => `
                            <div class="mb-3 p-3 bg-light rounded border">
                                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
                                    <strong>${r.user}</strong>
                                    <span class="text-warning fw-semibold">${r.rating}/5 sao</span>
                                </div>
                                <p class="mb-0 text-muted mt-1">${r.comment}</p>
                            </div>
                        `).join('') : '<p class="text-muted">Chưa có đánh giá nào cho món này.</p>'}
                    </div>

                    <hr class="my-4">
                    <h5 class="fw-bold mb-3">Viết đánh giá của bạn</h5>
                    <form id="review-form">
                        <div class="row g-3">
                            <div class="col-12 col-md-6">
                                <label class="form-label">Họ và tên của bạn</label>
                                <input type="text" id="reviewer-name" class="form-control" required placeholder="Nhập tên...">
                            </div>
                            <div class="col-12 col-md-6">
                                <label class="form-label">Số sao đánh giá</label>
                                <select id="reviewer-rating" class="form-select">
                                    <option value="5">5/5 - Tuyệt vời</option>
                                    <option value="4">4/5 - Rất ngon</option>
                                    <option value="3">3/5 - Bình thường</option>
                                    <option value="2">2/5 - Tạm được</option>
                                    <option value="1">1/5 - Không ngon</option>
                                </select>
                            </div>
                            <div class="col-12">
                                <label class="form-label">Nội dung đánh giá</label>
                                <textarea id="reviewer-comment" class="form-control" rows="3" required placeholder="Cảm nhận của bạn về món ăn này..."></textarea>
                            </div>
                            <div class="col-12">
                                <button type="submit" class="btn btn-dark px-4">Gửi đánh giá</button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        `;

        document.getElementById('add-to-cart-btn').addEventListener('click', () => {
            const qty = Math.max(1, parseInt(document.getElementById('food-qty').value) || 1);
            let extraPrice = 0;
            let selectedToppings = [];

            document.querySelectorAll('.topping:checked').forEach(cb => {
                selectedToppings.push(cb.value);
                extraPrice += parseInt(cb.getAttribute('data-price'));
            });

            const totalPrice = (food.price + extraPrice) * qty;

            let cart = JSON.parse(localStorage.getItem('food_cart')) || [];
            cart.push({
                name: food.name,
                price: totalPrice,
                qty: qty,
                toppings: selectedToppings
            });
            localStorage.setItem('food_cart', JSON.stringify(cart));
            updateCartBadge();
            showToast(`Đã thêm ${qty}x "${food.name}" vào giỏ hàng!`);
        });

        const reviewForm = document.getElementById('review-form');
        reviewForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('reviewer-name').value;
            const rating = parseFloat(document.getElementById('reviewer-rating').value);
            const comment = document.getElementById('reviewer-comment').value;

            const newReview = { user: name, rating: rating, comment: comment };
            const updatedReviews = food.reviews ? [...food.reviews, newReview] : [newReview];

            try {
                const foodRef = doc(db, "foods", foodId);
                await updateDoc(foodRef, { reviews: updatedReviews });
                showToast("Đã gửi đánh giá thành công!");
                food.reviews = updatedReviews;
                renderDetailHTML(food, foodId);
            } catch (error) {
                console.error("Lỗi khi gửi đánh giá: ", error);
                alert("Có lỗi xảy ra khi gửi đánh giá.");
            }
        });
    }

    loadFoodDetail();
}

// ================= TRANG GÓP Ý (feedback.html) =================
const feedbackForm = document.getElementById('feedback-form');
if (feedbackForm) {
    onAuthStateChanged(auth, (user) => {
        if (user) {
            const nameInput = document.getElementById('fb-name');
            const contactInput = document.getElementById('fb-contact');
            if (nameInput && !nameInput.value && user.displayName) {
                nameInput.value = user.displayName;
            }
            if (contactInput && !contactInput.value && user.email) {
                contactInput.value = user.email;
            }
        }
    });

    feedbackForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const submitBtn = document.getElementById('fb-submit-btn');
        const senderName = document.getElementById('fb-name').value.trim();
        const senderContact = document.getElementById('fb-contact').value.trim();
        const topic = document.getElementById('fb-topic').value;
        const message = document.getElementById('fb-message').value.trim();

        if (!senderName || !senderContact || !message) return;

        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Đang gửi...`;

        try {
            await addDoc(collection(db, "feedbacks"), {
                senderName,
                senderContact,
                topic,
                message,
                status: "unread",
                userId: auth.currentUser ? auth.currentUser.uid : null,
                createdAt: serverTimestamp()
            });

            feedbackForm.reset();
            alert("Cảm ơn bạn! Góp ý đã được gửi vào hộp thư của chủ web.");
        } catch (error) {
            console.error("Lỗi gửi góp ý:", error);
            alert("Không thể gửi góp ý lúc này: " + error.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<i class="fa-regular fa-paper-plane me-2"></i>Gửi góp ý`;
        }
    });
}

// ================= TRANG QUẢN TRỊ ADMIN (admin.html & admin-feedback.html) =================
const adminTableBody = document.getElementById('admin-food-table-body');
const adminFeedbackList = document.getElementById('admin-feedback-list');

if (adminTableBody || adminFeedbackList) {
    const catMap = {
        'fast-food': 'Đồ ăn nhanh',
        'drink': 'Nước uống',
        'dry-food': 'Đồ ăn khô',
        'soup': 'Đồ ăn nước'
    };

    async function loadAdminFoods() {
        if (!adminTableBody) return;
        try {
            const querySnapshot = await getDocs(collection(db, "foods"));
            let foods = [];
            querySnapshot.forEach(docSnap => {
                foods.push({ id: docSnap.id, ...docSnap.data() });
            });

            document.getElementById('total-food-count').innerText = `${foods.length} món`;

            if (foods.length === 0) {
                adminTableBody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">Chưa có món ăn nào trong dữ liệu.</td></tr>`;
                return;
            }

            adminTableBody.innerHTML = foods.map(item => `
                <tr>
                    <td><img src="${item.img}" style="width: 50px; height: 50px; object-fit: cover;" class="rounded border"></td>
                    <td class="fw-bold">${item.name}</td>
                    <td><span class="badge bg-secondary">${catMap[item.category] || item.category}</span></td>
                    <td class="text-danger fw-bold">${item.price.toLocaleString()} đ</td>
                    <td class="text-center">
                        <button type="button" class="btn btn-sm btn-outline-danger" onclick="window.deleteFood('${item.id}', '${item.name}')">
                            <i class="fa-solid fa-trash"></i> Xóa
                        </button>
                    </td>
                </tr>
            `).join('');
        } catch (error) {
            console.error("Lỗi tải dữ liệu Admin: ", error);
            adminTableBody.innerHTML = `<tr><td colspan="5" class="text-center text-danger">Không thể tải danh sách. Lỗi kết nối Firebase.</td></tr>`;
        }
    }

    async function loadAdminFeedbacks() {
        if (!adminFeedbackList) return;
        try {
            const snap = await getDocs(collection(db, "feedbacks"));
            const items = [];
            snap.forEach((docSnap) => {
                items.push({ id: docSnap.id, ...docSnap.data() });
            });

            items.sort((a, b) => {
                const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
                const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
                return timeB - timeA;
            });

            const unreadCount = items.filter(i => i.status !== "read").length;
            const countBadge = document.getElementById('feedback-count-badge');
            if (countBadge) {
                countBadge.innerText = unreadCount > 0 ? `${unreadCount} chưa đọc` : `${items.length} góp ý`;
            }

            if (items.length === 0) {
                adminFeedbackList.innerHTML = `<p class="text-muted text-center py-3 mb-0">Chưa có góp ý nào trong hộp thư.</p>`;
                return;
            }

            adminFeedbackList.innerHTML = items.map((fb) => {
                const isRead = fb.status === "read";
                return `
                    <div class="p-3 mb-3 rounded border ${isRead ? 'bg-light' : 'bg-white border-danger-subtle'}">
                        <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                            <div>
                                <span class="fw-bold">${fb.senderName || "Ẩn danh"}</span>
                                <span class="text-muted small ms-2">(${fb.senderContact || "Không có liên hệ"})</span>
                                <span class="badge ${isRead ? 'bg-secondary' : 'bg-danger'} ms-2">${fb.topic || "Góp ý"}</span>
                            </div>
                            <div class="text-muted small">${formatDate(fb.createdAt)}</div>
                        </div>
                        <p class="mb-3" style="white-space: pre-line;">${fb.message}</p>
                        <div class="d-flex gap-2">
                            ${!isRead ? `<button type="button" class="btn btn-sm btn-outline-success" onclick="window.markFeedbackRead('${fb.id}')">Đánh dấu đã đọc</button>` : `<span class="badge bg-light text-secondary border align-self-center">Đã đọc</span>`}
                            <button type="button" class="btn btn-sm btn-outline-danger ms-auto" onclick="window.deleteFeedback('${fb.id}')">Xóa</button>
                        </div>
                    </div>
                `;
            }).join('');
        } catch (error) {
            console.error("Lỗi tải hộp thư góp ý:", error);
            adminFeedbackList.innerHTML = `<p class="text-danger text-center py-3 mb-0">Không thể tải hộp thư góp ý từ Firebase.</p>`;
        }
    }

    loadAdminFoods();
    loadAdminFeedbacks();

    const addFoodForm = document.getElementById('add-food-form');
    if (addFoodForm) {
        addFoodForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('new-food-name').value;
            const category = document.getElementById('new-food-cat').value;
            const price = parseInt(document.getElementById('new-food-price').value);
            const img = document.getElementById('new-food-img').value;
            const ingredients = document.getElementById('new-food-ingredients').value;

            try {
                await addDoc(collection(db, "foods"), {
                    name, category, price, img, ingredients,
                    reviews: []
                });
                alert(`Đã thêm món "${name}" thành công lên Firebase!`);
                addFoodForm.reset();
                loadAdminFoods();
            } catch (error) {
                alert("Lỗi khi thêm món ăn: " + error.message);
            }
        });
    }

    window.deleteFood = async function (id, name) {
        if (confirm(`Bạn có chắc chắn muốn xóa món "${name}" khỏi cơ sở dữ liệu Firebase không?`)) {
            try {
                await deleteDoc(doc(db, "foods", id));
                alert(`Đã xóa món "${name}" thành công!`);
                loadAdminFoods();
            } catch (error) {
                alert("Lỗi khi xóa món ăn: " + error.message);
            }
        }
    };

    window.markFeedbackRead = async function (id) {
        try {
            await updateDoc(doc(db, "feedbacks", id), { status: "read" });
            loadAdminFeedbacks();
        } catch (error) {
            alert("Lỗi cập nhật trạng thái góp ý: " + error.message);
        }
    };

    window.deleteFeedback = async function (id) {
        if (confirm("Xóa góp ý này khỏi hộp thư?")) {
            try {
                await deleteDoc(doc(db, "feedbacks", id));
                loadAdminFeedbacks();
            } catch (error) {
                alert("Lỗi khi xóa góp ý: " + error.message);
            }
        }
    };
}

// ================= GIỎ HÀNG & THANH TOÁN =================
const cartItemsList = document.getElementById('cart-items-list');
if (cartItemsList) {
    function renderCart() {
        let cart = JSON.parse(localStorage.getItem('food_cart')) || [];
        if (cart.length === 0) {
            cartItemsList.innerHTML = `<p class="text-center text-muted mb-0">Giỏ hàng của bạn đang trống.</p>`;
            document.getElementById('cart-total-amount').innerText = "0 đ";
            return;
        }

        let total = 0;
        cartItemsList.innerHTML = cart.map((item, index) => {
            total += item.price;
            return `
                <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3 border-bottom pb-3">
                    <div>
                        <h5 class="fw-bold mb-1">${item.name} (SL: ${item.qty})</h5>
                        <small class="text-muted">Topping: ${item.toppings.join(', ') || 'Không'}</small>
                    </div>
                    <div class="d-flex align-items-center justify-content-between justify-content-sm-end gap-3">
                        <span class="text-danger fw-bold fs-5">${item.price.toLocaleString()} đ</span>
                        <button type="button" class="btn btn-sm btn-outline-danger" onclick="window.removeItem(${index})"><i class="fa-solid fa-trash"></i> Xóa</button>
                    </div>
                </div>
            `;
        }).join('');
        document.getElementById('cart-total-amount').innerText = total.toLocaleString() + ' đ';
    }
    renderCart();

    window.removeItem = function (index) {
        let cart = JSON.parse(localStorage.getItem('food_cart')) || [];
        cart.splice(index, 1);
        localStorage.setItem('food_cart', JSON.stringify(cart));
        renderCart();
        updateCartBadge();
    };
}

const checkoutForm = document.getElementById('checkout-form');
if (checkoutForm) {
    const btnGps = document.getElementById('btn-gps');
    if (btnGps) {
        btnGps.addEventListener('click', () => {
            if (navigator.geolocation) {
                document.getElementById('cus-address').value = "Đang xác định địa chỉ chính xác từ GPS...";

                navigator.geolocation.getCurrentPosition(async (pos) => {
                    const lat = pos.coords.latitude;
                    const lon = pos.coords.longitude;

                    try {
                        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=vi`);
                        const data = await response.json();

                        if (data && data.display_name) {
                            document.getElementById('cus-address').value = data.display_name;
                            alert("Đã lấy thành công địa chỉ chi tiết của bạn!");
                        } else {
                            document.getElementById('cus-address').value = `Tọa độ: Lat ${lat.toFixed(4)}, Lon ${lon.toFixed(4)}`;
                            alert("Đã lấy được tọa độ GPS nhưng không dịch được tên đường chi tiết.");
                        }
                    } catch (error) {
                        console.error("Lỗi dịch ngược địa chỉ:", error);
                        document.getElementById('cus-address').value = `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}`;
                        alert("Không thể kết nối đến dịch vụ bản đồ để lấy tên đường.");
                    }
                }, () => {
                    alert("Không thể lấy vị trí. Vui lòng bật GPS trên trình duyệt.");
                    document.getElementById('cus-address').value = "";
                });
            } else {
                alert("Trình duyệt không hỗ trợ GPS.");
            }
        });
    }

    const bankBox = document.getElementById('bank-transfer-box');
    const paymentRadios = document.querySelectorAll('.payment-method-radio');

    function syncPaymentBox() {
        const selected = document.querySelector('.payment-method-radio:checked')?.value;
        if (bankBox) {
            bankBox.classList.toggle('d-none', selected !== 'Chuyển khoản ngân hàng');
        }
    }

    paymentRadios.forEach((radio) => {
        radio.addEventListener('change', syncPaymentBox);
    });
    syncPaymentBox();

    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('cus-name').value;
        const phone = document.getElementById('cus-phone').value;
        const address = document.getElementById('cus-address').value;
        const paymentMethod = document.querySelector('.payment-method-radio:checked')?.value || 'COD';
        let cart = JSON.parse(localStorage.getItem('food_cart')) || [];

        if (cart.length === 0) {
            alert("Giỏ hàng đang trống!");
            return;
        }

        const totalAmount = cart.reduce((sum, item) => sum + (item.price || 0), 0);
        alert(
            `Cảm ơn bạn ${name}!\n` +
            `Đơn hàng (${totalAmount.toLocaleString()} đ) đã được đặt thành công.\n` +
            `Phương thức thanh toán: ${paymentMethod}\n` +
            `Giao đến: ${address} (${phone})`
        );
        localStorage.removeItem('food_cart');
        window.location.href = "index.html";
    });
}