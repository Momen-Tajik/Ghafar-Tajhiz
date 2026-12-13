/* =========================================================
   NAVBAR
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    const navButton =
        document.getElementById("mobileNavbarBtn");

    const navMenu =
        document.getElementById("desktopnavbar");

    if (!navButton || !navMenu) {
        return;
    }

    const icon =
        navButton.querySelector("i");

    const desktopQuery =
        window.matchMedia("(min-width: 992px)");

    // hover فقط برای ماوس روی دسکتاپ؛ لمسی و کیبورد با کلیک کار می‌کنند
    const hoverQuery =
        window.matchMedia(
            "(min-width: 992px) and (hover: hover) and (pointer: fine)"
        );

    const dropdowns =
        Array.from(navMenu.querySelectorAll("[data-nav-dropdown]"));


    /* ---------- Dropdowns ---------- */

    function setDropdown(dropdown, open) {

        const toggle =
            dropdown.querySelector("[data-nav-dropdown-toggle]");

        dropdown.classList.toggle("is-open", open);

        if (toggle) {
            toggle.setAttribute("aria-expanded", String(open));
        }
    }

    function closeDropdowns(except) {

        dropdowns.forEach(dropdown => {

            if (dropdown !== except) {
                setDropdown(dropdown, false);
            }
        });
    }

    dropdowns.forEach(dropdown => {

        const toggle =
            dropdown.querySelector("[data-nav-dropdown-toggle]");

        let closeTimer = null;

        if (!toggle) {
            return;
        }

        toggle.addEventListener("click", function (event) {

            // کلیک ماوس روی دسکتاپ: منو قبلاً با hover باز شده است
            const mouseClick =
                event.detail > 0 && hoverQuery.matches;

            if (mouseClick && dropdown.classList.contains("is-open")) {
                return;
            }

            const open =
                !dropdown.classList.contains("is-open");

            closeDropdowns(dropdown);

            setDropdown(dropdown, open);
        });

        dropdown.addEventListener("pointerenter", function (event) {

            if (event.pointerType !== "mouse" || !hoverQuery.matches) {
                return;
            }

            clearTimeout(closeTimer);

            closeDropdowns(dropdown);

            setDropdown(dropdown, true);
        });

        dropdown.addEventListener("pointerleave", function (event) {

            if (event.pointerType !== "mouse" || !hoverQuery.matches) {
                return;
            }

            closeTimer = setTimeout(
                () => setDropdown(dropdown, false),
                150
            );
        });

        // خروج فوکوس کیبورد از منو
        dropdown.addEventListener("focusout", function (event) {

            if (
                event.relatedTarget &&
                !dropdown.contains(event.relatedTarget)
            ) {
                setDropdown(dropdown, false);
            }
        });
    });


    /* ---------- Mobile menu ---------- */

    function setMenu(open) {

        navMenu.classList.toggle("active", open);

        navButton.setAttribute("aria-expanded", String(open));

        navButton.setAttribute(
            "aria-label",
            open ? "بستن منو" : "باز کردن منو"
        );

        if (icon) {
            icon.classList.toggle("fa-bars", !open);
            icon.classList.toggle("fa-times", open);
        }

        if (!open) {
            closeDropdowns();
        }
    }

    navButton.addEventListener("click", function () {

        setMenu(!navMenu.classList.contains("active"));
    });

    // بستن منوی موبایل هنگام کلیک روی لینک
    navMenu.addEventListener("click", function (event) {

        const link =
            event.target.closest("a");

        if (link && !desktopQuery.matches) {
            setMenu(false);
        }
    });

    // کلیک بیرون از منو
    document.addEventListener("click", function (event) {

        if (event.target.closest(".site-nav")) {
            return;
        }

        closeDropdowns();

        if (navMenu.classList.contains("active")) {
            setMenu(false);
        }
    });

    // Escape
    document.addEventListener("keydown", function (event) {

        if (event.key !== "Escape") {
            return;
        }

        const openDropdown =
            dropdowns.find(d => d.classList.contains("is-open"));

        if (openDropdown) {

            setDropdown(openDropdown, false);

            const toggle =
                openDropdown.querySelector("[data-nav-dropdown-toggle]");

            if (toggle) {
                toggle.focus();
            }

            return;
        }

        if (navMenu.classList.contains("active")) {

            setMenu(false);

            navButton.focus();
        }
    });

    // تغییر اندازهٔ صفحه: حالت باز را ریست کن
    desktopQuery.addEventListener("change", function () {

        setMenu(false);

        closeDropdowns();
    });

});

/* =========================================================
   HELPERS
========================================================= */

function formatPrice(price) {

    const value =
        Number(price);

    if (Number.isNaN(value)) {
        return "۰";
    }

    return new Intl.NumberFormat("fa-IR")
        .format(value);
}


// هم‌فرمت با ToString("N0") در Razor (اعداد لاتین)
function formatCartNumber(value) {

    return Number(value).toLocaleString("en-US", {
        maximumFractionDigits: 0
    });
}


function getAntiForgeryToken() {

    const token =
        document.querySelector(
            '#antiForgeryForm input[name="__RequestVerificationToken"], ' +
            'input[name="__RequestVerificationToken"]'
        );

    return token
        ? token.value
        : null;
}


async function parseResponse(response) {

    const contentType =
        response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {

        const data =
            await response.json();

        if (!response.ok) {
            throw data;
        }

        return data;
    }

    const text =
        await response.text();

    if (!response.ok) {

        throw {
            msg:
                text ||
                "خطای غیرمنتظره‌ای رخ داد."
        };
    }

    return text;
}


function getFileValidationResult(file) {

    if (!file) {

        return {
            valid: false,
            message: "لطفاً یک فایل انتخاب کنید."
        };
    }

    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    const maxFileSize =
        5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {

        return {
            valid: false,
            message:
                "فرمت فایل باید JPG، JPEG، PNG یا WEBP باشد."
        };
    }

    if (file.size > maxFileSize) {

        return {
            valid: false,
            message:
                "حجم فایل نمی‌تواند بیشتر از ۵ مگابایت باشد."
        };
    }

    return {
        valid: true,
        message: ""
    };
}


/* =========================================================
   PRODUCT PRICE / QUANTITY
========================================================= */

// ارقام فارسی/عربی را به لاتین تبدیل می‌کند و هر چیز غیرعددی را حذف می‌کند
function normalizeDigits(value) {

    return String(value ?? "")
        .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
        .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
        .replace(/\D/g, "");
}


function getQtyElements() {

    const input =
        document.getElementById("countInput");

    if (!input) {
        return null;
    }

    return {
        input: input,
        minus: document.getElementById("qtyMinus"),
        plus: document.getElementById("qtyPlus"),
        total: document.getElementById("totalPriceShow"),
        message: document.getElementById("stockMessage"),

        stock:
            parseInt(
                document.getElementById("stockQuantity")?.value,
                10
            ) || 0,

        price:
            Number(
                document.getElementById("basePrice")?.value
            ) || 0
    };
}


// مقدار را بین ۱ و موجودی نگه می‌دارد
function clampQty(value, stock) {

    const n =
        parseInt(value, 10);

    if (Number.isNaN(n) || n < 1) {
        return 1;
    }

    return Math.min(n, stock);
}


// فقط UI را به‌روز می‌کند (مبلغ کل، دکمه‌ها، پیام موجودی)
function updatePrice() {

    const el =
        getQtyElements();

    if (!el || el.stock <= 0) {
        return;
    }

    const qty =
        clampQty(el.input.value, el.stock);

    if (el.minus) {
        el.minus.disabled = qty <= 1;
    }

    if (el.plus) {
        el.plus.disabled = qty >= el.stock;
    }

    if (el.total) {
        el.total.textContent =
            `${formatCartNumber(el.price * qty)} تومان`;
    }

    if (el.message) {

        const atLimit =
            qty >= el.stock;

        el.message.textContent =
            atLimit
                ? `حداکثر موجودی (${formatCartNumber(el.stock)} عدد) انتخاب شده است`
                : `موجودی انبار: ${formatCartNumber(el.stock)} عدد`;

        el.message.classList.toggle("is-limit", atLimit);

        el.message.classList.toggle(
            "is-low",
            !atLimit && el.stock < 5
        );
    }
}


function stepQty(delta) {

    const el =
        getQtyElements();

    if (!el || el.stock <= 0) {
        return;
    }

    const current =
        clampQty(el.input.value, el.stock);

    el.input.value =
        clampQty(current + delta, el.stock);

    updatePrice();
}


function initializeQuantityInput() {

    const el =
        getQtyElements();

    if (!el || el.stock <= 0) {
        return;
    }

    if (el.minus) {
        el.minus.addEventListener("click", () => stepQty(-1));
    }

    if (el.plus) {
        el.plus.addEventListener("click", () => stepQty(1));
    }

    // تایپ دستی: فقط عدد، بدون عبور از سقف موجودی
    el.input.addEventListener("input", function () {

        const digits =
            normalizeDigits(this.value);

        if (digits === "") {
            this.value = "";
        }
        else {

            const n =
                parseInt(digits, 10);

            this.value =
                n < 1
                    ? ""
                    : Math.min(n, el.stock);
        }

        updatePrice();
    });

    // خالی یا نامعتبر → برگرد به ۱
    el.input.addEventListener("blur", function () {

        this.value =
            clampQty(this.value, el.stock);

        updatePrice();
    });

    el.input.addEventListener("keydown", function (event) {

        if (event.key === "ArrowUp") {
            event.preventDefault();
            stepQty(1);
        }
        else if (event.key === "ArrowDown") {
            event.preventDefault();
            stepQty(-1);
        }
    });

    updatePrice();
}


/* =========================================================
   PRODUCT CARDS (صفحه اصلی + لیست محصولات)
========================================================= */

function getCardData(box) {

    return {
        productId: Number(box.dataset.productId) || 0,
        stock: parseInt(box.dataset.stock, 10) || 0,
        qty: Math.max(1, parseInt(box.dataset.qty, 10) || 1)
    };
}


function renderCard(box) {

    const card =
        getCardData(box);

    const value =
        box.querySelector(".card-qty-value");

    const minus =
        box.querySelector('[data-card-action="minus"]');

    const plus =
        box.querySelector('[data-card-action="plus"]');

    if (value) {
        value.textContent = card.qty;
    }

    if (minus) {
        minus.disabled = card.qty <= 1;
    }

    if (plus) {
        plus.disabled = card.qty >= card.stock;
    }
}


function initializeProductCards() {

    document
        .querySelectorAll(".card-actions[data-stock]")
        .forEach(renderCard);

    // event delegation: برای همهٔ کارت‌ها (از جمله اسلایدر Owl) کار می‌کند
    document.addEventListener("click", async function (event) {

        const button =
            event.target.closest("[data-card-action]");

        if (!button || button.disabled) {
            return;
        }

        const box =
            button.closest(".card-actions");

        if (!box) {
            return;
        }

        const action =
            button.dataset.cardAction;

        const card =
            getCardData(box);

        if (action === "plus" || action === "minus") {

            const next =
                Math.min(
                    Math.max(card.qty + (action === "plus" ? 1 : -1), 1),
                    card.stock
                );

            box.dataset.qty = next;

            renderCard(box);

            return;
        }

        if (action === "add") {

            if (card.productId <= 0 || card.stock <= 0) {
                return;
            }

            button.disabled = true;

            try {

                const added =
                    await addProductToBasket(card.productId, card.qty);

                if (added) {
                    box.dataset.qty = 1;
                    renderCard(box);
                }
            }
            finally {
                button.disabled = false;
            }
        }
    });
}


/* =========================================================
   FAVORITE PRODUCTS
========================================================= */


// =====================================================
// Login Alert
// =====================================================

function showFavoriteLoginRequired() {

    Swal.fire({

        title: "نیاز به ورود",

        text:
            "برای افزودن محصولات به علاقه‌مندی‌ها ابتدا وارد حساب کاربری خود شوید.",

        icon: "info",

        showCancelButton: true,

        confirmButtonText: "ورود / ثبت نام",

        cancelButtonText: "بعداً",

        reverseButtons: true

    }).then(result => {

        if (result.isConfirmed) {

            window.location.href = "/Account/Login";

        }

    });
}



// =====================================================
// Update Favorite Button
// =====================================================

function updateFavoriteButton(button, isFavorite) {

    button.dataset.isFavorite =
        isFavorite ? "true" : "false";


    button.classList.toggle(
        "is-favorite",
        isFavorite
    );


    const icon =
        button.querySelector("i");


    if (icon) {

        icon.classList.toggle(
            "fa-heart",
            isFavorite
        );

        icon.classList.toggle(
            "fa-heart-o",
            !isFavorite
        );

    }


    button.setAttribute(
        "aria-pressed",
        String(isFavorite)
    );


    const label = isFavorite
        ? "حذف از علاقه‌مندی‌ها"
        : "افزودن به علاقه‌مندی‌ها";


    button.setAttribute("aria-label", label);

    button.title = label;
}



// =====================================================
// Initialize Favorite Buttons
// =====================================================

function initializeFavoriteButtons() {

    // Event Delegation:
    // برای کارت‌های صفحه اصلی، محصولات و اسلایدر Owl

    document.addEventListener("click", async function (event) {

        const button =
            event.target.closest("[data-favorite-toggle]");


        if (!button) {
            return;
        }


        event.preventDefault();

        event.stopPropagation();


        if (button.disabled) {
            return;
        }


        // Authentication Check

        if (button.dataset.isAuthenticated !== "true") {

            showFavoriteLoginRequired();

            return;
        }


        const productId =
            Number(button.dataset.productId);


        if (!productId || productId <= 0) {

            showFailAlert(
                "خطا",
                "محصول نامعتبر است."
            );

            return;
        }


        // Anti Forgery Token

        const token =
            getAntiForgeryToken();


        if (!token) {

            showFailAlert(
                "خطا",
                "توکن امنیتی یافت نشد."
            );

            return;
        }


        button.disabled = true;


        try {

            const response =
                await fetch("/Favorite/Toggle", {

                    method: "POST",

                    headers: {

                        "Content-Type": "application/json",

                        "RequestVerificationToken": token,

                        "X-Requested-With": "XMLHttpRequest"

                    },

                    body: JSON.stringify({

                        productId: productId

                    })

                });


            // Session Expired / Unauthorized

            if (response.status === 401) {

                showFavoriteLoginRequired();

                return;
            }


            const data =
                await parseResponse(response);


            if (!data.res) {

                showFailAlert(
                    "خطا",
                    data.msg || "تغییر علاقه‌مندی انجام نشد."
                );

                return;
            }


            // Update all buttons of this product
            // in the current page.

            const matchingButtons =
                document.querySelectorAll(
                    `[data-favorite-toggle][data-product-id="${productId}"]`
                );


            matchingButtons.forEach(item => {

                updateFavoriteButton(
                    item,
                    data.isFavorite
                );

            });


            // Remove card from Favorites page

            const favoritePageCard =
                button.closest("[data-favorite-item]");


            if (favoritePageCard && !data.isFavorite) {

                favoritePageCard.remove();


                // Last favorite removed

                if (!document.querySelector("[data-favorite-item]")) {

                    await Swal.fire({

                        title: "انجام شد",

                        text: data.msg,

                        icon: "success",

                        timer: 1000,

                        showConfirmButton: false

                    });

                    window.location.reload();

                    return;
                }

            }


            showSuccessAlert(
                "",
                data.msg
            );

        }
        catch (error) {

            console.error(
                "ToggleFavorite Error:",
                error
            );


            showFailAlert(
                "خطا",
                error?.msg || "خطا در ثبت علاقه‌مندی."
            );

        }
        finally {

            button.disabled = false;

        }

    });

}

/* =========================================================
   PASSWORD
========================================================= */

function initializePasswordToggle() {

    const toggleButton =
        document.getElementById("togglePassword");

    const passwordInput =
        document.getElementById("passwordInput");

    if (!toggleButton || !passwordInput) {
        return;
    }

    toggleButton.addEventListener("click", function () {

        const isPassword =
            passwordInput.type === "password";

        passwordInput.type =
            isPassword
                ? "text"
                : "password";

        toggleButton.setAttribute(
            "aria-label",
            isPassword
                ? "مخفی کردن رمز عبور"
                : "نمایش رمز عبور"
        );
    });
}


/* =========================================================
   PRODUCT MODAL
========================================================= */

function closeProductModal() {

    const modal =
        document.getElementById("modal");

    if (!modal) {
        return;
    }

    modal.style.display = "none";

    modal.setAttribute("aria-hidden", "true");
}


function initializeProductModal() {

    const modal =
        document.getElementById("modal");

    const modalBody =
        document.getElementById("modalBody");

    const closeButton =
        document.getElementById("closeModal");

    if (!modal || !modalBody) {
        return;
    }

    document
        .querySelectorAll(".openModal")
        .forEach(button => {

            button.addEventListener("click", async function () {

                const productId =
                    Number(this.dataset.productId);

                if (!productId || productId <= 0) {
                    return;
                }

                modal.style.display = "block";

                modal.setAttribute("aria-hidden", "false");

                modalBody.innerHTML =
                    `
                    <div class="text-center">
                        در حال دریافت اطلاعات...
                    </div>
                    `;

                try {

                    const response =
                        await fetch(
                            `/Product/GetProduct?id=${productId}`,
                            {
                                method: "GET",
                                headers: {
                                    "X-Requested-With":
                                        "XMLHttpRequest"
                                }
                            }
                        );

                    if (!response.ok) {

                        throw new Error(
                            "دریافت اطلاعات محصول ناموفق بود."
                        );
                    }

                    const html =
                        await response.text();

                    modalBody.innerHTML = html;

                }
                catch (error) {

                    console.error("Product Modal Error:", error);

                    modalBody.innerHTML =
                        `
                        <div class="text-danger text-center">
                            خطا در دریافت اطلاعات محصول
                        </div>
                        `;
                }
            });
        });

    if (closeButton) {
        closeButton.addEventListener("click", closeProductModal);
    }

    window.addEventListener("click", function (event) {

        if (event.target === modal) {
            closeProductModal();
        }
    });

    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            closeProductModal();
        }
    });
}


/* =========================================================
   BASKET - ADD / REMOVE
========================================================= */

function showLoginRequired() {

    Swal.fire({
        title: "نیاز به ورود",
        text: "برای افزودن محصول به سبد خرید ابتدا وارد حساب کاربری خود شوید.",
        icon: "info",
        showCancelButton: true,
        confirmButtonText: "ورود / ثبت نام",
        cancelButtonText: "بعداً"
    }).then(result => {

        if (result.isConfirmed) {
            location.href = "/Account/Login";
        }
    });
}


// ارسال درخواست افزودن به سبد؛ true یعنی موفق
// (پیام موفقیت/خطا همین‌جا نمایش داده می‌شود)
async function addProductToBasket(productId, qty) {

    const token =
        getAntiForgeryToken();

    if (!token) {
        showFailAlert("خطا", "توکن امنیتی یافت نشد.");
        return false;
    }

    try {

        const response =
            await fetch("/Order/AddToBasket", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "RequestVerificationToken": token,
                    "X-Requested-With": "XMLHttpRequest"
                },

                body: JSON.stringify({
                    productId: productId,
                    qty: qty
                })
            });

        if (response.status === 401) {
            showLoginRequired();
            return false;
        }

        if (response.status === 403) {
            showFailAlert(
                "دسترسی غیرمجاز",
                "شما اجازه انجام این عملیات را ندارید."
            );
            return false;
        }

        const data =
            await parseResponse(response);

        if (!data.res) {
            showFailAlert(
                "خطا",
                data.msg || "افزودن به سبد خرید انجام نشد."
            );
            return false;
        }

        showSuccessAlert(
            "",
            data.msg || "محصول به سبد خرید اضافه شد."
        );

        await updateCartBadge();

        return true;

    }
    catch (error) {

        console.error("AddToBasket Error:", error);

        showFailAlert(
            "خطا",
            error?.msg || "خطای غیرمنتظره‌ای رخ داد."
        );

        return false;
    }
}


// دکمهٔ «افزودن به سبد خرید» صفحهٔ محصول
async function AddToBasket() {

    const productIdElement =
        document.getElementById("productId");

    const qtyElement =
        document.getElementById("countInput");

    if (!productIdElement || !qtyElement) {
        return;
    }

    const addButton =
        document.getElementById("addToBasketBtn");

    if (addButton && addButton.disabled) {
        return;
    }

    const productId =
        Number(productIdElement.value);

    const stock =
        parseInt(
            document.getElementById("stockQuantity")?.value,
            10
        ) || 0;

    if (!productId || productId <= 0) {
        showFailAlert("خطا", "محصول نامعتبر است.");
        return;
    }

    if (stock <= 0) {
        showFailAlert("خطا", "این محصول در حال حاضر موجود نیست.");
        return;
    }

    // قبل از ارسال، مقدار نهایی را اصلاح و در UI نمایش بده
    const qty =
        clampQty(qtyElement.value, stock);

    qtyElement.value = qty;

    updatePrice();

    if (addButton) {
        addButton.disabled = true;
    }

    try {
        await addProductToBasket(productId, qty);
    }
    finally {

        if (addButton) {
            addButton.disabled = false;
        }
    }
}


async function RemoveBasketItem(id) {

    if (!id || id <= 0) {
        return;
    }

    const token =
        getAntiForgeryToken();

    if (!token) {
        showFailAlert("خطا", "توکن امنیتی یافت نشد.");
        return;
    }

    try {

        const response =
            await fetch("/Order/RemoveBasketItem", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "RequestVerificationToken": token,
                    "X-Requested-With": "XMLHttpRequest"
                },

                body: JSON.stringify({
                    basketItemId: id
                })
            });

        if (response.status === 401) {
            showFailAlert(
                "نیاز به ورود",
                "ابتدا وارد حساب کاربری خود شوید."
            );
            return;
        }

        if (response.status === 403) {
            showFailAlert(
                "دسترسی غیرمجاز",
                "شما اجازه انجام این عملیات را ندارید."
            );
            return;
        }

        const data =
            await parseResponse(response);

        if (!data.res) {
            showFailAlert(
                "خطا",
                data.msg || "حذف محصول انجام نشد."
            );
            return;
        }

        const row =
            document.getElementById("Basket_" + id);

        if (row) {
            row.remove();
        }

        // سبد خالی شد: صفحه را رفرش کن تا حالت «سبد خالی» نمایش داده شود
        if (!document.querySelector(".cart-row")) {
            location.reload();
            return;
        }

        refreshCartTotals();

        await updateCartBadge();

        showSuccessAlert(
            "",
            data.msg || "محصول حذف شد."
        );

    }
    catch (error) {

        console.error("RemoveBasketItem Error:", error);

        showFailAlert(
            "خطا",
            error?.msg || "حذف محصول انجام نشد."
        );
    }
}


/* =========================================================
   BASKET - UPDATE QTY
========================================================= */

// دکمه + را در سقف موجودی غیرفعال می‌کند
function syncQtyButtons(row) {

    const qtyEl =
        row.querySelector(".qty-value");

    if (!qtyEl) {
        return;
    }

    const qty =
        parseInt(qtyEl.textContent, 10) || 1;

    const max =
        Number(row.dataset.max) || 0;

    const plus =
        row.querySelector(".qty-plus");

    if (plus) {
        plus.disabled = qty >= max;
    }
}


async function ChangeBasketQty(id, delta) {

    const row =
        document.getElementById("Basket_" + id);

    if (!row) {
        return;
    }

    const qtyEl =
        row.querySelector(".qty-value");

    const current =
        parseInt(qtyEl.textContent, 10) || 1;

    const next =
        current + delta;

    // کمتر از ۱ یعنی حذف آیتم
    if (next < 1) {

        const confirmResult =
            await Swal.fire({
                title: "حذف کالا",
                text: "این کالا از سبد خرید حذف شود؟",
                icon: "question",
                showCancelButton: true,
                confirmButtonText: "بله، حذف شود",
                cancelButtonText: "انصراف"
            });

        if (confirmResult.isConfirmed) {
            await RemoveBasketItem(id);
        }

        return;
    }

    const token =
        getAntiForgeryToken();

    if (!token) {
        showFailAlert("خطا", "توکن امنیتی یافت نشد.");
        return;
    }

    const buttons =
        row.querySelectorAll(".quantity-btn");

    buttons.forEach(b => b.disabled = true);

    try {

        const response =
            await fetch("/Order/UpdateBasketItemQty", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "RequestVerificationToken": token,
                    "X-Requested-With": "XMLHttpRequest"
                },

                body: JSON.stringify({
                    basketItemId: id,
                    qty: next
                })
            });

        if (response.status === 401) {
            showFailAlert(
                "نیاز به ورود",
                "ابتدا وارد حساب کاربری خود شوید."
            );
            return;
        }

        if (response.status === 403) {
            showFailAlert(
                "دسترسی غیرمجاز",
                "شما اجازه انجام این عملیات را ندارید."
            );
            return;
        }

        const data =
            await parseResponse(response);

        if (!data.res) {
            showFailAlert(
                "خطا",
                data.msg || "تغییر تعداد انجام نشد."
            );
            return;
        }

        // ---- UI را از پاسخ سرور به‌روز کن ----
        qtyEl.textContent = data.qty;

        row.dataset.unitPrice = Math.round(data.unitPrice);
        row.dataset.max = data.maxQty;

        const unitEl =
            row.querySelector(".unit-price");

        if (unitEl) {
            unitEl.textContent = formatCartNumber(data.unitPrice);
        }

        row.querySelector(".row-total").textContent =
            formatCartNumber(data.lineTotal);

        const grandEl =
            document.getElementById("cartGrandTotal");

        if (grandEl) {
            grandEl.textContent = formatCartNumber(data.basketTotal);
        }

        const qtyTotalEl =
            document.getElementById("cartTotalQty");

        if (qtyTotalEl) {
            qtyTotalEl.textContent = data.basketCount;
        }

        await updateCartBadge();

    }
    catch (error) {

        console.error("ChangeBasketQty Error:", error);

        // اگر موجودی کمتر شده، سقف و تعداد را با سرور هماهنگ کن
        if (error && typeof error.maxQty === "number") {

            row.dataset.max = error.maxQty;

            if (typeof error.qty === "number" && error.qty > 0) {
                qtyEl.textContent = error.qty;
            }
        }

        showFailAlert(
            "خطا",
            error?.msg || "تغییر تعداد انجام نشد."
        );

    }
    finally {

        buttons.forEach(b => b.disabled = false);

        syncQtyButtons(row);
    }
}


// جمع‌ها را از روی DOM بازمحاسبه می‌کند (بعد از حذف آیتم)
function refreshCartTotals() {

    let grand = 0;
    let qty = 0;

    document
        .querySelectorAll(".cart-row")
        .forEach(row => {

            const unit =
                Number(row.dataset.unitPrice);

            const q =
                parseInt(row.querySelector(".qty-value").textContent, 10);

            grand += unit * q;
            qty += q;
        });

    const grandEl =
        document.getElementById("cartGrandTotal");

    if (grandEl) {
        grandEl.textContent = formatCartNumber(grand);
    }

    const qtyEl =
        document.getElementById("cartTotalQty");

    if (qtyEl) {
        qtyEl.textContent = qty;
    }
}


function initializeBasketRows() {

    document
        .querySelectorAll(".cart-row")
        .forEach(syncQtyButtons);
}


/* =========================================================
   CHECKOUT
========================================================= */


function validateCheckOutForm() {

    const addressElement =
        document.getElementById("address");

    const mobileElement =
        document.getElementById("mobile");

    const cardElement =
        document.getElementById("payerCardLastFour");

    const trackingElement =
        document.getElementById("bankTrackingCode");

    const receiptElement =
        document.getElementById("receipt");

    if (
        !addressElement ||
        !mobileElement ||
        !cardElement ||
        !trackingElement ||
        !receiptElement
    ) {
        return false;
    }

    const address = addressElement.value.trim();

    const mobile = mobileElement.value.trim();

    const cardLastFour = cardElement.value.trim();

    const trackingCode = trackingElement.value.trim();

    const receipt = receiptElement.files[0];

    // Address
    if (!address || address.length < 10 || address.length > 500) {

        showFailAlert(
            "خطا",
            "آدرس باید بین ۱۰ تا ۵۰۰ کاراکتر باشد."
        );

        return false;
    }

    // Mobile
    if (!/^09[0-9]{9}$/.test(mobile)) {

        showFailAlert(
            "خطا",
            "شماره موبایل وارد شده معتبر نیست."
        );

        return false;
    }

    // Card Last Four
    if (!/^[0-9]{4}$/.test(cardLastFour)) {

        showFailAlert(
            "خطا",
            "چهار رقم آخر کارت باید دقیقاً ۴ رقم باشد."
        );

        return false;
    }

    // Tracking Code
    if (!/^[0-9]{4,100}$/.test(trackingCode)) {

        showFailAlert(
            "خطا",
            "کد پیگیری بانکی باید حداقل ۴ رقم باشد."
        );

        return false;
    }

    // Receipt
    const fileValidation =
        getFileValidationResult(receipt);

    if (!fileValidation.valid) {

        showFailAlert(
            "خطا",
            fileValidation.message
        );

        receiptElement.value = "";

        return false;
    }

    return true;
}


/* =========================================================
   RESUBMIT RECEIPT
========================================================= */

function initializeResubmitReceiptForms() {

    const forms =
        document.querySelectorAll(".resubmit-form");

    if (!forms.length) {
        return;
    }

    forms.forEach(form => {

        const fileInput =
            form.querySelector(
                'input[type="file"][name="Receipt"]'
            );

        const fileLabel =
            form.querySelector(".receipt-file-text strong");

        const fileDescription =
            form.querySelector(".receipt-file-text small");

        if (!fileInput) {
            return;
        }

        fileInput.addEventListener("change", function () {

            const file =
                this.files?.[0];

            if (!file) {
                return;
            }

            const validation =
                getFileValidationResult(file);

            if (!validation.valid) {

                showFailAlert("فایل نامعتبر", validation.message);

                this.value = "";

                return;
            }

            if (fileLabel) {
                fileLabel.textContent = file.name;
            }

            if (fileDescription) {

                const sizeInMb =
                    (file.size / (1024 * 1024)).toFixed(2);

                fileDescription.textContent =
                    `${sizeInMb} MB`;
            }
        });

        form.addEventListener("submit", function (event) {

            const file =
                fileInput.files?.[0];

            const validation =
                getFileValidationResult(file);

            if (!validation.valid) {

                event.preventDefault();

                showFailAlert("خطا", validation.message);
            }
        });

    });
}


/* =========================================================
   CART BADGE
========================================================= */

async function updateCartBadge() {

    try {

        const response =
            await fetch("/Order/GetBasketCount", {
                method: "GET",

                headers: {
                    "X-Requested-With": "XMLHttpRequest"
                }
            });

        if (
            response.status === 401 ||
            response.status === 403
        ) {
            return;
        }

        if (!response.ok) {
            return;
        }

        const count =
            await response.json();

        const desktopBadge =
            document.getElementById("cart-badge-desktop");

        const mobileBadge =
            document.getElementById("cart-badge-mobile");

        if (desktopBadge) {
            desktopBadge.textContent = count;
            desktopBadge.setAttribute("data-count", count);
        }

        if (mobileBadge) {
            mobileBadge.textContent = count;
            mobileBadge.setAttribute("data-count", count);
        }

    }
    catch (error) {

        console.error("Cart Badge Error:", error);
    }
}


/* =========================================================
   COMMENTS
========================================================= */

async function addComment() {

    const productIdElement =
        document.getElementById("productId");

    const commentTextElement =
        document.getElementById("commentText");

    if (!productIdElement || !commentTextElement) {
        return;
    }

    const productId =
        Number(productIdElement.value);

    const commentText =
        commentTextElement.value.trim();

    const token =
        getAntiForgeryToken();

    if (!productId || productId <= 0) {
        showFailAlert("خطا", "محصول نامعتبر است.");
        return;
    }

    if (!commentText) {
        showFailAlert("خطا", "متن نظر نمی‌تواند خالی باشد.");
        return;
    }

    if (commentText.length > 500) {
        showFailAlert("خطا", "متن نظر نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد.");
        return;
    }

    if (!token) {
        showFailAlert("خطا", "توکن امنیتی یافت نشد.");
        return;
    }

    try {

        const response =
            await fetch("/Product/AddProductComment", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "RequestVerificationToken": token,
                    "X-Requested-With": "XMLHttpRequest"
                },

                body: JSON.stringify({
                    productId: productId,
                    text: commentText
                })
            });

        if (response.status === 401) {

            let message =
                "لطفاً ابتدا وارد حساب کاربری شوید.";

            try {

                const errorData =
                    await response.json();

                if (errorData.msg) {
                    message = errorData.msg;
                }

            }
            catch {
                // پیام پیش‌فرض باقی می‌ماند
            }

            showFailAlert("نیاز به ورود", message);

            return;
        }

        if (response.status === 403) {
            showFailAlert(
                "دسترسی غیرمجاز",
                "شما اجازه انجام این عملیات را ندارید."
            );
            return;
        }

        const data =
            await parseResponse(response);

        if (!data.res) {
            showFailAlert(
                "خطا",
                data.msg || "ثبت نظر انجام نشد."
            );
            return;
        }

        showSuccessAlert(
            "",
            data.msg || "نظر شما با موفقیت ثبت شد."
        );

        setTimeout(() => location.reload(), 800);

    }
    catch (error) {

        console.error("AddComment Error:", error);

        showFailAlert(
            "خطا",
            error?.msg || "خطای غیرمنتظره‌ای رخ داد."
        );
    }
}


/* =========================================================
   LOGIN ERROR
========================================================= */

function showLoginError() {

    const loginErrorDiv =
        document.getElementById("loginError");

    if (!loginErrorDiv) {
        return;
    }

    const errorMessage =
        loginErrorDiv.dataset.error;

    if (!errorMessage || !errorMessage.trim()) {
        return;
    }

    Swal.fire({
        icon: "error",
        title: "خطا",
        text: errorMessage,
        confirmButtonText: "باشه"
    });
}


/* =========================================================
   SWEET ALERT
========================================================= */

function showSuccessAlert(
    title = "",
    text = "عملیات با موفقیت انجام شد."
) {

    Swal.fire({
        title: title,
        text: text,
        icon: "success",
        showConfirmButton: false,
        timer: 1200
    });
}


function showFailAlert(
    title = "خطا",
    text = "عملیات ناموفق بود."
) {

    Swal.fire({
        title: title,
        text: text,
        icon: "error",
        confirmButtonText: "باشه"
    });
}


/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    initializeQuantityInput();

    initializeProductCards();

    initializeFavoriteButtons();

    initializePasswordToggle();

    initializeProductModal();

    initializeResubmitReceiptForms();

    initializeBasketRows();

    showLoginError();

    updateCartBadge();

});
