/* wwwroot/js/alerts.js — Alert Dashboard */
var useState = React.useState, useEffect = React.useEffect;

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

function Spinner(p) {
    var s = p.size || 18, c = p.color || '#6B5B45';
    return React.createElement('div', { className: 'animate-spin', style: { width: s, height: s, border: '2px solid ' + c + '20', borderTopColor: c, borderRadius: '50%' } });
}

function AlertsPage() {
    var [alerts, setAlerts] = useState([]);
    var [loading, setLoading] = useState(true);
    var [generating, setGenerating] = useState(false);
    var [error, setError] = useState(null);
    var [showDismissed, setShowDismissed] = useState(false);
    var [toast, setToast] = useState(null);

    function load() {
        setLoading(true);
        apiFetch('/api/alerts?includeDismissed=' + showDismissed)
            .then(function (d) { setAlerts(d || []); setLoading(false); })
            .catch(function (e) { setError(e.message); setLoading(false); });
    }

    useEffect(function () { load(); }, [showDismissed]);

    function dismiss(id) {
        apiFetch('/api/alerts/' + id + '/dismiss', { method: 'PUT' })
            .then(function () { setToast('Alert dismissed.'); load(); })
            .catch(function (e) { setToast('Error: ' + e.message); });
    }

    function generate() {
        setGenerating(true);
        apiFetch('/api/alerts/generate', { method: 'POST' })
            .then(function (r) { setToast('Generated ' + r.created + ' new alerts (' + r.skipped + ' already existed, ' + r.scanned + ' travellers scanned).'); setGenerating(false); load(); })
            .catch(function (e) { setToast('Error: ' + e.message); setGenerating(false); });
    }

    var typeConfig = {
        'PassportExpiry': { icon: '🛂', color: '#8B4040', bg: 'rgba(139,64,64,.08)', border: 'rgba(139,64,64,.2)', label: 'Passport Expiry' },
        'Birthday': { icon: '🎂', color: '#6B5B45', bg: 'rgba(107,91,69,.08)', border: 'rgba(107,91,69,.2)', label: 'Birthday' },
        'Anniversary': { icon: '🌟', color: '#8B6E1F', bg: 'rgba(139,110,31,.08)', border: 'rgba(139,110,31,.2)', label: 'Anniversary' },
    };

    var active = alerts.filter(function (a) { return !a.isDismissed; });
    var dismissed = alerts.filter(function (a) { return a.isDismissed; });

    return React.createElement('div', null,

        // Header actions
        React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, flexWrap: 'wrap', gap: 12 } },
            React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 10 } },
                React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'rgba(139,64,64,.08)', border: '1px solid rgba(139,64,64,.2)', borderRadius: 2 } },
                    React.createElement('span', { style: { fontSize: 18, fontWeight: 700, color: '#8B4040' } }, '!'),
                    React.createElement('span', { style: { fontSize: 13, color: '#8B4040', fontWeight: 600 } }, active.length + ' active alert' + (active.length !== 1 ? 's' : ''))
                )
            ),
            React.createElement('div', { style: { display: 'flex', gap: 10 } },
                React.createElement('button', { onClick: function () { setShowDismissed(!showDismissed); }, className: 'btn-ghost', style: { padding: '8px 14px', borderRadius: 2, fontSize: 12 } }, showDismissed ? 'Hide Dismissed' : 'Show Dismissed'),
                React.createElement('button', { onClick: generate, disabled: generating, className: 'btn-primary', style: { padding: '8px 16px', borderRadius: 2, fontSize: 11, letterSpacing: '.05em' } },
                    generating ? React.createElement('span', { style: { display: 'flex', alignItems: 'center', gap: 8 } }, React.createElement(Spinner, { size: 13, color: '#FAF7F2' }), 'Scanning...') : '↻ Generate Alerts'
                )
            )
        ),

        loading ? React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 64, gap: 12, color: '#9A8A72', fontSize: 14 } }, React.createElement(Spinner), 'Loading alerts...') :
            error ? React.createElement('div', { style: { padding: 40, textAlign: 'center' } }, React.createElement('p', { style: { color: '#8B4040', fontSize: 14 } }, error)) :
                alerts.length === 0 ? React.createElement('div', { style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, padding: 64, textAlign: 'center' } },
                    React.createElement('p', { style: { fontSize: 36, marginBottom: 12 } }, '✓'),
                    React.createElement('p', { className: 'serif', style: { fontSize: 18, color: '#9A8A72', marginBottom: 8 } }, 'No active alerts'),
                    React.createElement('p', { style: { fontSize: 13, color: '#BDB0A0', marginBottom: 20 } }, 'Click "Generate Alerts" to scan all travellers for upcoming passport expiries and birthdays.'),
                    React.createElement('button', { onClick: generate, disabled: generating, className: 'btn-primary', style: { padding: '10px 20px', borderRadius: 2, fontSize: 11, letterSpacing: '.05em' } }, 'Generate Alerts')
                ) :
                    React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },

                        active.length > 0 && React.createElement('div', null,
                            React.createElement('p', { style: { fontSize: 10, fontWeight: 700, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 10 } }, 'Active Alerts'),
                            React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
                                active.map(function (a) {
                                    var cfg = typeConfig[a.alertType] || typeConfig['Birthday'];
                                    return React.createElement('div', { key: a.id, style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderLeft: '3px solid ' + cfg.color, borderRadius: 2, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 1px 4px rgba(44,37,25,.04)', animation: 'slideUp .25s ease-out both' } },
                                        React.createElement('div', { style: { width: 40, height: 40, borderRadius: 2, background: cfg.bg, border: '1px solid ' + cfg.border, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 } }, cfg.icon),
                                        React.createElement('div', { style: { flex: 1 } },
                                            React.createElement('p', { style: { fontSize: 11, fontWeight: 700, color: cfg.color, textTransform: 'uppercase', letterSpacing: '.06em', margin: '0 0 3px' } }, cfg.label),
                                            React.createElement('p', { style: { fontSize: 13, color: '#2D2519', margin: 0, lineHeight: 1.5 } }, a.message),
                                            a.daysUntil != null && React.createElement('p', { style: { fontSize: 11, color: '#9A8A72', margin: '3px 0 0' } }, a.daysUntil === 0 ? 'Today!' : a.daysUntil + ' days away')
                                        ),
                                        React.createElement('button', { onClick: function () { dismiss(a.id); }, className: 'btn-ghost', style: { padding: '6px 14px', borderRadius: 2, fontSize: 12, flexShrink: 0 } }, 'Dismiss')
                                    );
                                })
                            )
                        ),

                        showDismissed && dismissed.length > 0 && React.createElement('div', null,
                            React.createElement('p', { style: { fontSize: 10, fontWeight: 700, color: '#BDB0A0', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 10, marginTop: 8 } }, 'Dismissed'),
                            React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                                dismissed.map(function (a) {
                                    var cfg = typeConfig[a.alertType] || typeConfig['Birthday'];
                                    return React.createElement('div', { key: a.id, style: { background: '#FAF8F5', border: '1px solid #F0EDE8', borderRadius: 2, padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 12, opacity: .7 } },
                                        React.createElement('span', { style: { fontSize: 16 } }, cfg.icon),
                                        React.createElement('p', { style: { fontSize: 12, color: '#9A8A72', margin: 0, flex: 1 } }, a.message)
                                    );
                                })
                            )
                        )
                    ),

        toast && React.createElement('div', { style: { position: 'fixed', bottom: 24, right: 24, zIndex: 9999, padding: '12px 18px', background: '#FFFFFF', border: '1px solid #EDE8E0', borderLeft: '3px solid #3D5C3D', borderRadius: 2, boxShadow: '0 4px 20px rgba(44,37,25,.12)', fontSize: 13, color: '#2D2519', maxWidth: 380, animation: 'slideUp .3s ease-out' } },
            toast,
            React.createElement('button', { onClick: function () { setToast(null); }, style: { marginLeft: 12, background: 'none', border: 'none', color: '#9A8A72', cursor: 'pointer', fontSize: 16, lineHeight: 1 } }, '×')
        )
    );
}

ReactDOM.createRoot(document.getElementById('alerts-root')).render(React.createElement(AlertsPage));
