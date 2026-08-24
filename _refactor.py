import io, sys

p = 'assets/css/style.css'
s = open(p, encoding='utf-8', newline='').read()
assert '\r' not in s, 'CRLF present'
R = []


def rep(a, b):
    R.append((a, b))


# ---- text on dark / accent fills ---------------------------------------
rep('color: #fff;', 'color: var(--text-invert);')
rep('background: #fff;', 'background: var(--text-invert);')
rep('color: #94a3b8;', 'color: var(--on-dark-muted);')
rep('color: #cbd5e1;', 'color: var(--on-dark);')
rep('color: #e2e8f0;', 'color: var(--on-dark);')
rep('color: #dbeafe;', 'color: var(--on-dark);')
rep('color: rgba(255, 255, 255, 0.78);', 'color: var(--on-dark-soft);')
rep('color: rgba(255, 255, 255, 0.6);', 'color: var(--on-dark-soft);')
rep('color: rgba(255, 255, 255, 0.45);', 'color: var(--on-dark-soft);')
rep('color: rgba(255, 255, 255, 0.32);', 'color: var(--on-dark-line-3);')

# ---- accent on dark surfaces (the dark ink tier is unreadable there) ----
rep('color: var(--accent-hover);', 'color: var(--accent-on-dark);')
rep('stroke: var(--accent-hover);', 'stroke: var(--accent-on-dark);')
rep('  background: var(--accent-hover);\n  transition: width var(--t-base) var(--ease-out);',
    '  background: var(--accent-on-dark);\n  transition: width var(--t-base) var(--ease-out);')

# ---- translucent overlays on dark surfaces -----------------------------
for a, b in [('0.03', '1'), ('0.04', '1'), ('0.05', '1'), ('0.06', '2'),
             ('0.07', '2'), ('0.08', '2'), ('0.12', '3'), ('0.16', '3')]:
    rep('background: rgba(255, 255, 255, %s);' % a,
        'background: var(--on-dark-%s);' % b)
rep('background-color: rgba(255, 255, 255, 0.16);', 'background-color: var(--on-dark-3);')
rep('background: rgba(255, 255, 255, 0.86);', 'background: var(--glass-bg-strong);')
rep('border-color: rgba(255, 255, 255, 0.08);', 'border-color: var(--on-dark-line);')
rep('border-color: rgba(255, 255, 255, 0.16);', 'border-color: var(--on-dark-line-2);')
rep('border-color: rgba(255, 255, 255, 0.18);', 'border-color: var(--on-dark-line-2);')
rep('border-color: rgba(255, 255, 255, 0.32);', 'border-color: var(--on-dark-line-3);')
rep('border-color: rgba(255, 255, 255, 0.4);', 'border-color: var(--on-dark-line-3);')
rep('border-color: rgba(59, 130, 246, 0.4);', 'border-color: var(--on-dark-line-accent);')
for a, t in [('0.06', 'line'), ('0.08', 'line'), ('0.1', 'line'),
             ('0.12', 'line'), ('0.14', 'line-2')]:
    rep('border: 1px solid rgba(255, 255, 255, %s);' % a,
        'border: 1px solid var(--on-dark-%s);' % t)
rep('border-top: 1px solid rgba(255, 255, 255, 0.1);', 'border-top: 1px solid var(--on-dark-line);')
rep('border-top: 1px solid rgba(255, 255, 255, 0.08);', 'border-top: 1px solid var(--on-dark-line);')
rep('stroke: rgba(255, 255, 255, 0.15);', 'stroke: var(--on-dark-3);')
rep('rgba(255, 255, 255, 0.12) 1px,', 'var(--on-dark-line-2) 1px,')
rep('    rgba(255, 255, 255, 0.4),\n    transparent',
    '    var(--on-dark-line-3),\n    transparent')
rep('rgba(148, 163, 184, 0.07)', 'var(--grid-line)')
rep('background: rgba(15, 23, 42, 0.45);', 'background: var(--scrim);')

# ---- ambient decoration ------------------------------------------------
rep('background: rgba(37, 99, 235, 0.42);', 'background: var(--blob-a);')
rep('background: rgba(59, 130, 246, 0.3);', 'background: var(--blob-b);')
rep('background: rgba(16, 185, 129, 0.16);', 'background: var(--blob-c);')
rep('background: rgba(37, 99, 235, 0.4);', 'background: var(--accent-400);')
rep('    rgba(59, 130, 246, 0.16) 0%,\n    rgba(59, 130, 246, 0) 65%',
    '    var(--accent-160) 0%,\n    var(--accent-000) 65%')

# ---- elevation ---------------------------------------------------------
rep('box-shadow: 0 6px 18px rgba(37, 99, 235, 0.24);', 'box-shadow: var(--sh-accent-sm);')
rep('box-shadow: 0 6px 18px rgba(15, 23, 42, 0.18);', 'box-shadow: var(--sh-dark-sm);')
rep('box-shadow: 0 14px 32px rgba(15, 23, 42, 0.24);', 'box-shadow: var(--sh-dark-md);')
rep('box-shadow: 0 24px 60px rgba(2, 6, 23, 0.4);', 'box-shadow: var(--sh-panel);')
rep('box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.6);', 'box-shadow: 0 0 0 0 var(--success-600);')

# ---- go-green band -----------------------------------------------------
rep('background: linear-gradient(150deg, #064e3b 0%, #065f46 55%, #047857 100%);',
    'background: var(--grad-green);')
rep('color: #d1fae5;', 'color: var(--on-green);')
rep('color: #a7f3d0;', 'color: var(--on-green-muted);')
rep('color: #6ee7b7;', 'color: var(--on-green-accent);')
rep('background: #6ee7b7;', 'background: var(--on-green-accent);')

# ---- status colours ----------------------------------------------------
rep('color: #047857;', 'color: var(--success-ink);')
rep('color: #065f46;', 'color: var(--success-deep);')
rep('border: 1px solid rgba(16, 185, 129, 0.24);', 'border: 1px solid var(--success-line);')
rep('border-color: #ef4444;', 'border-color: var(--danger);')
rep('box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);', 'box-shadow: 0 0 0 4px var(--danger-120);')
rep('color: #dc2626;', 'color: var(--danger-ink);')
rep('background: rgba(239, 68, 68, 0.08);', 'background: var(--danger-080);')
rep('color: #991b1b;', 'color: var(--danger-deep);')
rep('border: 1px solid rgba(239, 68, 68, 0.22);', 'border: 1px solid var(--danger-line);')
rep('color: #f59e0b;', 'color: var(--star);')

# ---- light neutral fills ----------------------------------------------
rep('background: linear-gradient(150deg, #f1f5f9 0%, #e2e8f0 100%);',
    'background: var(--grad-surface);')
rep('rgba(226, 232, 240, 0.9)', 'var(--border)')

# ---- inline SVG data URIs (cannot read a custom property) -------------
rep("stroke='%2310b981'", "stroke='%23047857'")
rep("stroke='%2364748b'", "stroke='%2348586b'")

# ---- accent used as TEXT -> darker ink tier ---------------------------
rep('.text-accent {\n  color: var(--accent);',
    '.text-accent {\n  color: var(--accent-ink);')
rep('.link-underline {\n  position: relative;\n  color: var(--accent);',
    '.link-underline {\n  position: relative;\n  color: var(--accent-ink);')
rep('  text-transform: uppercase;\n  color: var(--accent);\n  margin-bottom: var(--sp-4);\n}\n\n.eyebrow::before {',
    '  text-transform: uppercase;\n  color: var(--accent-ink);\n  margin-bottom: var(--sp-4);\n}\n\n.eyebrow::before {')
rep('.btn-outline:hover {\n  border-color: var(--accent);\n  color: var(--accent);',
    '.btn-outline:hover {\n  border-color: var(--accent);\n  color: var(--accent-ink);')
rep('  background: var(--accent-080);\n  color: var(--accent);\n}\n\n.badge--success {',
    '  background: var(--accent-080);\n  color: var(--accent-ink);\n}\n\n.badge--success {')
rep('.nav__link:hover,\n.nav__link:focus-visible {\n  color: var(--accent);\n}',
    '.nav__link:hover,\n.nav__link:focus-visible {\n  color: var(--accent-ink);\n}')
rep('.nav__link.is-active {\n  color: var(--accent);\n  font-weight: 600;\n}',
    '.nav__link.is-active {\n  color: var(--accent-ink);\n  font-weight: 600;\n}')
rep('  color: var(--accent);\n  margin-bottom: 4px;\n}\n\n.float-card span {',
    '  color: var(--accent-ink);\n  margin-bottom: 4px;\n}\n\n.float-card span {')
rep('  color: var(--accent);\n  margin-bottom: var(--sp-2);\n}\n\n.tl-item h3 {',
    '  color: var(--accent-ink);\n  margin-bottom: var(--sp-2);\n}\n\n.tl-item h3 {')
rep('.marquee__item:hover {\n  color: var(--accent);',
    '.marquee__item:hover {\n  color: var(--accent-ink);')
rep('.chip:hover {\n  border-color: var(--accent);\n  color: var(--accent);\n}',
    '.chip:hover {\n  border-color: var(--accent);\n  color: var(--accent-ink);\n}')
rep('  color: var(--accent);\n  margin-bottom: 8px;\n}\n\n.product-card h3 {',
    '  color: var(--accent-ink);\n  margin-bottom: 8px;\n}\n\n.product-card h3 {')
rep('.acc-trigger:hover {\n  color: var(--accent);',
    '.acc-trigger:hover {\n  color: var(--accent-ink);')
rep('.acc-item.is-open .acc-trigger {\n  color: var(--accent);\n}',
    '.acc-item.is-open .acc-trigger {\n  color: var(--accent-ink);\n}')
rep('.field label .req {\n  color: var(--accent);\n}',
    '.field label .req {\n  color: var(--accent-ink);\n}')
rep('.contact-card a:hover {\n  color: var(--accent);\n}',
    '.contact-card a:hover {\n  color: var(--accent-ink);\n}')
rep('.breadcrumb--light a:hover {\n  color: var(--accent);\n}',
    '.breadcrumb--light a:hover {\n  color: var(--accent-ink);\n}')
rep('.fab__action:hover {\n  border-color: var(--accent);\n  color: var(--accent);',
    '.fab__action:hover {\n  border-color: var(--accent);\n  color: var(--accent-ink);')
rep('.prose a {\n  color: var(--accent);',
    '.prose a {\n  color: var(--accent-ink);')

# ---- success as an icon colour on light surfaces ----------------------
rep('.icon-box--success {\n  background: var(--success-100);\n  color: var(--success);\n}',
    '.icon-box--success {\n  background: var(--success-100);\n  color: var(--success-ink);\n}')
rep('.card:hover .icon-box--success {\n  background: var(--success);',
    '.card:hover .icon-box--success {\n  background: var(--success-ink);')
rep('.tick {\n  color: var(--success);',
    '.tick {\n  color: var(--success-ink);')

miss = []
for a, b in R:
    if s.count(a) == 0:
        miss.append(a[:70].replace('\n', '\\n'))
    s = s.replace(a, b)
open(p, 'w', encoding='utf-8', newline='').write(s)
print('MISSED:', len(miss))
for m in miss:
    print('  !', m)