/* =========================================================
   ADMIN UI HELPERS
   ========================================================= */

(function () {
    'use strict';

    function normalizeText(value) {
        return String(value || '')
            .replace(/[۰-۹]/g, function (digit) {
                return '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit);
            })
            .replace(/[٠-٩]/g, function (digit) {
                return '٠١٢٣٤٥٦٧٨٩'.indexOf(digit);
            })
            .replace(/ي/g, 'ی')
            .replace(/ك/g, 'ک')
            .replace(/[‌‏‎]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
    }

    window.normalizeAdminText = normalizeText;
})();


/* =========================================================
   ANTI FORGERY
   ========================================================= */

function getAntiForgeryToken() {
    const token = document.querySelector(
        'input[name="__RequestVerificationToken"]'
    );

    return token ? token.value : null;
}


/* =========================================================
   API RESPONSE
   ========================================================= */

async function handleApiResponse(response) {
    const contentType = response.headers.get('content-type') || '';

    if (!contentType.includes('application/json')) {
        throw new Error('پاسخ نامعتبر از سرور دریافت شد.');
    }

    const data = await response.json();

    if (!response.ok || !data.res) {
        throw new Error(data.msg || 'عملیات انجام نشد.');
    }

    return data;
}


/* =========================================================
   SWEET ALERT
   ========================================================= */

const adminSwalBase = {
    confirmButtonText: 'تأیید',
    cancelButtonText: 'انصراف',
    reverseButtons: true,
    customClass: {
        popup: 'admin-swal-popup',
        title: 'admin-swal-title',
        htmlContainer: 'admin-swal-text',
        confirmButton: 'admin-swal-confirm',
        cancelButton: 'admin-swal-cancel'
    },
    buttonsStyling: true
};

function showSuccessAlert(
    title = 'موفق',
    text = 'عملیات با موفقیت انجام شد.'
) {
    return Swal.fire({
        ...adminSwalBase,
        title: title,
        text: text,
        icon: 'success'
    });
}

function showFailAlert(
    title = 'خطا',
    text = 'عملیات ناموفق بود.'
) {
    return Swal.fire({
        ...adminSwalBase,
        title: title,
        text: text,
        icon: 'error'
    });
}

function showSuccessToast(text = 'عملیات با موفقیت انجام شد.') {
    return Swal.fire({
        toast: true,
        position: 'top-start',
        icon: 'success',
        title: text,
        showConfirmButton: false,
        timer: 2800,
        timerProgressBar: true,
        customClass: { popup: 'admin-toast' }
    });
}

function showErrorToast(text = 'عملیات ناموفق بود.') {
    return Swal.fire({
        toast: true,
        position: 'top-start',
        icon: 'error',
        title: text,
        showConfirmButton: false,
        timer: 3500,
        timerProgressBar: true,
        customClass: { popup: 'admin-toast' }
    });
}


/* =========================================================
   ORDER ACTIONS (approve / reject / ship)

   Markup (preferred, no inline JS):
     <button type="button"
             data-order-action="approve|reject|ship"
             data-order-id="@item.AdminOrderId">

   The global ApprovePayment / RejectPayment / ShipOrder
   functions are kept for pages that still use onclick="...".
   ========================================================= */

function isValidId(id) {
    return Number.isInteger(id) && id > 0;
}

/* Returns the id as a number, or null (and shows an error) if unusable */
function requireOrderContext(basketId) {
    const id = Number(basketId);

    if (!isValidId(id)) {
        showFailAlert('خطا', 'شناسه سفارش نامعتبر است.');
        return null;
    }

    const token = getAntiForgeryToken();

    if (!token) {
        showFailAlert('خطا', 'توکن امنیتی پیدا نشد.');
        return null;
    }

    return { id: id, token: token };
}

async function ApprovePayment(basketId) {
    const ctx = requireOrderContext(basketId);

    if (!ctx) {
        return;
    }

    const result = await Swal.fire({
        ...adminSwalBase,
        title: 'تأیید پرداخت',
        text: 'آیا از تأیید پرداخت این سفارش مطمئن هستید؟',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'بله، تأیید کن',
        cancelButtonText: 'انصراف',
        focusCancel: true
    });

    if (!result.isConfirmed) {
        return;
    }

    try {
        const response = await fetch(
            `/Orders/ApprovePayment?id=${encodeURIComponent(ctx.id)}`,
            {
                method: 'POST',
                headers: {
                    'RequestVerificationToken': ctx.token,
                    'X-Requested-With': 'XMLHttpRequest'
                }
            }
        );

        const data = await handleApiResponse(response);

        await showSuccessAlert('پرداخت تأیید شد', data.msg);
        window.location.reload();
    }
    catch (error) {
        console.error(error);

        showFailAlert(
            'خطا',
            error.message || 'تأیید پرداخت انجام نشد.'
        );
    }
}

async function RejectPayment(basketId) {
    const ctx = requireOrderContext(basketId);

    if (!ctx) {
        return;
    }

    const result = await Swal.fire({
        ...adminSwalBase,
        title: 'رد پرداخت',
        input: 'textarea',
        inputLabel: 'دلیل رد پرداخت',
        inputPlaceholder: 'دلیل رد پرداخت را وارد کنید...',
        inputAttributes: {
            maxlength: '500'
        },
        showCancelButton: true,
        confirmButtonText: 'رد پرداخت',
        cancelButtonText: 'انصراف',
        focusCancel: true,
        inputValidator: (value) => {
            if (!value || !value.trim()) {
                return 'وارد کردن دلیل رد پرداخت الزامی است.';
            }

            if (value.trim().length > 500) {
                return 'دلیل رد پرداخت نمی‌تواند بیشتر از ۵۰۰ کاراکتر باشد.';
            }

            return undefined;
        }
    });

    if (!result.isConfirmed) {
        return;
    }

    const reason = result.value.trim();

    try {
        const response = await fetch(
            '/Orders/RejectPayment',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'RequestVerificationToken': ctx.token,
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify({
                    basketId: ctx.id,
                    reason: reason
                })
            }
        );

        const data = await handleApiResponse(response);

        await showSuccessAlert('پرداخت رد شد', data.msg);
        window.location.reload();
    }
    catch (error) {
        console.error(error);

        showFailAlert(
            'خطا',
            error.message || 'رد پرداخت انجام نشد.'
        );
    }
}

async function ShipOrder(basketId) {
    const ctx = requireOrderContext(basketId);

    if (!ctx) {
        return;
    }

    const result = await Swal.fire({
        ...adminSwalBase,
        title: 'ارسال سفارش',
        text: 'آیا مطمئن هستید که این سفارش ارسال شده است؟',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'بله، ارسال شد',
        cancelButtonText: 'انصراف',
        focusCancel: true
    });

    if (!result.isConfirmed) {
        return;
    }

    try {
        const response = await fetch(
            `/Orders/ShipOrder?id=${encodeURIComponent(ctx.id)}`,
            {
                method: 'POST',
                headers: {
                    'RequestVerificationToken': ctx.token,
                    'X-Requested-With': 'XMLHttpRequest'
                }
            }
        );

        const data = await handleApiResponse(response);

        await showSuccessAlert('سفارش ارسال شد', data.msg);
        window.location.reload();
    }
    catch (error) {
        console.error(error);

        showFailAlert(
            'خطا',
            error.message || 'ارسال سفارش انجام نشد.'
        );
    }
}

/* Delegated handler for data-order-action buttons */
document.addEventListener('click', function (event) {
    const button = event.target.closest('[data-order-action]');

    if (!button || button.disabled) {
        return;
    }

    const id = button.getAttribute('data-order-id');

    switch (button.getAttribute('data-order-action')) {
        case 'approve':
            ApprovePayment(id);
            break;
        case 'reject':
            RejectPayment(id);
            break;
        case 'ship':
            ShipOrder(id);
            break;
    }
});


/* =========================================================
   DELETE CONFIRMATION
   <form class="delete-confirm-form" data-item-name="...">
   ========================================================= */

document.addEventListener('submit', async function (event) {
    const form = event.target.closest('.delete-confirm-form');

    if (!form) {
        return;
    }

    event.preventDefault();

    const itemName = form.dataset.itemName || 'این مورد';

    const result = await Swal.fire({
        ...adminSwalBase,
        title: 'حذف مورد',
        text: `آیا از حذف «${itemName}» مطمئن هستید؟ این عملیات قابل بازگشت نیست.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'بله، حذف کن',
        cancelButtonText: 'انصراف',
        focusCancel: true
    });

    if (!result.isConfirmed) {
        return;
    }

    const submitButton = form.querySelector('button[type="submit"]');

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fa fa-spinner fa-spin"></i>';
    }

    /* form.submit() does not re-fire the submit event, so there is no loop */
    form.submit();
});


/* =========================================================
   SHOW RECEIPT
   ========================================================= */

function showReceipt(receiptUrl) {
    if (!receiptUrl) {
        showFailAlert('خطا', 'آدرس رسید موجود نیست.');
        return;
    }

    Swal.fire({
        ...adminSwalBase,
        title: 'رسید پرداخت',
        imageUrl: receiptUrl,
        imageAlt: 'رسید پرداخت',
        width: 'min(900px, 95vw)',
        showConfirmButton: false,
        showCloseButton: true,
        allowOutsideClick: true,
        allowEscapeKey: true,
        customClass: {
            popup: 'receipt-swal-popup',
            image: 'receipt-swal-image',
            title: 'admin-swal-title'
        }
    });
}


/* =========================================================
   PASSWORD TOGGLE
   ========================================================= */

document.addEventListener('click', function (event) {
    const button = event.target.closest('[data-password-toggle]');

    if (!button) {
        return;
    }

    const inputId = button.getAttribute('data-password-toggle');
    const input = document.getElementById(inputId);

    if (!input) {
        return;
    }

    const icon = button.querySelector('i');
    const shouldShow = input.type === 'password';

    input.type = shouldShow ? 'text' : 'password';

    if (icon) {
        icon.classList.toggle('fa-eye', !shouldShow);
        icon.classList.toggle('fa-eye-slash', shouldShow);
    }

    const label = shouldShow ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور';

    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
});


/* =========================================================
   LIST FILTER (generic, client-side)

   <section data-filter-scope>
     <input data-filter-input>
     <button data-filter-clear>
     <span data-filter-count></span>
     <span data-filter-status class="admin-vh" aria-live="polite">
     <tr data-filter-row data-search="text to match">
     <tr data-filter-empty class="d-none">
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-filter-scope]').forEach(function (scope) {
        const input = scope.querySelector('[data-filter-input]');
        const clearButton = scope.querySelector('[data-filter-clear]');
        const rows = Array.from(scope.querySelectorAll('[data-filter-row]'));
        const emptyState = scope.querySelector('[data-filter-empty]');
        const countElement = scope.querySelector('[data-filter-count]');
        const statusElement = scope.querySelector('[data-filter-status]');

        if (!input || !rows.length) {
            return;
        }

        /* Normalise each row's text once, not on every keystroke */
        const index = rows.map(function (row) {
            return window.normalizeAdminText(
                row.getAttribute('data-search') || row.textContent
            );
        });

        let timer = 0;

        function apply() {
            const query = window.normalizeAdminText(input.value);
            let visible = 0;

            rows.forEach(function (row, i) {
                const matched = !query || index[i].includes(query);

                row.classList.toggle('d-none', !matched);

                if (matched) {
                    visible++;
                }
            });

            if (emptyState) {
                emptyState.classList.toggle('d-none', visible !== 0);
            }

            if (countElement) {
                countElement.textContent = visible;
            }

            if (statusElement) {
                statusElement.textContent = visible === 0
                    ? 'نتیجه‌ای پیدا نشد'
                    : visible + ' مورد پیدا شد';
            }

            if (clearButton) {
                const hasValue = input.value.length > 0;

                /* is-visible: .search-clear, visible: .product-search-clear */
                clearButton.classList.toggle('is-visible', hasValue);
                clearButton.classList.toggle('visible', hasValue);
                clearButton.tabIndex = hasValue ? 0 : -1;
            }
        }

        input.addEventListener('input', function () {
            window.clearTimeout(timer);
            timer = window.setTimeout(apply, 90);
        });

        input.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
                /* never submit an enclosing form just for filtering */
                event.preventDefault();
            }
            else if (event.key === 'Escape' && input.value) {
                input.value = '';
                apply();
            }
        });

        if (clearButton) {
            clearButton.addEventListener('click', function () {
                input.value = '';
                apply();
                input.focus();
            });
        }

        apply();
    });
});


/* =========================================================
   TABLE ACCESSIBILITY

   Stacked tables use display:block/grid, which makes some
   browsers drop the table semantics. Restore them with ARIA.
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('table.table-stack').forEach(function (table) {
        table.setAttribute('role', 'table');

        table.querySelectorAll('thead, tbody').forEach(function (group) {
            group.setAttribute('role', 'rowgroup');
        });

        table.querySelectorAll('tr').forEach(function (row) {
            row.setAttribute('role', 'row');
        });

        table.querySelectorAll('th').forEach(function (cell) {
            cell.setAttribute('role', 'columnheader');
        });

        table.querySelectorAll('td').forEach(function (cell) {
            cell.setAttribute('role', 'cell');
        });
    });
});


/* =========================================================
   FORM SUBMIT FEEDBACK
   <form data-show-loading> ... <button type="submit">
   ========================================================= */

document.addEventListener('submit', function (event) {
    const form = event.target.closest('form[data-show-loading]');

    if (!form || event.defaultPrevented) {
        return;
    }

    const button = form.querySelector('[type="submit"]');

    if (!button || button.disabled) {
        return;
    }

    button.dataset.originalHtml = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '<i class="fa fa-spinner fa-spin"></i> در حال پردازش...';
});

/* Back/forward cache restores the page with the button still disabled */
window.addEventListener('pageshow', function (event) {
    if (!event.persisted) {
        return;
    }

    document
        .querySelectorAll('form[data-show-loading] [type="submit"][data-original-html]')
        .forEach(function (button) {
            button.innerHTML = button.dataset.originalHtml;
            button.disabled = false;
        });
});


/* =========================================================
   REFRESH PAGE
   ========================================================= */

function refreshPage() {
    window.location.reload();
}


/* =========================================================
   MOBILE NAVIGATION DRAWER

   Works with _AdminLayout.cshtml:
     [data-nav-toggle]  hamburger button (aria-controls = sidebar id)
     [data-nav-close]   close button and backdrop
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {
    const toggle = document.querySelector('[data-nav-toggle]');
    const sidebar = document.getElementById('adminSidebar');

    if (!toggle || !sidebar) {
        return;
    }

    const desktop = window.matchMedia('(min-width: 992px)');
    const body = document.body;

    function isOpen() {
        return body.classList.contains('nav-open');
    }

    function focusables() {
        return Array.from(sidebar.querySelectorAll('a[href], button:not([disabled])'))
            .filter(function (el) { return el.offsetParent !== null; });
    }

    function setOpen(open, restoreFocus) {
        body.classList.toggle('nav-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');

        if (open) {
            const items = focusables();

            if (items.length) {
                /* wait one frame: the drawer is still visibility:hidden until the class applies */
                window.requestAnimationFrame(function () { items[0].focus(); });
            }
        }
        else if (restoreFocus) {
            toggle.focus();
        }
    }

    toggle.addEventListener('click', function () {
        setOpen(!isOpen(), false);
    });

    document.addEventListener('click', function (event) {
        if (!isOpen()) {
            return;
        }

        if (event.target.closest('[data-nav-close]')) {
            setOpen(false, true);
        }
        else if (event.target.closest('#adminSidebar a')) {
            setOpen(false, false);
        }
    });

    document.addEventListener('keydown', function (event) {
        if (!isOpen()) {
            return;
        }

        if (event.key === 'Escape') {
            setOpen(false, true);
            return;
        }

        /* keep Tab inside the open drawer */
        if (event.key === 'Tab') {
            const items = focusables();

            if (!items.length) {
                return;
            }

            const first = items[0];
            const last = items[items.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            }
            else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    /* Rotating a tablet / resizing to desktop must not leave the page scroll-locked */
    function onBreakpoint(event) {
        if (event.matches && isOpen()) {
            setOpen(false, false);
        }
    }

    if (desktop.addEventListener) {
        desktop.addEventListener('change', onBreakpoint);
    }
    else {
        desktop.addListener(onBreakpoint);
    }
});