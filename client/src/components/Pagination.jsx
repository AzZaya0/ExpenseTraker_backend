/** Bootstrap pagination. Shows the first, last and nearby pages, with gaps as "...". */
export default function Pagination({ current, last, onChange }) {
    if (last <= 1) return null;

    const pages = [];
    for (let n = 1; n <= last; n++) {
        if (n === 1 || n === last || Math.abs(n - current) <= 2) pages.push(n);
        else if (pages[pages.length - 1] !== '...') pages.push('...');
    }

    const item = (label, page, { disabled = false, active = false } = {}) => (
        <li key={`${label}-${page}`} className={`page-item${disabled ? ' disabled' : ''}${active ? ' active' : ''}`}>
            <button className="page-link" disabled={disabled} onClick={() => onChange(page)}>{label}</button>
        </li>
    );

    return (
        <nav>
            <ul className="pagination mb-0">
                {item('‹', current - 1, { disabled: current === 1 })}
                {pages.map((page, i) =>
                    page === '...'
                        ? <li key={`gap-${i}`} className="page-item disabled"><span className="page-link">...</span></li>
                        : item(page, page, { active: page === current }),
                )}
                {item('›', current + 1, { disabled: current === last })}
            </ul>
        </nav>
    );
}
