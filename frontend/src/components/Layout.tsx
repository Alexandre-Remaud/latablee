import { Outlet } from "@tanstack/react-router"
import SiteHeader from "./SiteHeader"

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 py-8 px-4 sm:px-6 print:p-0">
        <Outlet />
      </main>
      <footer className="s-foot print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="font-display">La tablée</span>
          <span className="text-sm">Vos recettes, simplement.</span>
        </div>
      </footer>
    </div>
  )
}
