import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode
} from "react"
import { Link, useNavigate, useRouterState } from "@tanstack/react-router"
import toast from "react-hot-toast"
import { useAuth } from "@/features/auth/hooks"
import { DISH_TYPES } from "@recipes/constants/dish-types"
import { Role } from "@/features/auth/contract"

function Icon({
  name,
  size = 20
}: {
  name: keyof typeof ICONS
  size?: number
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </svg>
  )
}
const ICONS = {
  recipes: (
    <path d="M5 10h14v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3ZM2 10h20M9 6V4M15 6V4" />
  ),
  collections: <path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2ZM9 4v16" />,
  plan: (
    <path d="M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM4 10h16M9 3v4M15 3v4" />
  ),
  lists: (
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0" />
  ),
  user: <path d="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM4 21c1-5 15-5 16 0" />,
  search: <path d="M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14ZM20 20l-4-4" />,
  plus: <path d="M12 5v14M5 12h14" />
}

const PERSONAL = [
  ["/collections/mine", "Collections", "collections"],
  ["/meal-plan", "Planning", "plan"],
  ["/shopping-lists", "Courses", "lists"]
] as const

const MAIN_TYPES = DISH_TYPES.slice(0, 3)
const OTHER_TYPES = DISH_TYPES.slice(3)

function SearchForm({ id }: { id: string }) {
  const [value, setValue] = useState("")
  const navigate = useNavigate()
  function submit(e: FormEvent) {
    e.preventDefault()
    void navigate({
      to: "/recipes",
      search: value.trim() ? { search: value.trim() } : {}
    })
  }
  return (
    <form onSubmit={submit} className="s-search" role="search">
      <label htmlFor={id}>
        <Icon name="search" />
        <span className="sr-only">Rechercher une recette</span>
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Rechercher"
      />
      <button type="submit">Chercher</button>
    </form>
  )
}

export default function SiteHeader() {
  const { user, isLoading, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  const { pathname, search } = useRouterState({ select: (s) => s.location })
  const category = (search as { category?: string }).category
  const current = pathname === "/recipes" ? (category ?? "all") : undefined

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", close)
    return () => document.removeEventListener("mousedown", close)
  }, [])

  async function handleLogout() {
    try {
      await logout()
      toast.success("Déconnexion réussie")
      await navigate({ to: "/" })
    } catch {
      toast.error("Erreur lors de la déconnexion")
    }
  }

  // The section, so that a collection or a list also lights up its link
  const isIn = (to: string) =>
    pathname.startsWith(`/${to.split("/")[1]}`) || undefined
  const inRecipes = pathname === "/" || pathname.startsWith("/recipes")
  let account: ReactNode = null
  if (!isLoading)
    account = user ? (
      <>
        <Link
          to="/recipes/add"
          className="s-add"
          aria-label="Ajouter une recette"
        >
          <Icon name="plus" />
          <span>Ajouter une recette</span>
        </Link>
        <div className="s-user" ref={menu}>
          <button
            type="button"
            aria-label="Mon compte"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="" />
            ) : (
              user.name.charAt(0).toUpperCase()
            )}
          </button>
          {open && (
            <div className="s-menu" onClick={() => setOpen(false)}>
              <p>
                <b>{user.name}</b>
              </p>
              <Link to="/profile">Mon profil</Link>
              {user.role === Role.ADMIN && (
                <Link to="/admin">Administration</Link>
              )}
              <button type="button" onClick={handleLogout}>
                Déconnexion
              </button>
            </div>
          )}
        </div>
      </>
    ) : (
      <>
        <Link to="/login" className="s-login">
          Connexion
        </Link>
        <Link to="/register" className="s-add">
          <span>S&apos;inscrire</span>
        </Link>
      </>
    )

  return (
    <>
      <header className="s-head print:hidden">
        <div className="s-row">
          <Link to="/" className="s-logo">
            La tablée
          </Link>
          <nav className="s-nav" aria-label="Principal">
            <DishLink current={current} value="all" label="Toutes" />
            {MAIN_TYPES.map(([value, label]) => (
              <DishLink
                key={value}
                current={current}
                value={value}
                label={label}
              />
            ))}
            <OtherTypes current={current} />
          </nav>
          {user ? (
            <nav className="s-nav s-mine" aria-label="Mon espace">
              {PERSONAL.map(([to, label]) => (
                <Link key={to} to={to} data-on={isIn(to)}>
                  {label}
                </Link>
              ))}
            </nav>
          ) : (
            <nav className="s-nav s-mine" aria-label="Découvrir">
              <Link to="/collections" data-on={isIn("/collections")}>
                Collections
              </Link>
            </nav>
          )}
          <SearchForm id="search-head" />
          <div className="s-account">{account}</div>
        </div>
      </header>
      {(pathname === "/" || pathname === "/recipes") && (
        <CategoryNav current={current} />
      )}
      <nav className="s-tabs print:hidden" aria-label="Navigation mobile">
        <Link to="/recipes" data-on={inRecipes || undefined}>
          <Icon name="recipes" size={24} />
          Recettes
        </Link>
        {user ? (
          <>
            {PERSONAL.map(([to, label, icon]) => (
              <Link key={to} to={to} data-on={isIn(to)}>
                <Icon name={icon} size={24} />
                {label}
              </Link>
            ))}
            <Link
              to="/profile"
              data-on={pathname.startsWith("/profile") || undefined}
            >
              <Icon name="user" size={24} />
              Profil
            </Link>
          </>
        ) : (
          <>
            <Link to="/collections" data-on={isIn("/collections")}>
              <Icon name="collections" size={24} />
              Collections
            </Link>
            <Link to="/login">
              <Icon name="user" size={24} />
              Connexion
            </Link>
          </>
        )}
      </nav>
    </>
  )
}

function DishLink({
  current,
  value,
  label
}: {
  current?: string
  value: string
  label: string
}) {
  return (
    <Link
      to="/recipes"
      search={value === "all" ? {} : { category: value }}
      data-on={current === value || undefined}
    >
      {label}
    </Link>
  )
}

/** The less common types of dishes, behind one button that names the open one. */
function OtherTypes({ current }: { current?: string }) {
  const menu = useRef<HTMLDetailsElement>(null)
  const active = OTHER_TYPES.find(([value]) => value === current)

  useEffect(() => {
    const close = (e: Event) => {
      if (!menu.current) return
      const outside = !menu.current.contains(e.target as Node)
      if (e instanceof KeyboardEvent ? e.key === "Escape" : outside)
        menu.current.open = false
    }
    const events = ["mousedown", "focusin", "keydown"]
    events.forEach((name) => document.addEventListener(name, close))
    return () =>
      events.forEach((name) => document.removeEventListener(name, close))
  }, [])

  return (
    <details className="s-more" ref={menu}>
      <summary data-on={active ? true : undefined}>
        {active?.[1] ?? "Plus"}
        <svg
          aria-hidden="true"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div
        onClick={() => {
          if (menu.current) menu.current.open = false
        }}
      >
        {OTHER_TYPES.map(([value, label]) => (
          <DishLink key={value} current={current} value={value} label={label} />
        ))}
      </div>
    </details>
  )
}

/** Same links on phones and tablets, as one line to swipe. */
function CategoryNav({ current }: { current?: string }) {
  return (
    <nav className="s-cats print:hidden" aria-label="Types de plats">
      <div>
        <DishLink current={current} value="all" label="Toutes" />
        {DISH_TYPES.map(([value, label]) => (
          <DishLink key={value} current={current} value={value} label={label} />
        ))}
      </div>
    </nav>
  )
}
