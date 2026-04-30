import { NavLink } from 'react-router-dom';

const navSections = [
  {
    label: 'Principal',
    items: [
      { to: '/dashboard', label: 'Resumen' },
      { to: '/recetas', label: 'Recetas' },
      { to: '/ingredientes', label: 'Ingredientes' },
    ],
  },
  {
    label: 'Finanzas',
    items: [
      { to: '/precios', label: 'Precios' },
    ],
  },
];

export default function Sidebar() {
  return (
    <aside className="w-[220px] min-h-screen border-r border-border flex flex-col flex-shrink-0 py-8 px-5">
      <div className="text-[15px] font-semibold tracking-[0.04em] uppercase text-ink mb-8">
        Carola
      </div>

      {navSections.map((section) => (
        <div key={section.label} className="mb-2">
          <span className="block text-2xs font-medium uppercase tracking-[0.08em] text-ink-subtle px-3 mb-1.5 mt-4">
            {section.label}
          </span>
          {section.items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `block px-3 py-2 rounded text-[13.5px] transition-colors duration-150 ${
                  isActive
                    ? 'bg-ink text-white'
                    : 'text-ink-muted hover:bg-surface hover:text-ink'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      ))}
    </aside>
  );
}
