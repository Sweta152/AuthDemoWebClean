/* wwwroot/js/dashboard.js — Classic Escapes Portal Dashboard */
const { useState, useEffect } = React;

function useApi(path) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(function () {
        var cancelled = false;
        fetch('/auth/token')
            .then(function (r) { return r.json(); })
            .then(function (res) {
                return fetch(window.__PORTAL__.apiBase + path, {
                    headers: { Authorization: 'Bearer ' + res.token }
                });
            })
            .then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
            })
            .then(function (d) { if (!cancelled) { setData(d); setLoading(false); } })
            .catch(function (e) { if (!cancelled) { setError(e.message); setLoading(false); } });
        return function () { cancelled = true; };
    }, [path]);

    return { data: data, loading: loading, error: error };
}

function StatCard(props) {
    var label = props.label, value = props.value, icon = props.icon, color = props.color, delay = props.delay;
    var styles = {
        earth: { bg: 'rgba(107,91,69,.08)', border: 'rgba(107,91,69,.15)', text: '#6B5B45' },
        forest: { bg: 'rgba(61,92,61,.08)', border: 'rgba(61,92,61,.15)', text: '#3D5C3D' },
        gold: { bg: 'rgba(184,146,42,.08)', border: 'rgba(184,146,42,.15)', text: '#8B6E1F' },
        stone: { bg: 'rgba(154,138,114,.08)', border: 'rgba(154,138,114,.15)', text: '#7A6A52' },
    };
    var s = styles[color] || styles.stone;

    return React.createElement('div', {
        style: {
            background: '#FFFFFF',
            border: '1px solid #EDE8E0',
            borderRadius: 2,
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            boxShadow: '0 1px 6px rgba(44,37,25,.04)',
            animation: 'slideUp .3s ease-out both',
            animationDelay: delay + 'ms',
        }
    },
        React.createElement('div', {
            style: { width: 40, height: 40, borderRadius: 2, background: s.bg, border: '1px solid ' + s.border, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }
        },
            React.createElement('svg', { width: 18, height: 18, fill: 'none', viewBox: '0 0 24 24', stroke: s.text, strokeWidth: '1.5' },
                React.createElement('path', { strokeLinecap: 'round', strokeLinejoin: 'round', d: icon })
            )
        ),
        React.createElement('div', null,
            React.createElement('p', { style: { fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 4 } }, label),
            React.createElement('p', { style: { fontSize: 20, fontWeight: 600, color: '#2D2519', fontFamily: 'Playfair Display,serif' } }, value)
        )
    );
}

function InfoRow(props) {
    return React.createElement('div', {
        style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '11px 0', borderBottom: '1px solid #EDE8E0' }
    },
        React.createElement('span', { style: { fontSize: 11, color: '#9A8A72', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '.07em', width: 140, flexShrink: 0, paddingTop: 1 } }, props.label),
        React.createElement('span', { style: { fontSize: 13, color: '#2D2519', textAlign: 'right', wordBreak: 'break-all', lineHeight: 1.5 } }, props.value)
    );
}

function Dashboard() {
    var contacts = useApi('/api/data/contact?columns=contactid');
    var isCiam = window.__PORTAL__.isCiam;
    var user = window.__PORTAL__.user;
    var namePart = user.indexOf('@') > -1 ? user.split('@')[0] : user;

    var stats = [
        { label: 'Contacts', value: contacts.loading ? '—' : String(contacts.data ? contacts.data.length : 0), color: 'earth', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z', delay: 50 },
        { label: 'Access type', value: isCiam ? 'Guest' : 'Staff', color: isCiam ? 'forest' : 'earth', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z', delay: 100 },
        { label: 'Dataverse', value: isCiam ? 'App User' : 'Identity', color: 'gold', icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4', delay: 150 },
        { label: 'Session', value: 'Active', color: 'forest', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', delay: 200 },
    ];

    var quickLinks = [
        { href: '/Contacts', label: 'New Contact', sub: 'Add a guest or contact' },
        { href: '/Contacts', label: 'All Contacts', sub: 'Browse and manage records' },
        { href: '/Profile', label: 'My Profile', sub: 'View your account details' },
    ];
    if (!isCiam) quickLinks.push({ href: '/Admin', label: 'Admin Panel', sub: 'System and connection info' });

    var infoRows = [
        { label: 'Signed in as', value: user },
        { label: 'Auth provider', value: isCiam ? 'Entra External ID' : 'Microsoft Entra ID' },
        { label: 'Data access', value: isCiam ? 'Application User' : 'On-Behalf-Of (your identity)' },
        { label: 'Portal version', value: '1.0.0' },
    ];

    return React.createElement('div', null,

        // Gold rule heading
        React.createElement('div', { style: { marginBottom: 28 } },
            React.createElement('p', { style: { fontSize: 11, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 8 } },
                'Welcome back, ' + namePart
            ),
            React.createElement('hr', { style: { height: 1, background: 'linear-gradient(90deg,#B8922A,#D4A843 40%,transparent)', border: 'none', margin: 0 } })
        ),

        // Stats grid
        React.createElement('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14, marginBottom: 28 } },
            stats.map(function (s) { return React.createElement(StatCard, Object.assign({ key: s.label }, s)); })
        ),

        // Two-column grid
        React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 16 } },

            // Quick actions
            React.createElement('div', { style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, padding: '20px 20px', boxShadow: '0 1px 6px rgba(44,37,25,.04)' } },
                React.createElement('p', { style: { fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 16 } }, 'Quick Actions'),
                React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: 2 } },
                    quickLinks.map(function (item) {
                        return React.createElement('a', {
                            key: item.href + item.label,
                            href: item.href,
                            style: { display: 'block', padding: '10px 12px', borderRadius: 2, textDecoration: 'none', transition: 'all .15s', borderLeft: '2px solid transparent' },
                            onMouseOver: function (e) { e.currentTarget.style.background = '#FAF8F5'; e.currentTarget.style.borderLeftColor = '#B8922A'; },
                            onMouseOut: function (e) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderLeftColor = 'transparent'; },
                        },
                            React.createElement('p', { style: { fontSize: 13, fontWeight: 500, color: '#2D2519', margin: '0 0 1px' } }, item.label),
                            React.createElement('p', { style: { fontSize: 11, color: '#9A8A72', margin: 0 } }, item.sub)
                        );
                    })
                )
            ),

            // Identity
            React.createElement('div', { style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, padding: '20px 24px', boxShadow: '0 1px 6px rgba(44,37,25,.04)' } },
                React.createElement('p', { style: { fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 4 } }, 'Identity'),
                React.createElement('div', null,
                    infoRows.map(function (r) { return React.createElement(InfoRow, { key: r.label, label: r.label, value: r.value }); })
                )
            )
        )
    );
}

ReactDOM.createRoot(document.getElementById('dashboard-root')).render(React.createElement(Dashboard));
