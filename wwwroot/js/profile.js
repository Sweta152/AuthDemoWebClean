/* wwwroot/js/profile.js — Classic Escapes Portal Profile */
const { useState, useEffect } = React;

function Spinner(props) {
    var size = props.size || 18, color = props.color || '#6B5B45';
    return React.createElement('div', { className: 'animate-spin', style: { width: size, height: size, border: '2px solid ' + color + '20', borderTopColor: color, borderRadius: '50%' } });
}

function InfoRow(props) {
    return React.createElement('div', {
        style: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #EDE8E0' }
    },
        React.createElement('span', { style: { fontSize: 11, color: '#9A8A72', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '.07em', width: 140, flexShrink: 0, paddingTop: 1 } }, props.label),
        React.createElement('span', { style: { fontSize: 13, color: '#2D2519', textAlign: 'right', wordBreak: 'break-all', lineHeight: 1.5 } }, props.value || '—')
    );
}

function ProfilePage() {
    var root = document.getElementById('profile-root');
    var isCiam = root.dataset.isCiam === 'true';
    var user = root.dataset.user;
    var namePart = root.dataset.name;
    var inits = root.dataset.initials;

    var [profile, setProfile] = useState(null);
    var [loading, setLoading] = useState(true);

    useEffect(function () {
        fetch('/auth/token')
            .then(function (r) { return r.json(); })
            .then(function (res) {
                return fetch(window.__PORTAL__.apiBase + '/api/profile', {
                    headers: { Authorization: 'Bearer ' + res.token }
                });
            })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (d) { setProfile(d); setLoading(false); })
            .catch(function () { setLoading(false); });
    }, []);

    var rows = [
        { label: 'Email address', value: user },
        { label: 'Auth provider', value: isCiam ? 'Entra External ID (CIAM)' : 'Microsoft Entra ID' },
        { label: 'Data access', value: isCiam ? 'Application User (service account)' : 'On-Behalf-Of (your identity)' },
    ];
    if (profile && profile.userId) rows.push({ label: 'User ID', value: profile.userId });
    if (profile && profile.portalUserId) rows.push({ label: 'Portal ID', value: String(profile.portalUserId) });
    if (profile && profile.createdOn) rows.push({ label: 'Registered', value: new Date(profile.createdOn).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }) });

    return React.createElement('div', { style: { maxWidth: 540 } },

        // Avatar card
        React.createElement('div', { className: 'animate-up', style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, padding: '28px 32px', display: 'flex', alignItems: 'center', gap: 20, marginBottom: 14, boxShadow: '0 1px 6px rgba(44,37,25,.04)', animationDelay: '0ms' } },
            React.createElement('div', { style: { width: 64, height: 64, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, fontFamily: 'Playfair Display,serif', background: isCiam ? 'rgba(61,92,61,.1)' : 'rgba(107,91,69,.1)', color: isCiam ? '#3D5C3D' : '#6B5B45', border: '2px solid ' + (isCiam ? 'rgba(61,92,61,.2)' : 'rgba(107,91,69,.2)') } },
                inits
            ),
            React.createElement('div', null,
                React.createElement('h2', { className: 'serif', style: { fontSize: 22, fontWeight: 600, color: '#2D2519', margin: '0 0 4px' } }, namePart),
                React.createElement('p', { style: { fontSize: 13, color: '#9A8A72', margin: '0 0 10px' } }, user),
                React.createElement('span', { style: { display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', background: isCiam ? 'rgba(61,92,61,.1)' : 'rgba(107,91,69,.1)', color: isCiam ? '#3D5C3D' : '#6B5B45', border: '1px solid ' + (isCiam ? 'rgba(61,92,61,.2)' : 'rgba(107,91,69,.2)') } },
                    isCiam ? 'Guest Access' : 'Staff Access'
                )
            )
        ),

        // Identity details
        React.createElement('div', { className: 'animate-up', style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, overflow: 'hidden', marginBottom: 14, boxShadow: '0 1px 6px rgba(44,37,25,.04)', animationDelay: '80ms' } },
            React.createElement('div', { style: { padding: '13px 24px', borderBottom: '1px solid #EDE8E0', background: '#FAF8F5', display: 'flex', alignItems: 'center', gap: 8 } },
                React.createElement('p', { style: { fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.1em', margin: 0 } }, 'Identity Details')
            ),
            React.createElement('div', { style: { padding: '4px 24px 16px' } },
                loading
                    ? React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 8, padding: '20px 0', color: '#9A8A72', fontSize: 13 } }, React.createElement(Spinner), ' Loading...')
                    : rows.map(function (r) { return React.createElement(InfoRow, { key: r.label, label: r.label, value: r.value }); })
            )
        ),

        // Dataverse access
        React.createElement('div', { className: 'animate-up', style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, overflow: 'hidden', marginBottom: 24, boxShadow: '0 1px 6px rgba(44,37,25,.04)', animationDelay: '160ms' } },
            React.createElement('div', { style: { padding: '13px 24px', borderBottom: '1px solid #EDE8E0', background: '#FAF8F5' } },
                React.createElement('p', { style: { fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.1em', margin: 0 } }, 'Dataverse Access')
            ),
            React.createElement('div', { style: { padding: 24, display: 'flex', alignItems: 'flex-start', gap: 16 } },
                React.createElement('div', { style: { width: 40, height: 40, borderRadius: 2, background: isCiam ? 'rgba(61,92,61,.08)' : 'rgba(107,91,69,.08)', border: '1px solid ' + (isCiam ? 'rgba(61,92,61,.15)' : 'rgba(107,91,69,.15)'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 } },
                    React.createElement('svg', { width: 18, height: 18, fill: 'none', viewBox: '0 0 24 24', stroke: isCiam ? '#3D5C3D' : '#6B5B45', strokeWidth: '1.5' },
                        React.createElement('path', { strokeLinecap: 'round', strokeLinejoin: 'round', d: isCiam ? 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' : 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' })
                    )
                ),
                React.createElement('div', null,
                    React.createElement('p', { style: { fontSize: 14, fontWeight: 500, color: '#2D2519', margin: '0 0 6px' } }, isCiam ? 'Application User (Service Account)' : 'On-Behalf-Of (Your Identity)'),
                    React.createElement('p', { style: { fontSize: 13, color: '#9A8A72', margin: 0, lineHeight: 1.65 } },
                        isCiam
                            ? 'Your requests are processed via a dedicated service account with scoped permissions, ensuring secure guest access to relevant data.'
                            : 'Dataverse recognises you as ' + user + '. Your own Dataverse security roles control exactly what data you can access.'
                    )
                )
            )
        ),

        // Sign out
        React.createElement('div', { className: 'animate-up', style: { animationDelay: '240ms' } },
            React.createElement('a', {
                href: '/Logout', style: { display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 2, fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '.06em', background: 'transparent', color: '#8B4040', border: '1px solid rgba(139,64,64,.25)', textDecoration: 'none', transition: 'all .15s' },
                onMouseOver: function (e) { e.currentTarget.style.background = 'rgba(139,64,64,.06)'; },
                onMouseOut: function (e) { e.currentTarget.style.background = 'transparent'; }
            },
                React.createElement('svg', { width: 14, height: 14, fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', strokeWidth: '1.5' },
                    React.createElement('path', { strokeLinecap: 'round', strokeLinejoin: 'round', d: 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1' })
                ),
                'Sign Out'
            )
        )
    );
}

ReactDOM.createRoot(document.getElementById('profile-root')).render(React.createElement(ProfilePage));
