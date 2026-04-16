/* wwwroot/js/admin.js — Classic Escapes Portal Admin */
const { useState, useEffect } = React;

function Spinner(props) {
    var size = props.size || 18, color = props.color || '#6B5B45';
    return React.createElement('div', { className: 'animate-spin', style: { width: size, height: size, border: '2px solid ' + color + '20', borderTopColor: color, borderRadius: '50%' } });
}

function InfoRow(props) {
    return React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #EDE8E0' } },
        React.createElement('span', { style: { fontSize: 11, color: '#9A8A72', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '.07em', width: 160, flexShrink: 0 } }, props.label),
        React.createElement('span', { style: { fontSize: 13, color: props.accent || '#2D2519' } }, props.value || '—')
    );
}

function AdminPanel() {
    var [debug, setDebug] = useState(null);
    var [loading, setLoading] = useState(true);
    var [error, setError] = useState(null);

    useEffect(function () {
        fetch('/auth/token')
            .then(function (r) { return r.json(); })
            .then(function (res) {
                return fetch(window.__PORTAL__.apiBase + '/api/test/debug', {
                    headers: { Authorization: 'Bearer ' + res.token }
                });
            })
            .then(function (r) { return r.ok ? r.json() : Promise.reject('HTTP ' + r.status); })
            .then(function (d) { setDebug(d); setLoading(false); })
            .catch(function (e) { setError(String(e)); setLoading(false); });
    }, []);

    return React.createElement('div', null,

        // Corporate-only notice
        React.createElement('div', { className: 'animate-up', style: { display: 'flex', alignItems: 'center', gap: 10, padding: '12px 18px', background: 'rgba(184,146,42,.06)', border: '1px solid rgba(184,146,42,.2)', borderRadius: 2, marginBottom: 24 } },
            React.createElement('svg', { width: 16, height: 16, fill: 'none', viewBox: '0 0 24 24', stroke: '#8B6E1F', strokeWidth: '1.5' },
                React.createElement('path', { strokeLinecap: 'round', strokeLinejoin: 'round', d: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' })
            ),
            React.createElement('span', { style: { fontSize: 13, color: '#8B6E1F', fontWeight: 500 } }, 'Staff access only — this panel is not visible to guest users.')
        ),

        // Grid
        React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 } },

            // Dataverse connection
            React.createElement('div', { className: 'animate-up', style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, overflow: 'hidden', boxShadow: '0 1px 6px rgba(44,37,25,.04)', animationDelay: '80ms' } },
                React.createElement('div', { style: { padding: '13px 24px', borderBottom: '1px solid #EDE8E0', background: '#FAF8F5', display: 'flex', alignItems: 'center', gap: 10 } },
                    React.createElement('div', { style: { width: 8, height: 8, borderRadius: '50%', background: loading ? '#BDB0A0' : '#3D5C3D', flexShrink: 0 } }),
                    React.createElement('p', { style: { fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.1em', margin: 0 } }, 'Dataverse Connection')
                ),
                React.createElement('div', { style: { padding: '8px 24px 20px' } },
                    loading ? (
                        React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 8, padding: '20px 0', color: '#9A8A72', fontSize: 13 } }, React.createElement(Spinner), ' Connecting...')
                    ) : error ? (
                        React.createElement('p', { style: { color: '#8B4040', fontSize: 13, padding: '16px 0' } }, error)
                    ) : (
                        React.createElement('div', null,
                            React.createElement(InfoRow, { label: 'Connected as', value: debug && debug.connectedAs && debug.connectedAs.name, accent: '#3D5C3D' }),
                            React.createElement(InfoRow, { label: 'Domain', value: debug && debug.connectedAs && debug.connectedAs.domain }),
                            React.createElement(InfoRow, { label: 'Total contacts', value: String((debug && debug.contactCount) || 0), accent: '#6B5B45' }),
                            React.createElement(InfoRow, { label: 'Auth method', value: 'On-Behalf-Of (OBO)' })
                        )
                    )
                )
            ),

            // System info
            React.createElement('div', { className: 'animate-up', style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, overflow: 'hidden', boxShadow: '0 1px 6px rgba(44,37,25,.04)', animationDelay: '160ms' } },
                React.createElement('div', { style: { padding: '13px 24px', borderBottom: '1px solid #EDE8E0', background: '#FAF8F5' } },
                    React.createElement('p', { style: { fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.1em', margin: 0 } }, 'System')
                ),
                React.createElement('div', { style: { padding: '8px 24px 20px' } },
                    React.createElement(InfoRow, { label: 'Token issuer', value: debug && debug.tokenIssuer }),
                    React.createElement(InfoRow, { label: 'Guest user', value: String((debug && debug.isCiam) || false) }),
                    React.createElement(InfoRow, { label: 'Server time', value: new Date().toUTCString().slice(0, 25) }),
                    React.createElement(InfoRow, { label: 'API base', value: window.__PORTAL__.apiBase })
                )
            ),

            // Raw JSON
            debug && React.createElement('div', { className: 'animate-up', style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, overflow: 'hidden', gridColumn: '1/-1', boxShadow: '0 1px 6px rgba(44,37,25,.04)', animationDelay: '240ms' } },
                React.createElement('div', { style: { padding: '13px 24px', borderBottom: '1px solid #EDE8E0', background: '#FAF8F5' } },
                    React.createElement('p', { style: { fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.1em', margin: 0 } }, 'Raw API Response')
                ),
                React.createElement('pre', { style: { padding: 24, fontSize: 12, color: '#3D5C3D', fontFamily: 'monospace', overflowX: 'auto', lineHeight: 1.7, margin: 0, background: '#FAF8F5' } },
                    JSON.stringify(debug, null, 2)
                )
            )
        )
    );
}

ReactDOM.createRoot(document.getElementById('admin-root')).render(React.createElement(AdminPanel));
