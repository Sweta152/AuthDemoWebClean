function ItineraryModal(p) {
    var i = p.item;
    if (!i) return null;

    function row(label, val) {
        if (!val && val !== 0) return null;
        return React.createElement('div', {
            style: {
                display: 'flex',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid #F5F0EA',
                fontSize: 13
            }
        },
            React.createElement('span', { style: { color: '#9A8A72' } }, label),
            React.createElement('span', { style: { color: '#2D2519' } }, val)
        );
    }

    return React.createElement('div', {
        onClick: function (e) { if (e.target === e.currentTarget) p.onClose(); },
        style: {
            position: 'fixed', inset: 0,
            background: 'rgba(45,37,25,.45)',
            display: 'flex', justifyContent: 'center', alignItems: 'center'
        }
    },
        React.createElement('div', {
            style: {
                background: '#FAF7F2',
                padding: 20,
                width: 400,
                border: '1px solid #EDE8E0'
            }
        },
            React.createElement('h3', null, i.ce_id),

            row('ID', i.ce_id),
            row('Departure Date', i.ce_departuredate),
            row('Arrival Date', i.ce_arrivalate),
            row('Departure City', i.ce_departurecity),

            React.createElement('button', { onClick: p.onClose }, 'Close')
        )
    );
}