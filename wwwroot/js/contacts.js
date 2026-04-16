/* wwwroot/js/contacts.js — Classic Escapes Portal Contacts */
const { useState, useEffect, useRef } = React;

// ── API helper ─────────────────────────────────────────────────────────────
function apiFetch(path, options) {
    options = options || {};
    return fetch('/auth/token')
        .then(function (r) { return r.json(); })
        .then(function (res) {
            return fetch(window.__PORTAL__.apiBase + path, Object.assign({}, options, {
                headers: Object.assign({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + res.token }, options.headers || {})
            }));
        })
        .then(function (r) {
            if (!r.ok) return r.text().then(function (t) { throw new Error('HTTP ' + r.status + ': ' + t); });
            if (r.status === 204) return null;
            return r.json();
        });
}

function initials(first, last) {
    return ((first || '').charAt(0) + (last || '').charAt(0)).toUpperCase() || '?';
}

// ── Spinner ────────────────────────────────────────────────────────────────
function Spinner(props) {
    var size = props.size || 18, color = props.color || '#6B5B45';
    return React.createElement('div', { className: 'animate-spin', style: { width: size, height: size, border: '2px solid ' + color + '20', borderTopColor: color, borderRadius: '50%' } });
}

// ── Toast ──────────────────────────────────────────────────────────────────
function Toast(props) {
    useEffect(function () {
        var t = setTimeout(props.onClose, 3000);
        return function () { clearTimeout(t); };
    }, []);
    var colors = { success: '#3D5C3D', error: '#8B4040', info: '#6B5B45' };
    var c = colors[props.type] || colors.info;
    return React.createElement('div', {
        className: 'animate-up', style: {
            position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 18px', background: '#FFFFFF',
            border: '1px solid #EDE8E0', borderLeft: '3px solid ' + c,
            borderRadius: 2, boxShadow: '0 4px 20px rgba(44,37,25,.12)',
            fontSize: 13, color: '#2D2519', maxWidth: 300,
        }
    },
        React.createElement('span', null, props.message)
    );
}

// ── Field component ────────────────────────────────────────────────────────
function Field(props) {
    return React.createElement('div', { style: props.style || {} },
        React.createElement('label', { style: { display: 'block', fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 6 } }, props.label),
        React.createElement('input', {
            type: props.type || 'text',
            value: props.value,
            onChange: function (e) { props.onChange(e.target.value); },
            className: 'inp',
        })
    );
}

// ── Contact Modal ──────────────────────────────────────────────────────────
function ContactModal(props) {
    var contact = props.contact;
    var isEdit = !!(contact && contact.id);

    var [form, setForm] = useState({
        firstname: (contact && contact.firstname) || '',
        lastname: (contact && contact.lastname) || '',
        emailaddress1: (contact && contact.emailaddress1) || '',
        telephone1: (contact && contact.telephone1) || '',
    });
    var [saving, setSaving] = useState(false);
    var [error, setError] = useState(null);

    function set(k) { return function (v) { setForm(function (f) { var n = Object.assign({}, f); n[k] = v; return n; }); }; }

    function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        setError(null);
        var path = isEdit ? '/api/data/contact/' + contact.id : '/api/data/contact';
        var method = isEdit ? 'PUT' : 'POST';
        apiFetch(path, { method: method, body: JSON.stringify(form) })
            .then(function () { props.onSaved(isEdit ? 'Contact updated.' : 'Contact created.'); })
            .catch(function (err) { setError(err.message); setSaving(false); });
    }

    return React.createElement('div', {
        style: { position: 'fixed', inset: 0, zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(44,37,25,.5)', backdropFilter: 'blur(3px)' },
        onClick: function (e) { if (e.target === e.currentTarget) props.onClose(); }
    },
        React.createElement('div', { className: 'animate-up', style: { width: '100%', maxWidth: 500, background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, padding: 36, boxShadow: '0 8px 40px rgba(44,37,25,.15)' } },

            // Header
            React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 } },
                React.createElement('h2', { className: 'serif', style: { fontSize: 20, fontWeight: 600, color: '#2D2519', margin: 0 } },
                    isEdit ? 'Edit Contact' : 'New Contact'
                ),
                React.createElement('button', { onClick: props.onClose, style: { background: 'none', border: 'none', color: '#BDB0A0', cursor: 'pointer', padding: 4, fontSize: 20, lineHeight: 1 } }, '×')
            ),
            React.createElement('hr', { style: { height: 1, background: 'linear-gradient(90deg,#B8922A,#D4A843 30%,transparent)', border: 'none', margin: '0 0 24px' } }),

            error && React.createElement('div', { style: { marginBottom: 16, padding: '10px 14px', background: 'rgba(139,64,64,.06)', border: '1px solid rgba(139,64,64,.15)', borderRadius: 2, color: '#8B4040', fontSize: 13 } }, error),

            React.createElement('form', { onSubmit: handleSubmit },
                React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 } },
                    React.createElement(Field, { label: 'First Name', value: form.firstname, onChange: set('firstname') }),
                    React.createElement(Field, { label: 'Last Name', value: form.lastname, onChange: set('lastname') })
                ),
                React.createElement(Field, { label: 'Email', value: form.emailaddress1, onChange: set('emailaddress1'), type: 'email', style: { marginBottom: 14 } }),
                React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 28 } },
                    React.createElement(Field, { label: 'Phone', value: form.telephone1, onChange: set('telephone1'), type: 'tel' })
                ),
                React.createElement('div', { style: { display: 'flex', gap: 10 } },
                    React.createElement('button', { type: 'submit', disabled: saving, className: 'btn-primary', style: { flex: 1, padding: 12, borderRadius: 2, fontSize: 11, letterSpacing: '.06em' } },
                        saving
                            ? React.createElement('span', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 } }, React.createElement(Spinner, { size: 14, color: '#FAF7F2' }), 'Saving...')
                            : (isEdit ? 'SAVE CHANGES' : 'CREATE CONTACT')
                    ),
                    React.createElement('button', { type: 'button', onClick: props.onClose, className: 'btn-ghost', style: { padding: '12px 20px', borderRadius: 2 } }, 'Cancel')
                )
            )
        )
    );
}

// ── Delete Dialog ──────────────────────────────────────────────────────────
function DeleteDialog(props) {
    var contact = props.contact;
    var [del, setDel] = useState(false);

    function handleDelete() {
        setDel(true);
        apiFetch('/api/data/contact/' + contact.id, { method: 'DELETE' })
            .then(function () { props.onDeleted('Contact deleted.'); })
            .catch(props.onClose);
    }

    return React.createElement('div', { style: { position: 'fixed', inset: 0, zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(44,37,25,.5)', backdropFilter: 'blur(3px)' } },
        React.createElement('div', { className: 'animate-up', style: { width: '100%', maxWidth: 380, background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, padding: 36, textAlign: 'center', boxShadow: '0 8px 40px rgba(44,37,25,.15)' } },
            React.createElement('div', { style: { width: 48, height: 48, borderRadius: 2, background: 'rgba(139,64,64,.08)', border: '1px solid rgba(139,64,64,.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' } },
                React.createElement('svg', { width: 22, height: 22, fill: 'none', viewBox: '0 0 24 24', stroke: '#8B4040', strokeWidth: '1.5' },
                    React.createElement('path', { strokeLinecap: 'round', strokeLinejoin: 'round', d: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16' })
                )
            ),
            React.createElement('h3', { className: 'serif', style: { fontSize: 18, fontWeight: 600, color: '#2D2519', marginBottom: 8 } }, 'Remove Contact'),
            React.createElement('p', { style: { fontSize: 13, color: '#7A6A52', marginBottom: 24, lineHeight: 1.6 } },
                'Remove ', React.createElement('strong', { style: { color: '#2D2519' } }, (contact.firstname || '') + ' ' + (contact.lastname || '')), '? This action cannot be undone.'
            ),
            React.createElement('div', { style: { display: 'flex', gap: 10 } },
                React.createElement('button', { onClick: props.onClose, className: 'btn-ghost', style: { flex: 1, padding: 11, borderRadius: 2, fontSize: 12 } }, 'Cancel'),
                React.createElement('button', { onClick: handleDelete, disabled: del, className: 'btn-danger', style: { flex: 1, padding: 11, borderRadius: 2, fontSize: 12 } },
                    del ? React.createElement('span', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 } }, React.createElement(Spinner, { size: 14, color: '#8B4040' }), 'Removing...') : 'Remove Contact'
                )
            )
        )
    );
}

// ── Pagination ─────────────────────────────────────────────────────────────
function Pagination(props) {
    if (props.totalPages <= 1) return null;
    var pages = [];
    for (var i = Math.max(1, props.page - 2); i <= Math.min(props.totalPages, props.page + 2); i++) pages.push(i);

    function PBtn(p) {
        return React.createElement('button', {
            onClick: function () { !p.disabled && props.onPage(p.n); },
            style: {
                minWidth: 32, height: 32, border: '1px solid', borderRadius: 2,
                borderColor: p.active ? '#6B5B45' : '#DDD6CC',
                background: p.active ? '#6B5B45' : p.disabled ? 'transparent' : '#FFFFFF',
                color: p.active ? '#FAF7F2' : p.disabled ? '#BDB0A0' : '#7A6A52',
                fontWeight: p.active ? 600 : 400,
                fontSize: 13, cursor: p.disabled ? 'default' : 'pointer',
                padding: '0 6px', transition: 'all .15s',
            }
        }, p.label || p.n);
    }

    return React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 24px', borderTop: '1px solid #EDE8E0' } },
        React.createElement('span', { style: { fontSize: 12, color: '#9A8A72' } }, 'Page ' + props.page + ' of ' + props.totalPages),
        React.createElement('div', { style: { display: 'flex', gap: 4 } },
            React.createElement(PBtn, { n: props.page - 1, label: '‹', disabled: props.page <= 1 }),
            pages.map(function (p) { return React.createElement(PBtn, { key: p, n: p, active: p === props.page }); }),
            React.createElement(PBtn, { n: props.page + 1, label: '›', disabled: props.page >= props.totalPages })
        )
    );
}

// ── Main ───────────────────────────────────────────────────────────────────
var PAGE_SIZE = 10;

function Contacts() {
    var [all, setAll] = useState([]);
    var [loading, setLoading] = useState(true);
    var [error, setError] = useState(null);
    var [search, setSearch] = useState('');
    var [page, setPage] = useState(1);
    var [modal, setModal] = useState(null);
    var [deleting, setDeleting] = useState(null);
    var [toast, setToast] = useState(null);

    function load() {
        setLoading(true);
        apiFetch('/api/data/contact?columns=firstname,lastname,emailaddress1,telephone1')
            .then(function (d) { setAll(d || []); setLoading(false); })
            .catch(function (e) { setError(e.message); setLoading(false); });
    }

    useEffect(function () { load(); }, []);

    var filtered = all.filter(function (c) {
        if (!search) return true;
        var s = search.toLowerCase();
        return ((c.firstname || '') + ' ' + (c.lastname || '')).toLowerCase().indexOf(s) > -1
            || (c.emailaddress1 || '').toLowerCase().indexOf(s) > -1;
    });

    var totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    var paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    function showToast(msg) { setToast({ msg: msg }); }

    function handleSaved(msg) {
        setModal(null); setDeleting(null);
        showToast(msg); load();
    }

    return React.createElement('div', null,

        // Toolbar
        React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, gap: 12, flexWrap: 'wrap' } },
            React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                React.createElement('div', { style: { position: 'relative' } },
                    React.createElement('svg', { style: { position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }, width: 14, height: 14, fill: 'none', viewBox: '0 0 24 24', stroke: '#9A8A72', strokeWidth: '1.5' },
                        React.createElement('path', { strokeLinecap: 'round', strokeLinejoin: 'round', d: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' })
                    ),
                    React.createElement('input', {
                        type: 'text', placeholder: 'Search contacts...', value: search,
                        onChange: function (e) { setSearch(e.target.value); setPage(1); },
                        className: 'inp', style: { paddingLeft: 32, width: 240, fontSize: 13 }
                    })
                ),
                search && React.createElement('button', { onClick: function () { setSearch(''); }, className: 'btn-ghost', style: { padding: '8px 14px', borderRadius: 2, fontSize: 12 } }, 'Clear')
            ),
            React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } },
                React.createElement('span', { style: { fontSize: 12, color: '#9A8A72' } }, filtered.length + ' contact' + (filtered.length !== 1 ? 's' : '')),
                React.createElement('button', {
                    onClick: function () { setModal('create'); },
                    className: 'btn-primary',
                    style: { padding: '9px 18px', borderRadius: 2, fontSize: 11, display: 'flex', alignItems: 'center', gap: 6 }
                }, '+ New Contact')
            )
        ),

        // Table card
        React.createElement('div', { style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, overflow: 'hidden', boxShadow: '0 1px 6px rgba(44,37,25,.04)' } },

            loading ? (
                React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 64, gap: 12, color: '#9A8A72', fontSize: 14 } },
                    React.createElement(Spinner), 'Loading contacts...'
                )
            ) : error ? (
                React.createElement('div', { style: { padding: 40, textAlign: 'center' } },
                    React.createElement('p', { style: { color: '#8B4040', fontSize: 14, marginBottom: 12 } }, error),
                    React.createElement('button', { onClick: load, className: 'btn-ghost', style: { padding: '8px 16px', borderRadius: 2, fontSize: 12 } }, 'Retry')
                )
            ) : paged.length === 0 ? (
                React.createElement('div', { style: { padding: 64, textAlign: 'center' } },
                    React.createElement('p', { className: 'serif', style: { fontSize: 18, color: '#9A8A72', marginBottom: 8 } }, search ? 'No results found' : 'No contacts yet'),
                    React.createElement('p', { style: { fontSize: 13, color: '#BDB0A0', marginBottom: 20 } }, search ? 'Try a different search term.' : 'Add your first contact to get started.'),
                    !search && React.createElement('button', { onClick: function () { setModal('create'); }, className: 'btn-primary', style: { padding: '10px 20px', borderRadius: 2, fontSize: 11 } }, '+ New Contact')
                )
            ) : (
                React.createElement('div', null,
                    React.createElement('table', { style: { width: '100%', borderCollapse: 'collapse' } },
                        React.createElement('thead', null,
                            React.createElement('tr', { style: { borderBottom: '1px solid #EDE8E0', background: '#FAF8F5' } },
                                ['Name', 'Email', 'Phone', ''].map(function (h) {
                                    return React.createElement('th', { key: h, style: { textAlign: h === '' ? 'right' : 'left', padding: '11px 20px', fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.08em' } }, h);
                                })
                            )
                        ),
                        React.createElement('tbody', null,
                            paged.map(function (c, i) {
                                return React.createElement('tr', { key: c.id, className: 'trow', style: { borderBottom: '1px solid #F0EDE8', animation: 'slideUp .25s ease-out both', animationDelay: (i * 25) + 'ms' } },
                                    React.createElement('td', { style: { padding: '13px 20px' } },
                                        React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 11 } },
                                            React.createElement('div', { style: { width: 32, height: 32, borderRadius: '50%', background: 'rgba(107,91,69,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, color: '#6B5B45', flexShrink: 0 } },
                                                initials(c.firstname, c.lastname)
                                            ),
                                            React.createElement('p', { style: { fontSize: 13, fontWeight: 500, color: '#2D2519', margin: 0 } }, (c.firstname || '') + ' ' + (c.lastname || ''))
                                        )
                                    ),
                                    React.createElement('td', { style: { padding: '13px 20px' } }, React.createElement('span', { style: { fontSize: 12, color: '#7A6A52' } }, c.emailaddress1 || '—')),
                                    React.createElement('td', { style: { padding: '13px 20px' } }, React.createElement('span', { style: { fontSize: 12, color: '#9A8A72' } }, c.telephone1 || '—')),
                                    React.createElement('td', { style: { padding: '13px 20px', textAlign: 'right' } },
                                        React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8 } },
                                            React.createElement('button', { onClick: function () { setModal(c); }, className: 'btn-ghost', style: { padding: '6px 14px', borderRadius: 2, fontSize: 12 } }, 'Edit'),
                                            React.createElement('button', { onClick: function () { setDeleting(c); }, className: 'btn-danger', style: { padding: '6px 14px', borderRadius: 2, fontSize: 12 } }, 'Remove')
                                        )
                                    )
                                );
                            })
                        )
                    ),
                    React.createElement(Pagination, { page: page, totalPages: totalPages, onPage: setPage })
                )
            )
        ),

        // Modals
        modal && React.createElement(ContactModal, { contact: modal === 'create' ? null : modal, onClose: function () { setModal(null); }, onSaved: handleSaved }),
        deleting && React.createElement(DeleteDialog, { contact: deleting, onClose: function () { setDeleting(null); }, onDeleted: handleSaved }),
        toast && React.createElement(Toast, { message: toast.msg, type: 'success', onClose: function () { setToast(null); } })
    );
}

ReactDOM.createRoot(document.getElementById('contacts-root')).render(React.createElement(Contacts));
