/* wwwroot/js/travellers.js
   Corporate: full CRUD — create, edit, delete, link to CIAM guest account
   CIAM:      view + edit own linked record only — no create, no delete      */

var useState = React.useState, useEffect = React.useEffect;
var isCiam = window.__PORTAL__ ? window.__PORTAL__.isCiam : false;

// ── API ───────────────────────────────────────────────────────────────────
function apiFetch(path, options) {
    options = options || {};
    return fetch('/auth/token')
        .then(function (r) { return r.json(); })
        .then(function (res) {
            return fetch(window.__PORTAL__.apiBase + path, Object.assign({}, options, {
                headers: Object.assign({
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + res.token
                }, options.headers || {})
            }));
        })
        .then(function (r) {
            if (r.status === 204) return null;
            if (!r.ok) return r.text().then(function (t) { throw new Error('HTTP ' + r.status + ': ' + t); });
            return r.json();
        });
}

// ── Shared UI ─────────────────────────────────────────────────────────────
function Spinner() {
    return React.createElement('div', {
        style: { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 0' }
    }, React.createElement('div', {
        style: {
            width: 24, height: 24, border: '2px solid #EDE8E0',
            borderTopColor: '#6B5B45', borderRadius: '50%',
            animation: 'spin 1s linear infinite'
        }
    }));
}

function Toast(p) {
    useEffect(function () { var t = setTimeout(p.onClose, 3500); return function () { clearTimeout(t); }; }, []);
    var c = p.type === 'error' ? '#8B4040' : '#3D5C3D';
    return React.createElement('div', {
        style: {
            position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
            padding: '12px 18px', background: '#FFFFFF',
            border: '1px solid #EDE8E0', borderLeft: '3px solid ' + c,
            borderRadius: 2, boxShadow: '0 4px 20px rgba(44,37,25,.12)',
            fontSize: 13, color: '#2D2519', maxWidth: 340
        }
    }, p.message);
}

var baseInp = {
    width: '100%', padding: '8px 11px', border: '1px solid #EDE8E0',
    borderRadius: 2, fontSize: 13, background: '#FFFFFF',
    fontFamily: 'Inter,sans-serif', boxSizing: 'border-box', color: '#2D2519'
};

function Inp(p) {
    return React.createElement('div', null,
        React.createElement('label', {
            style: {
                display: 'block', fontSize: 10, fontWeight: 600, color: '#9A8A72',
                textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 5
            }
        }, p.label + (p.required ? ' *' : '')),
        p.hint && React.createElement('p', {
            style: { fontSize: 11, color: '#BDB0A0', margin: '-2px 0 6px', lineHeight: 1.5 }
        }, p.hint),
        p.type === 'textarea'
            ? React.createElement('textarea', {
                rows: 2, value: p.value, onChange: p.onChange,
                style: Object.assign({}, baseInp, { resize: 'vertical' })
            })
            : React.createElement('input', {
                type: p.type || 'text', value: p.value,
                onChange: p.onChange, readOnly: p.readOnly,
                style: Object.assign({}, baseInp, p.readOnly ? { background: '#FAF8F5', color: '#9A8A72' } : {})
            })
    );
}

function SecHead(p) {
    return React.createElement('div', { style: { marginBottom: 14 } },
        React.createElement('p', {
            style: {
                fontSize: 10, fontWeight: 700, color: '#9A8A72', textTransform: 'uppercase',
                letterSpacing: '.08em', margin: '0 0 6px'
            }
        }, p.text),
        React.createElement('div', { style: { height: 1, background: 'linear-gradient(90deg,#B8922A,#D4A843 30%,transparent)' } })
    );
}

function Hr() { return React.createElement('div', { style: { height: 1, background: '#EDE8E0', margin: '20px 0' } }); }

function BtnPrimary(p) {
    return React.createElement('button', {
        onClick: p.onClick, disabled: p.disabled,
        style: {
            padding: '9px 24px', background: p.disabled ? '#BDB0A0' : '#6B5B45',
            border: 'none', borderRadius: 2, cursor: p.disabled ? 'default' : 'pointer',
            fontSize: 11, fontWeight: 600, letterSpacing: '.06em',
            color: '#FAF7F2', textTransform: 'uppercase'
        }
    }, p.children);
}

function BtnGhost(p) {
    return React.createElement('button', {
        onClick: p.onClick, disabled: p.disabled,
        style: {
            padding: '9px 20px', background: 'none', border: '1px solid #EDE8E0',
            borderRadius: 2, cursor: 'pointer', fontSize: 12, color: '#6B5B45'
        }
    }, p.children);
}

// ── Form helpers ──────────────────────────────────────────────────────────
function emptyForm() {
    return {
        FirstName: '', LastName: '', Email: '', Phone: '', Nationality: '',
        DateOfBirth: '', PassportNumber: '', PassportExpiry: '', PassportCountry: '',
        Dietary: '', Allergies: '', MedicalNotes: '',
        EmergencyName: '', EmergencyPhone: '', EmergencyRelation: '',
        Notes: '', CiamObjectId: ''
    };
}

function recordToForm(r) {
    if (!r) return emptyForm();
    function d(v) { return v ? new Date(v).toISOString().slice(0, 10) : ''; }
    return {
        FirstName: r.ce_firstname || '',
        LastName: r.ce_lastname || '',
        Email: r.ce_email || '',
        Phone: r.ce_phone || '',
        Nationality: r.ce_nationality || '',
        DateOfBirth: d(r.ce_dateofbirth),
        PassportNumber: r.ce_passportnumber || '',
        PassportExpiry: d(r.ce_passportexpiry),
        PassportCountry: r.ce_passportissuingcountry || '',
        Dietary: r.ce_dietaryrequirements || '',
        Allergies: r.ce_allergies || '',
        MedicalNotes: r.ce_medicalnotes || '',
        EmergencyName: r.ce_emergencycontactname || '',
        EmergencyPhone: r.ce_emergencycontactphone || '',
        EmergencyRelation: r.ce_emergencycontactrelation || '',
        Notes: r.ce_ce_internalnotesnotes || '',
        CiamObjectId: r.ce_ciamobjectid || '',
    };
}

// ── Traveller modal ───────────────────────────────────────────────────────
// Corporate: full form including CIAM link field and internal notes
// CIAM:      personal + passport + health + emergency only — no link, no notes
function TravellerModal(p) {
    var [form, setForm] = useState(function () { return recordToForm(p.traveller); });
    var [saving, setSaving] = useState(false);
    var isEdit = p.traveller && p.traveller.id;

    function upd(k) {
        return function (e) {
            setForm(function (f) { var n = Object.assign({}, f); n[k] = e.target.value; return n; });
        };
    }

    function save() {
        if (!form.FirstName || !form.LastName || !form.Email) return;
        setSaving(true);
        apiFetch(isEdit ? '/api/travellers/' + p.traveller.id : '/api/travellers', {
            method: isEdit ? 'PUT' : 'POST',
            body: JSON.stringify(form)
        })
            .then(function () { setSaving(false); p.onSaved(); })
            .catch(function (e) { setSaving(false); p.onError(e.message); });
    }

    var g2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 };
    var g3 = { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 12 };

    return React.createElement('div', {
        onClick: function (e) { if (e.target === e.currentTarget) p.onClose(); },
        style: {
            position: 'fixed', inset: 0, background: 'rgba(45,37,25,.45)', zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
        }
    },
        React.createElement('div', {
            style: {
                background: '#FAF7F2', borderRadius: 2, width: '100%', maxWidth: 640,
                maxHeight: '92vh', overflow: 'auto', border: '1px solid #EDE8E0',
                boxShadow: '0 8px 40px rgba(44,37,25,.18)'
            }
        },
            // Sticky header
            React.createElement('div', {
                style: {
                    padding: '18px 24px', borderBottom: '1px solid #EDE8E0',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    position: 'sticky', top: 0, background: '#FAF7F2', zIndex: 1
                }
            },
                React.createElement('div', null,
                    React.createElement('h3', {
                        className: 'serif',
                        style: { fontSize: 17, fontWeight: 600, color: '#2D2519', margin: 0 }
                    },
                        isEdit ? 'Edit traveller' : 'New traveller'),
                    React.createElement('p', { style: { fontSize: 12, color: '#9A8A72', margin: '2px 0 0' } },
                        isCiam ? 'Update your personal details' : 'All sections feed into rooming lists and operations exports')
                ),
                React.createElement('button', {
                    onClick: p.onClose,
                    style: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: '#9A8A72' }
                }, '×')
            ),

            // Body
            React.createElement('div', { style: { padding: '20px 24px' } },

                React.createElement(SecHead, { text: 'Personal details' }),
                React.createElement('div', { style: g2 },
                    React.createElement(Inp, { label: 'First name', value: form.FirstName, onChange: upd('FirstName'), required: true }),
                    React.createElement(Inp, { label: 'Last name', value: form.LastName, onChange: upd('LastName'), required: true })
                ),
                React.createElement('div', { style: g2 },
                    React.createElement(Inp, { label: 'Email', type: 'email', value: form.Email, onChange: upd('Email'), required: true }),
                    React.createElement(Inp, { label: 'Phone', type: 'tel', value: form.Phone, onChange: upd('Phone') })
                ),
                React.createElement('div', { style: g2 },
                    React.createElement(Inp, { label: 'Nationality', value: form.Nationality, onChange: upd('Nationality') }),
                    React.createElement(Inp, { label: 'Date of birth', type: 'date', value: form.DateOfBirth, onChange: upd('DateOfBirth') })
                ),

                React.createElement(Hr),
                React.createElement(SecHead, { text: 'Passport' }),
                React.createElement('div', { style: g3 },
                    React.createElement(Inp, { label: 'Passport number', value: form.PassportNumber, onChange: upd('PassportNumber') }),
                    React.createElement(Inp, { label: 'Expiry date', type: 'date', value: form.PassportExpiry, onChange: upd('PassportExpiry') }),
                    React.createElement(Inp, { label: 'Issuing country', value: form.PassportCountry, onChange: upd('PassportCountry') })
                ),

                React.createElement(Hr),
                React.createElement(SecHead, { text: 'Health & dietary' }),
                React.createElement('div', { style: g2 },
                    React.createElement(Inp, { label: 'Dietary requirements', type: 'textarea', value: form.Dietary, onChange: upd('Dietary') }),
                    React.createElement(Inp, { label: 'Allergies', type: 'textarea', value: form.Allergies, onChange: upd('Allergies') })
                ),
                React.createElement('div', { style: { marginBottom: 12 } },
                    React.createElement(Inp, { label: 'Medical notes', type: 'textarea', value: form.MedicalNotes, onChange: upd('MedicalNotes') })
                ),

                React.createElement(Hr),
                React.createElement(SecHead, { text: 'Emergency contact' }),
                React.createElement('div', { style: g3 },
                    React.createElement(Inp, { label: 'Name', value: form.EmergencyName, onChange: upd('EmergencyName') }),
                    React.createElement(Inp, { label: 'Phone', type: 'tel', value: form.EmergencyPhone, onChange: upd('EmergencyPhone') }),
                    React.createElement(Inp, { label: 'Relation', value: form.EmergencyRelation, onChange: upd('EmergencyRelation') })
                ),

                // ── Corporate-only sections ───────────────────────────────
                !isCiam && React.createElement('div', null,
                    React.createElement(Hr),
                    React.createElement(SecHead, { text: 'Internal notes' }),
                    React.createElement(Inp, {
                        label: 'Staff notes (not visible to guest)',
                        type: 'textarea', value: form.Notes, onChange: upd('Notes')
                    }),

                    React.createElement(Hr),
                    React.createElement(SecHead, { text: 'Portal account link' }),
                    React.createElement('div', {
                        style: {
                            background: 'rgba(184,146,42,.06)', border: '1px solid rgba(184,146,42,.2)',
                            borderRadius: 2, padding: '10px 14px', marginBottom: 12, fontSize: 12, color: '#6B5B45'
                        }
                    },
                        'Paste the guest\'s CIAM Object ID to link this record to their portal login. ',
                        'The guest will then be able to view and update their own profile. ',
                        'Find it in Azure portal → CIAM tenant → Users → [guest] → Object ID.'
                    ),
                    React.createElement(Inp, {
                        label: 'CIAM Object ID',
                        value: form.CiamObjectId, onChange: upd('CiamObjectId'),
                        hint: form.CiamObjectId ? 'Linked — guest can access this profile in the portal.' : 'Leave blank to create an unlinked record.'
                    })
                )
            ),

            // Sticky footer
            React.createElement('div', {
                style: {
                    padding: '14px 24px', borderTop: '1px solid #EDE8E0',
                    display: 'flex', justifyContent: 'flex-end', gap: 10,
                    background: '#FAFAF8', position: 'sticky', bottom: 0
                }
            },
                React.createElement(BtnGhost, { onClick: p.onClose, disabled: saving }, 'Cancel'),
                React.createElement(BtnPrimary, { onClick: save, disabled: saving },
                    saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create traveller')
            )
        )
    );
}

// ── Delete confirm ────────────────────────────────────────────────────────
function DeleteModal(p) {
    var [busy, setBusy] = useState(false);
    function confirm() {
        setBusy(true);
        apiFetch('/api/travellers/' + p.traveller.id, { method: 'DELETE' })
            .then(function () { p.onDeleted(); })
            .catch(function (e) { setBusy(false); p.onError(e.message); });
    }
    return React.createElement('div', {
        onClick: function (e) { if (e.target === e.currentTarget) p.onClose(); },
        style: {
            position: 'fixed', inset: 0, background: 'rgba(45,37,25,.45)', zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
        }
    },
        React.createElement('div', {
            style: {
                background: '#FAF7F2', borderRadius: 2, width: '100%', maxWidth: 360,
                border: '1px solid #EDE8E0', boxShadow: '0 8px 40px rgba(44,37,25,.18)', padding: 28
            }
        },
            React.createElement('h3', {
                className: 'serif',
                style: { fontSize: 17, fontWeight: 600, color: '#2D2519', marginBottom: 8 }
            }, 'Delete traveller'),
            React.createElement('p', { style: { fontSize: 13, color: '#6B5B45', marginBottom: 4 } },
                React.createElement('strong', null, p.traveller.ce_fullname || p.traveller.ce_email)),
            React.createElement('p', { style: { fontSize: 12, color: '#9A8A72', marginBottom: 6 } },
                'This cannot be undone.'),
            p.traveller.ce_ciamobjectid && React.createElement('p', {
                style: {
                    fontSize: 12, color: '#8B4040', marginBottom: 20,
                    padding: '8px 10px', background: 'rgba(139,64,64,.06)',
                    border: '1px solid rgba(139,64,64,.15)', borderRadius: 2
                }
            }, 'This record is linked to a guest portal account. Deleting it will remove their access to this profile.'),
            React.createElement('div', { style: { display: 'flex', gap: 10, justifyContent: 'flex-end' } },
                React.createElement(BtnGhost, { onClick: p.onClose, disabled: busy }, 'Cancel'),
                React.createElement('button', {
                    onClick: confirm, disabled: busy,
                    style: {
                        padding: '9px 24px', background: busy ? '#BDB0A0' : '#8B4040',
                        border: 'none', borderRadius: 2, cursor: 'pointer', fontSize: 11,
                        fontWeight: 600, color: '#FAF7F2', textTransform: 'uppercase', letterSpacing: '.06em'
                    }
                },
                    busy ? 'Deleting…' : 'Delete')
            )
        )
    );
}

// ── CIAM: own profile (view + edit only) ─────────────────────────────────
function OwnProfile() {
    var [data, setData] = useState(null);
    var [status, setStatus] = useState('loading'); // loading | found | notlinked | error
    var [modal, setModal] = useState(false);
    var [toast, setToast] = useState(null);

    function load() {
        setStatus('loading');
        apiFetch('/api/travellers/me')
            .then(function (d) {
                if (!d) { setStatus('notlinked'); return; }
                setData(d); setStatus('found');
            })
            .catch(function (e) {
                // 404 = not linked yet — not an error
                if (e.message && e.message.includes('404'))
                    setStatus('notlinked');
                else
                    setStatus('error');
            });
    }
    useEffect(load, []);

    if (status === 'loading') return React.createElement(Spinner);

    var card = {
        background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2,
        padding: '20px 24px', boxShadow: '0 1px 6px rgba(44,37,25,.04)'
    };

    function row(label, val) {
        if (!val) return null;
        return React.createElement('div', {
            key: label,
            style: {
                display: 'flex', justifyContent: 'space-between', padding: '8px 0',
                borderBottom: '1px solid #F5F0EA', fontSize: 13
            }
        },
            React.createElement('span', { style: { color: '#9A8A72', fontWeight: 500, flexShrink: 0, marginRight: 16 } }, label),
            React.createElement('span', { style: { color: '#2D2519', textAlign: 'right' } }, val)
        );
    }

    // Not linked yet
    if (status === 'notlinked') {
        return React.createElement('div', { style: { maxWidth: 540 } },
            React.createElement('h3', {
                className: 'serif',
                style: { fontSize: 20, fontWeight: 600, color: '#2D2519', margin: '0 0 16px' }
            }, 'My profile'),
            React.createElement('div', { style: Object.assign({}, card, { padding: '32px 28px' }) },
                React.createElement('div', { style: { fontSize: 32, marginBottom: 16, opacity: .4 } }, '🔗'),
                React.createElement('h4', {
                    className: 'serif',
                    style: { fontSize: 16, fontWeight: 600, color: '#2D2519', margin: '0 0 8px' }
                },
                    'Profile not linked yet'),
                React.createElement('p', { style: { fontSize: 13, color: '#7A6A52', lineHeight: 1.7, marginBottom: 0 } },
                    'Your portal account hasn\'t been linked to a traveller profile yet. ',
                    'Your travel consultant will link your account after your booking is confirmed. ',
                    'Once linked, you\'ll be able to view and update your travel details here.')
            )
        );
    }

    // Error
    if (status === 'error') {
        return React.createElement('div', { style: { maxWidth: 540 } },
            React.createElement('div', { style: Object.assign({}, card, { color: '#8B4040', fontSize: 13 }) },
                'Unable to load your profile. Please try again later.')
        );
    }

    // Found — show profile card
    return React.createElement('div', { style: { maxWidth: 540 } },
        React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 } },
            React.createElement('div', null,
                React.createElement('h3', {
                    className: 'serif',
                    style: { fontSize: 20, fontWeight: 600, color: '#2D2519', margin: '0 0 2px' }
                }, 'My profile'),
                React.createElement('p', { style: { fontSize: 12, color: '#9A8A72', margin: 0 } },
                    'Keep your details up to date — they are used on all bookings')
            ),
            React.createElement(BtnPrimary, { onClick: function () { setModal(true); } }, 'Edit profile')
        ),

        React.createElement('div', { style: card },
            React.createElement('h4', {
                className: 'serif',
                style: { fontSize: 16, fontWeight: 600, color: '#2D2519', margin: '0 0 16px' }
            },
                data.ce_fullname || (data.ce_firstname + ' ' + data.ce_lastname)),
            row('Email', data.ce_email),
            row('Phone', data.ce_phone),
            row('Nationality', data.ce_nationality),
            row('Date of birth', data.ce_dateofbirth ? formatDate(data.ce_dateofbirth) : null),
            React.createElement('div', { style: { height: 1, background: '#F5F0EA', margin: '12px 0' } }),
            row('Passport no.', data.ce_passportnumber),
            row('Expiry', data.ce_passportexpiry ? formatDate(data.ce_passportexpiry) : null),// new Date(data.ce_passportexpiry).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : null),
            row('Issuing country', data.ce_passportissuingcountry),
            React.createElement('div', { style: { height: 1, background: '#F5F0EA', margin: '12px 0' } }),
            row('Dietary', data.ce_dietaryrequirements),
            row('Allergies', data.ce_allergies),
            row('Medical notes', data.ce_medicalnotes),
            React.createElement('div', { style: { height: 1, background: '#F5F0EA', margin: '12px 0' } }),
            row('Emergency contact',
                data.ce_emergencycontactname
                    ? data.ce_emergencycontactname +
                    (data.ce_emergencycontactrelation ? ' (' + data.ce_emergencycontactrelation + ')' : '') +
                    (data.ce_emergencycontactphone ? ' — ' + data.ce_emergencycontactphone : '')
                    : null)
        ),

        // Hint about what they can and can't do
        React.createElement('p', {
            style: { fontSize: 11, color: '#BDB0A0', marginTop: 12, lineHeight: 1.6 }
        }, 'You can update your personal details, passport, health, and emergency contact. ',
            'Contact your travel consultant for name or booking changes.'),

        modal && React.createElement(TravellerModal, {
            traveller: data,
            onClose: function () { setModal(false); },
            onSaved: function () { setModal(false); load(); setToast({ type: 'success', message: 'Profile updated.' }); },
            onError: function (m) { setModal(false); setToast({ type: 'error', message: m }); }
        }),
        toast && React.createElement(Toast, { type: toast.type, message: toast.message, onClose: function () { setToast(null); } })
    );
}

// ── Corporate: full table ─────────────────────────────────────────────────
function TravellersTable() {
    var [rows, setRows] = useState([]);
    var [loading, setLoading] = useState(true);
    var [search, setSearch] = useState('');
    var [page, setPage] = useState(1);
    var [modal, setModal] = useState(null);
    var [del, setDel] = useState(null);
    var [toast, setToast] = useState(null);
    var PER = 20;

    function load() {
        setLoading(true);
        apiFetch('/api/travellers')
            .then(function (d) { setRows(Array.isArray(d) ? d : []); setLoading(false); })
            .catch(function (e) { setLoading(false); setToast({ type: 'error', message: e.message }); });
    }
    useEffect(load, []);

    var filtered = rows.filter(function (t) {
        if (!search) return true;
        var q = search.toLowerCase();
        return (t.ce_fullname || '').toLowerCase().includes(q) ||
            (t.ce_email || '').toLowerCase().includes(q) ||
            (t.ce_nationality || '').toLowerCase().includes(q);
    });
    var pages = Math.max(1, Math.ceil(filtered.length / PER));
    var paged = filtered.slice((page - 1) * PER, page * PER);

    var th = {
        padding: '10px 14px', textAlign: 'left', fontSize: 10, fontWeight: 700,
        color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.06em',
        borderBottom: '1px solid #EDE8E0', background: '#FAF8F5', whiteSpace: 'nowrap'
    };
    var td = { padding: '11px 14px', fontSize: 13, borderBottom: '1px solid #F5F0EA', verticalAlign: 'middle' };

    if (loading) return React.createElement(Spinner);

    return React.createElement('div', null,
        // Header
        React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 } },
            React.createElement('div', null,
                React.createElement('h3', { className: 'serif', style: { fontSize: 20, fontWeight: 600, color: '#2D2519', margin: '0 0 2px' } }, 'Travellers'),
                React.createElement('p', { style: { fontSize: 12, color: '#9A8A72', margin: 0 } },
                    filtered.length + ' record' + (filtered.length !== 1 ? 's' : ''))
            ),
            React.createElement(BtnPrimary, { onClick: function () { setModal('create'); } }, '+ New traveller')
        ),

        // Search
        React.createElement('div', { style: { marginBottom: 16 } },
            React.createElement('input', {
                type: 'search', value: search,
                onChange: function (e) { setSearch(e.target.value); setPage(1); },
                placeholder: 'Search name, email, nationality…',
                style: Object.assign({}, baseInp, { maxWidth: 320 })
            })
        ),

        // Table
        React.createElement('div', { style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, overflow: 'hidden' } },
            React.createElement('div', { style: { overflowX: 'auto' } },
                React.createElement('table', { style: { width: '100%', borderCollapse: 'collapse' } },
                    React.createElement('thead', null,
                        React.createElement('tr', null,
                            ['Name', 'Email', 'Nationality', 'Passport no.', 'Expiry', 'Portal link', ''].map(function (h) {
                                return React.createElement('th', { key: h, style: th }, h);
                            })
                        )
                    ),
                    React.createElement('tbody', null,
                        paged.length === 0
                            ? React.createElement('tr', null,
                                React.createElement('td', {
                                    colSpan: 7,
                                    style: { padding: 40, textAlign: 'center', color: '#BDB0A0', fontSize: 13 }
                                },
                                    search ? 'No travellers match your search.' : 'No travellers yet. Create the first one.'))
                            : paged.map(function (t) {
                                var exp = t.ce_passportexpiry ? new Date(t.ce_passportexpiry) : null;
                                var expStr = exp ? exp.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
                                var days = exp ? Math.floor((exp - new Date()) / 86400000) : null;
                                var warn = days !== null && days < 90;
                                var linked = !!t.ce_ciamobjectid;

                                return React.createElement('tr', {
                                    key: t.id,
                                    onMouseEnter: function (e) { e.currentTarget.style.background = '#FAF8F5'; },
                                    onMouseLeave: function (e) { e.currentTarget.style.background = ''; }
                                },
                                    React.createElement('td', { style: Object.assign({}, td, { fontWeight: 600, color: '#2D2519' }) },
                                        t.ce_fullname || ((t.ce_firstname || '') + ' ' + (t.ce_lastname || '')).trim() || '—'),
                                    React.createElement('td', { style: Object.assign({}, td, { color: '#7A6A52' }) }, t.ce_email || '—'),
                                    React.createElement('td', { style: td }, t.ce_nationality || '—'),
                                    React.createElement('td', { style: Object.assign({}, td, { fontFamily: 'JetBrains Mono,monospace', fontSize: 12 }) },
                                        t.ce_passportnumber || '—'),
                                    React.createElement('td', {
                                        style: Object.assign({}, td, {
                                            color: warn ? '#8B4040' : '#7A6A52', fontWeight: warn ? 600 : 400
                                        })
                                    },
                                        warn && days >= 0 ? expStr + ' ⚠' : expStr),
                                    // Portal link status
                                    React.createElement('td', { style: td },
                                        React.createElement('span', {
                                            style: {
                                                padding: '3px 8px', borderRadius: 20, fontSize: 10, fontWeight: 600,
                                                textTransform: 'uppercase', letterSpacing: '.06em',
                                                background: linked ? 'rgba(61,92,61,.1)' : 'rgba(107,91,69,.08)',
                                                color: linked ? '#3D5C3D' : '#9A8A72',
                                                border: '1px solid ' + (linked ? 'rgba(61,92,61,.25)' : '#EDE8E0')
                                            }
                                        }, linked ? 'Linked' : 'No link')
                                    ),
                                    React.createElement('td', { style: Object.assign({}, td, { textAlign: 'right', whiteSpace: 'nowrap' }) },
                                        React.createElement('button', {
                                            onClick: function () { setModal(t); },
                                            style: {
                                                padding: '5px 12px', background: 'none', border: '1px solid #EDE8E0',
                                                borderRadius: 2, cursor: 'pointer', fontSize: 11, color: '#6B5B45', marginRight: 6
                                            }
                                        }, 'Edit'),
                                        React.createElement('button', {
                                            onClick: function () { setDel(t); },
                                            style: {
                                                padding: '5px 12px', background: 'none',
                                                border: '1px solid rgba(139,64,64,.3)',
                                                borderRadius: 2, cursor: 'pointer', fontSize: 11, color: '#8B4040'
                                            }
                                        }, 'Delete')
                                    )
                                );
                            })
                    )
                )
            )
        ),

        // Pagination
        pages > 1 && React.createElement('div', { style: { display: 'flex', gap: 4, justifyContent: 'center', marginTop: 16 } },
            Array.from({ length: pages }, function (_, i) {
                return React.createElement('button', {
                    key: i, onClick: function () { setPage(i + 1); },
                    style: {
                        width: 32, height: 32, border: '1px solid ' + (page === i + 1 ? '#6B5B45' : '#EDE8E0'),
                        borderRadius: 2, background: page === i + 1 ? '#6B5B45' : '#FFFFFF',
                        color: page === i + 1 ? '#FAF7F2' : '#6B5B45', cursor: 'pointer', fontSize: 12
                    }
                }, i + 1);
            })
        ),

        (modal === 'create' || (modal && typeof modal === 'object')) &&
        React.createElement(TravellerModal, {
            traveller: modal === 'create' ? null : modal,
            onClose: function () { setModal(null); },
            onSaved: function () { setModal(null); load(); setToast({ type: 'success', message: 'Traveller saved.' }); },
            onError: function (m) { setModal(null); setToast({ type: 'error', message: m }); }
        }),

        del && React.createElement(DeleteModal, {
            traveller: del,
            onClose: function () { setDel(null); },
            onDeleted: function () { setDel(null); load(); setToast({ type: 'success', message: 'Traveller deleted.' }); },
            onError: function (m) { setDel(null); setToast({ type: 'error', message: m }); }
        }),

        toast && React.createElement(Toast, { type: toast.type, message: toast.message, onClose: function () { setToast(null); } })
    );
}

// ── Mount ─────────────────────────────────────────────────────────────────
ReactDOM.createRoot(document.getElementById('travellers-root')).render(
    isCiam ? React.createElement(OwnProfile) : React.createElement(TravellersTable)
);
