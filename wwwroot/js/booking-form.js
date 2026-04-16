/* wwwroot/js/booking-form.js — Guest Booking Submission Form */
var useState = React.useState;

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

function F(label, value, onChange, type, required) {
    return React.createElement('div', null,
        React.createElement('label', { style: { display: 'block', fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 5 } }, label + (required ? ' *' : '')),
        React.createElement('input', { type: type || 'text', value: value, onChange: function (e) { onChange(e.target.value); }, required: required || false, className: 'inp' })
    );
}

function TA(label, value, onChange) {
    return React.createElement('div', { style: { gridColumn: '1/-1' } },
        React.createElement('label', { style: { display: 'block', fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 5 } }, label),
        React.createElement('textarea', { value: value, onChange: function (e) { onChange(e.target.value); }, rows: 3, className: 'inp', style: { resize: 'vertical', width: '100%' } })
    );
}

function emptyTraveller() {
    return { firstName: '', lastName: '', email: '', phone: '', passportNumber: '', dietary: '', allergies: '', roomType: '', notes: '' };
}

function BookingForm() {
    var [step, setStep] = useState(1); // 1=trip details, 2=travellers, 3=confirm, 4=success
    var [submitting, setSubmitting] = useState(false);
    var [error, setError] = useState(null);

    // Step 1 — trip details
    var [destination, setDestination] = useState('');
    var [departure, setDeparture] = useState('');
    var [returnDate, setReturnDate] = useState('');
    var [special, setSpecial] = useState('');

    // Step 2 — travellers
    var [travellers, setTravellers] = useState([emptyTraveller()]);

    function updateTraveller(i, k, v) {
        setTravellers(function (prev) {
            var next = prev.map(function (t) { return Object.assign({}, t); });
            next[i][k] = v;
            return next;
        });
    }

    function addTraveller() { setTravellers(function (p) { return p.concat([emptyTraveller()]); }); }
    function removeTraveller(i) { setTravellers(function (p) { return p.filter(function (_, idx) { return idx !== i; }); }); }

    function submit() {
        setSubmitting(true); setError(null);
        apiFetch('/api/bookings', {
            method: 'POST',
            body: JSON.stringify({
                destination: destination,
                departureDate: departure,
                returnDate: returnDate,
                specialRequirements: special,
                travellers: travellers,
            })
        })
            .then(function () { setStep(4); })
            .catch(function (e) { setError(e.message); setSubmitting(false); });
    }

    var stepLabels = ['Trip Details', 'Travellers', 'Review & Submit'];

    // Progress bar
    var ProgressBar = React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: 0, marginBottom: 32 } },
        stepLabels.map(function (label, i) {
            var active = step === i + 1;
            var done = step > i + 1;
            var color = done || active ? '#B8922A' : '#EDE8E0';
            var textCol = active ? '#2D2519' : done ? '#6B5B45' : '#BDB0A0';
            return React.createElement('div', { key: i, style: { display: 'flex', alignItems: 'center', flex: 1 } },
                React.createElement('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 } },
                    React.createElement('div', { style: { width: 28, height: 28, borderRadius: '50%', background: done || active ? '#6B5B45' : '#F5F0EA', border: '2px solid ' + color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: done || active ? '#FAF7F2' : '#BDB0A0', marginBottom: 4 } }, done ? '✓' : String(i + 1)),
                    React.createElement('span', { style: { fontSize: 10, fontWeight: 600, color: textCol, textTransform: 'uppercase', letterSpacing: '.06em', whiteSpace: 'nowrap' } }, label)
                ),
                i < 2 && React.createElement('div', { style: { flex: 1, height: 2, background: done ? '#B8922A' : '#EDE8E0', margin: '0 8px', marginBottom: 18 } })
            );
        })
    );

    if (step === 4) return React.createElement('div', { style: { maxWidth: 560, margin: '0 auto', textAlign: 'center', padding: '60px 20px' } },
        React.createElement('div', { style: { width: 64, height: 64, borderRadius: '50%', background: 'rgba(61,92,61,.1)', border: '2px solid rgba(61,92,61,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 24 } }, '✓'),
        React.createElement('h2', { className: 'serif', style: { fontSize: 26, fontWeight: 600, color: '#2D2519', marginBottom: 10 } }, 'Booking Submitted'),
        React.createElement('p', { style: { fontSize: 14, color: '#9A8A72', lineHeight: 1.7, marginBottom: 28 } }, 'Thank you! Your booking enquiry has been received. The Classic Escapes team will review your request and be in touch within 2 business days.'),
        React.createElement('a', { href: '/Bookings', style: { display: 'inline-block', padding: '11px 24px', background: '#6B5B45', color: '#FAF7F2', borderRadius: 2, textDecoration: 'none', fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '.06em' } }, 'View My Bookings')
    );

    return React.createElement('div', { style: { maxWidth: 700, margin: '0 auto' } },
        ProgressBar,
        React.createElement('div', { style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, padding: 36, boxShadow: '0 1px 6px rgba(44,37,25,.04)' } },
            error && React.createElement('div', { style: { marginBottom: 20, padding: '10px 14px', background: 'rgba(139,64,64,.06)', border: '1px solid rgba(139,64,64,.15)', borderRadius: 2, color: '#8B4040', fontSize: 13 } }, error),

            // Step 1 — Trip details
            step === 1 && React.createElement('div', null,
                React.createElement('h3', { className: 'serif', style: { fontSize: 18, fontWeight: 600, color: '#2D2519', marginBottom: 4 } }, 'Where would you like to go?'),
                React.createElement('hr', { style: { height: 1, background: 'linear-gradient(90deg,#B8922A,#D4A843 30%,transparent)', border: 'none', margin: '0 0 24px' } }),
                React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr', gap: 14, marginBottom: 14 } },
                    F('Destination', destination, setDestination, 'text', true)
                ),
                React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 } },
                    F('Departure Date', departure, setDeparture, 'date', true),
                    F('Return Date', returnDate, setReturnDate, 'date', true)
                ),
                TA('Special Requirements or Requests', special, setSpecial),
                React.createElement('div', { style: { display: 'flex', justifyContent: 'flex-end', marginTop: 24 } },
                    React.createElement('button', { onClick: function () { if (destination && departure && returnDate) setStep(2); else setError('Please fill in destination and dates.'); }, className: 'btn-primary', style: { padding: '11px 24px', borderRadius: 2, fontSize: 11, letterSpacing: '.06em' } }, 'NEXT: TRAVELLERS →')
                )
            ),

            // Step 2 — Travellers
            step === 2 && React.createElement('div', null,
                React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 } },
                    React.createElement('h3', { className: 'serif', style: { fontSize: 18, fontWeight: 600, color: '#2D2519', margin: 0 } }, 'Traveller Details'),
                    React.createElement('button', { onClick: addTraveller, className: 'btn-ghost', style: { padding: '6px 14px', borderRadius: 2, fontSize: 12 } }, '+ Add Traveller')
                ),
                React.createElement('hr', { style: { height: 1, background: 'linear-gradient(90deg,#B8922A,#D4A843 30%,transparent)', border: 'none', margin: '0 0 24px' } }),
                travellers.map(function (t, i) {
                    function upd(k) { return function (v) { updateTraveller(i, k, v); }; }
                    return React.createElement('div', { key: i, style: { marginBottom: 24, padding: 20, background: '#FAF8F5', border: '1px solid #EDE8E0', borderRadius: 2 } },
                        React.createElement('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 } },
                            React.createElement('p', { style: { fontSize: 12, fontWeight: 600, color: '#6B5B45', textTransform: 'uppercase', letterSpacing: '.06em', margin: 0 } }, 'Traveller ' + (i + 1)),
                            i > 0 && React.createElement('button', { onClick: function () { removeTraveller(i); }, className: 'btn-danger', style: { padding: '4px 12px', borderRadius: 2, fontSize: 11 } }, 'Remove')
                        ),
                        React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 } },
                            F('First Name', t.firstName, upd('firstName'), 'text', true),
                            F('Last Name', t.lastName, upd('lastName'), 'text', true),
                            F('Email', t.email, upd('email'), 'email', true),
                            F('Phone', t.phone, upd('phone'), 'tel'),
                            F('Passport Number', t.passportNumber, upd('passportNumber')),
                            React.createElement('div', null,
                                React.createElement('label', { style: { display: 'block', fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 5 } }, 'Room Type'),
                                React.createElement('select', { value: t.roomType, onChange: function (e) { upd('roomType')(e.target.value); }, className: 'inp' },
                                    ['', 'Single', 'Twin', 'Double', 'Triple'].map(function (o) { return React.createElement('option', { key: o, value: o }, o || '— Select —'); })
                                )
                            )
                        ),
                        React.createElement('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 14 } },
                            React.createElement('div', null,
                                React.createElement('label', { style: { display: 'block', fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 5 } }, 'Dietary Requirements'),
                                React.createElement('textarea', { value: t.dietary, onChange: function (e) { upd('dietary')(e.target.value); }, rows: 2, className: 'inp', style: { resize: 'vertical' } })
                            ),
                            React.createElement('div', null,
                                React.createElement('label', { style: { display: 'block', fontSize: 10, fontWeight: 600, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 5 } }, 'Allergies'),
                                React.createElement('textarea', { value: t.allergies, onChange: function (e) { upd('allergies')(e.target.value); }, rows: 2, className: 'inp', style: { resize: 'vertical' } })
                            )
                        )
                    );
                }),
                React.createElement('div', { style: { display: 'flex', gap: 10, justifyContent: 'space-between', marginTop: 8 } },
                    React.createElement('button', { onClick: function () { setStep(1); }, className: 'btn-ghost', style: { padding: '11px 20px', borderRadius: 2, fontSize: 12 } }, '← Back'),
                    React.createElement('button', { onClick: function () { setStep(3); }, className: 'btn-primary', style: { padding: '11px 24px', borderRadius: 2, fontSize: 11, letterSpacing: '.06em' } }, 'NEXT: REVIEW →')
                )
            ),

            // Step 3 — Review
            step === 3 && React.createElement('div', null,
                React.createElement('h3', { className: 'serif', style: { fontSize: 18, fontWeight: 600, color: '#2D2519', marginBottom: 4 } }, 'Review Your Booking'),
                React.createElement('hr', { style: { height: 1, background: 'linear-gradient(90deg,#B8922A,#D4A843 30%,transparent)', border: 'none', margin: '0 0 24px' } }),
                React.createElement('div', { style: { background: '#FAF8F5', border: '1px solid #EDE8E0', borderRadius: 2, padding: '16px 20px', marginBottom: 20 } },
                    React.createElement('p', { style: { fontSize: 11, fontWeight: 700, color: '#9A8A72', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 12 } }, 'Trip Summary'),
                    [['Destination', destination], ['Departure', departure], ['Return', returnDate], ['Travellers', String(travellers.length)], special && ['Special Requirements', special]].filter(Boolean).map(function (row) {
                        return React.createElement('div', { key: row[0], style: { display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid #EDE8E0', fontSize: 13 } },
                            React.createElement('span', { style: { color: '#9A8A72', fontWeight: 500 } }, row[0]),
                            React.createElement('span', { style: { color: '#2D2519' } }, row[1])
                        );
                    })
                ),
                travellers.map(function (t, i) {
                    return React.createElement('div', { key: i, style: { background: '#FFFFFF', border: '1px solid #EDE8E0', borderRadius: 2, padding: '14px 20px', marginBottom: 10 } },
                        React.createElement('p', { style: { fontSize: 12, fontWeight: 600, color: '#6B5B45', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 } }, 'Traveller ' + (i + 1) + ': ' + (t.firstName || '') + ' ' + (t.lastName || '')),
                        React.createElement('p', { style: { fontSize: 12, color: '#9A8A72', margin: 0 } }, [t.email, t.phone, t.passportNumber && 'Passport: ' + t.passportNumber].filter(Boolean).join(' · '))
                    );
                }),
                React.createElement('div', { style: { display: 'flex', gap: 10, justifyContent: 'space-between', marginTop: 20 } },
                    React.createElement('button', { onClick: function () { setStep(2); }, className: 'btn-ghost', style: { padding: '11px 20px', borderRadius: 2, fontSize: 12 } }, '← Back'),
                    React.createElement('button', { onClick: submit, disabled: submitting, className: 'btn-primary', style: { padding: '11px 28px', borderRadius: 2, fontSize: 11, letterSpacing: '.06em' } },
                        submitting ? React.createElement('span', { style: { display: 'flex', alignItems: 'center', gap: 8 } }, React.createElement(Spinner, { size: 14, color: '#FAF7F2' }), 'Submitting...') : 'SUBMIT BOOKING'
                    )
                )
            )
        )
    );
}

ReactDOM.createRoot(document.getElementById('booking-form-root')).render(React.createElement(BookingForm));
