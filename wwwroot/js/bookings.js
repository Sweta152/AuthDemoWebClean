/* wwwroot/js/bookings.js
   Corporate: all bookings table with detail modal + status filter
   CIAM: own bookings only
   Uses window.__PORTAL__.isCiam and window.__PORTAL__.apiBase */

var useState = React.useState, useEffect = React.useEffect;
var isCiam = window.__PORTAL__ ? window.__PORTAL__.isCiam : false;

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
            if (!r.ok) return r.text().then(function (t) { throw new Error('HTTP ' + r.status + ': ' + t); });
            if (r.status === 204) return null;
            return r.json();
        });
}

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

var STATUS_LABEL = {
    121460000: 'Enquiry',
    121460001: 'Confirmed',
    121460002: 'Cancelled',
    121460003: 'Completed'
};
var STATUS_COLOR = {
    121460000: { bg: 'rgba(184,146,42,.1)', border: 'rgba(184,146,42,.3)', text: '#8B6E1F' },
    121460001: { bg: 'rgba(61,92,61,.1)', border: 'rgba(61,92,61,.25)', text: '#3D5C3D' },
    121460002: { bg: 'rgba(139,64,64,.1)', border: 'rgba(139,64,64,.25)', text: '#8B4040' },
    121460003: { bg: 'rgba(107,91,69,.1)', border: 'rgba(107,91,69,.25)', text: '#6B5B45' },
};

function StatusBadge(p) {
    var c = STATUS_COLOR[p.value] || STATUS_COLOR[10000];
    return React.createElement('span', {
        style: {
            padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '.06em',
            background: c.bg, border: '1px solid ' + c.border, color: c.text
        }
    }, STATUS_LABEL[p.value] || 'Unknown');
}

function fmt(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
function handleDelete(id) {
    if (!confirm('Delete this booking?')) return;

    apiFetch('/api/bookings/' + id, {
        method: 'DELETE'
    })
        .then(function () {
            setBookings(function (prev) {
                return prev.filter(function (b) { return b.id !== id; });
            });
            setToast({ type: 'success', message: 'Booking deleted' });
        })
        .catch(function (e) {
            setToast({ type: 'error', message: e.message });
        });
}

// ── Booking detail modal ──────────────────────────────────────────────────
function BookingModal(p) {
    var b = p.booking;
    if (!b) return null;
    function row(label, val) {
        if (!val && val !== 0) return null;
        return React.createElement('div', {
            key: label,
            style: {
                display: 'flex', justifyContent: 'space-between', padding: '8px 0',
                borderBottom: '1px solid #F5F0EA', fontSize: 13
            }
        },
            React.createElement('span', { style: { color: '#9A8A72', fontWeight: 500 } }, label),
            React.createElement('span', { style: { color: '#2D2519', textAlign: 'right', maxWidth: '60%' } }, String(val))
        );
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
                background: '#FAF7F2', borderRadius: 2, width: '100%', maxWidth: 480,
                border: '1px solid #EDE8E0', boxShadow: '0 8px 40px rgba(44,37,25,.18)'
            }
        },
            React.createElement('div', {
                style: {
                    padding: '18px 24px', borderBottom: '1px solid #EDE8E0',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'
                }
            },
                React.createElement('div', null,
                    React.createElement('p', {
                        style: {
                            fontSize: 10, fontWeight: 600, color: '#9A8A72',
                            textTransform: 'uppercase', letterSpacing: '.08em', margin: '0 0 4px'
                        }
                    }, 'Booking Reference'),
                    React.createElement('p', {
                        style: {
                            fontSize: 15, fontWeight: 700, color: '#6B5B45',
                            fontFamily: 'JetBrains Mono,monospace', margin: 0
                        }
                    },
                        b.ce_bookingreference || b.id)
                ),
                React.createElement('button', {
                    onClick: p.onClose,
                    style: {
                        background: 'none', border: 'none', cursor: 'pointer',
                        fontSize: 20, color: '#9A8A72', lineHeight: 1
                    }
                }, '×')
            ),
            React.createElement('div', { style: { padding: '20px 24px' } },
                React.createElement('div', { style: { marginBottom: 16 } },
                    React.createElement(StatusBadge, { value: b.ce_status })
                ),
                row('Destination', b.ce_destination),
                row('Departure', fmt(b.ce_departuredate)),
                row('Return', fmt(b.ce_returndate)),
                row('Travellers', b.ce_paxcount),
                row('Special Requirements', b.ce_specialrequirements),
                row('Internal Notes', b.ce_internalnotes)
            ),
            React.createElement('div', {
                style: {
                    padding: '14px 24px', borderTop: '1px solid #EDE8E0',
                    display: 'flex', justifyContent: 'flex-end', background: '#FAFAF8'
                }
            },
                React.createElement('button', {
                    onClick: p.onClose,
                    style: {
                        padding: '9px 24px', background: '#6B5B45', border: 'none', borderRadius: 2,
                        cursor: 'pointer', fontSize: 11, fontWeight: 600, color: '#FAF7F2',
                        letterSpacing: '.06em', textTransform: 'uppercase'
                    }
                }, 'Close')
            )
        )
    );
}

// ── Main page ─────────────────────────────────────────────────────────────
function BookingsPage() {
    var [bookings, setBookings] = useState([]);
    var [loading, setLoading] = useState(true);
    var [search, setSearch] = useState('');
    var [statusFilter, setStatusFilter] = useState('all');
    var [page, setPage] = useState(1);
    var [selected, setSelected] = useState(null);
    var [toast, setToast] = useState(null);
    var PER = 15;

    useEffect(function () {
        apiFetch('/api/bookings')
            .then(function (d) { setBookings(Array.isArray(d) ? d : []); setLoading(false); })
            .catch(function (e) { setLoading(false); setToast({ type: 'error', message: e.message }); });
    }, []);

    var filtered = bookings.filter(function (b) {
        if (statusFilter !== 'all' && String(b.ce_status) !== statusFilter) return false;
        if (!search) return true;
        var q = search.toLowerCase();
        return (b.ce_bookingreference || '').toLowerCase().includes(q) ||
            (b.ce_destination || '').toLowerCase().includes(q);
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
                React.createElement('h3', { className: 'serif', style: { fontSize: 20, fontWeight: 600, color: '#2D2519', margin: '0 0 2px' } },
                    isCiam ? 'My Bookings' : 'All Bookings'),
                React.createElement('p', { style: { fontSize: 12, color: '#9A8A72', margin: 0 } },
                    filtered.length + ' booking' + (filtered.length !== 1 ? 's' : ''))
            ),
            !isCiam && React.createElement('a', {
                href: '/BookingForm',
                style: {
                    padding: '9px 18px', background: '#6B5B45', borderRadius: 2,
                    color: '#FAF7F2', textDecoration: 'none', fontSize: 11, fontWeight: 600,
                    letterSpacing: '.06em', textTransform: 'uppercase', display: 'inline-block'
                }
            }, '+ New Booking')
        ),

        // Filters row
        React.createElement('div', { style: { display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' } },
            React.createElement('input', {
                type: 'search', value: search,
                onChange: function (e) { setSearch(e.target.value); setPage(1); },
                placeholder: 'Search reference or destination…',
                style: {
                    padding: '8px 13px', border: '1px solid #EDE8E0', borderRadius: 2,
                    fontSize: 13, background: '#FFFFFF', fontFamily: 'Inter,sans-serif', width: 280
                }
            }),
            ['all', '121460000', '121460001', '121460002', '121460003'].map(function (s) {
                var label = s === 'all' ? 'All' : STATUS_LABEL[parseInt(s)];
                var active = statusFilter === s;
                return React.createElement('button', {
                    key: s,
                    onClick: function () { setStatusFilter(s); setPage(1); },
                    style: {
                        padding: '7px 14px', borderRadius: 2, fontSize: 11, fontWeight: active ? 600 : 400,
                        cursor: 'pointer', letterSpacing: '.04em',
                        background: active ? '#6B5B45' : '#FFFFFF',
                        border: '1px solid ' + (active ? '#6B5B45' : '#EDE8E0'),
                        color: active ? '#FAF7F2' : '#6B5B45'
                    }
                }, label);
            })
        ),

        // Table
        React.createElement('div', { style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, overflow: 'hidden' } },
            React.createElement('div', { style: { overflowX: 'auto' } },
                React.createElement('table', { style: { width: '100%', borderCollapse: 'collapse' } },
                    React.createElement('thead', null, React.createElement('tr', null,
                        ['Reference', 'Destination', 'Departure', 'Return', 'Pax', 'Status', ''].map(function (h) {
                            return React.createElement('th', { key: h, style: th }, h);
                        })
                    )),
                    React.createElement('tbody', null,
                        paged.length === 0
                            ? React.createElement('tr', null, React.createElement('td', {
                                colSpan: 7,
                                style: { padding: 40, textAlign: 'center', color: '#BDB0A0', fontSize: 13 }
                            },
                                search || statusFilter !== 'all' ? 'No bookings match your filters.' : 'No bookings found.'))
                            : paged.map(function (b) {
                                return React.createElement('tr', {
                                    key: b.id, style: { cursor: 'pointer' },
                                    onClick: function () { setSelected(b); },
                                    onMouseEnter: function (e) { e.currentTarget.style.background = '#FAF8F5'; },
                                    onMouseLeave: function (e) { e.currentTarget.style.background = ''; }
                                },
                                    React.createElement('td', { style: Object.assign({}, td, { fontFamily: 'JetBrains Mono,monospace', fontSize: 12, fontWeight: 600, color: '#6B5B45' }) },
                                        b.ce_bookingreference || b.id.slice(0, 8) + '…'),
                                    React.createElement('td', { style: Object.assign({}, td, { fontWeight: 600, color: '#2D2519' }) }, b.ce_destination || '—'),
                                    React.createElement('td', { style: Object.assign({}, td, { color: '#7A6A52' }) }, fmt(b.ce_departuredate)),
                                    React.createElement('td', { style: Object.assign({}, td, { color: '#7A6A52' }) }, fmt(b.ce_returndate)),
                                    React.createElement('td', { style: Object.assign({}, td, { textAlign: 'center', color: '#9A8A72' }) }, b.ce_paxcount || '—'),
                                    React.createElement('td', { style: td }, React.createElement(StatusBadge, { value: b.ce_status })),
                                    React.createElement('td', { style: Object.assign({}, td, { textAlign: 'right' }) },

                                        // View
                                        React.createElement('span', {
                                            style: { fontSize: 11, color: '#9A8A72', marginRight: 10 }
                                        }, 'View →'),

                                        // Delete (ONLY for corporate users)
                                        !isCiam && React.createElement('button', {
                                            onClick: function (e) {
                                                e.stopPropagation(); // prevent row click
                                                handleDelete(b.id);
                                            },
                                            style: {
                                                background: 'none',
                                                border: 'none',
                                                color: '#8B4040',
                                                cursor: 'pointer',
                                                fontSize: 11,
                                                fontWeight: 600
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

        selected && React.createElement(BookingModal, { booking: selected, onClose: function () { setSelected(null); } }),
        toast && React.createElement(Toast, { type: toast.type, message: toast.message, onClose: function () { setToast(null); } })
    );
}

ReactDOM.createRoot(document.getElementById('bookings-root')).render(React.createElement(BookingsPage));
