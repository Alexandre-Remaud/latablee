import { Link } from "@tanstack/react-router"
import type { Recipe } from "@recipes/contract"
import { CategoryNav, SearchForm } from "./SiteHeader"

const MAX_PLATES = 7

export default function HomeHero({ recipes }: { recipes: Recipe[] }) {
  const plates = recipes.filter((r) => r.imageMediumUrl).slice(0, MAX_PLATES)

  return (
    <div className="bleed">
      <section className="hero">
        <div className="hero-text">
          <h1>À table, il y en a pour tout le monde</h1>
          <p>Retrouvez toutes vos recettes au même endroit.</p>
          <SearchForm id="search-hero" />
        </div>
        <div className="hero-photos">
          {plates.map((recipe) => (
            <Link
              key={recipe._id}
              to="/recipes/$id"
              params={{ id: recipe._id }}
              className="hero-photo"
            >
              <img src={recipe.imageMediumUrl} alt={recipe.title} />
            </Link>
          ))}
        </div>
      </section>
      <CategoryNav current="home" />
    </div>
  )
}
