import { useRef } from "react"
import { Link } from "@tanstack/react-router"
import type { Recipe } from "@recipes/contract"
import RecipeFacts from "@recipes/RecipeFacts"
import FavoriteButton from "@/features/favorites/FavoriteButton"

const ROW_SIZE = 14

type Props = {
  title: string
  recipes: Recipe[]
  category?: string
  tall?: boolean
}

export default function RecipeRow({ title, recipes, category, tall }: Props) {
  const list = useRef<HTMLUListElement>(null)
  const scroll = (direction: 1 | -1) =>
    list.current?.scrollBy({
      left: direction * list.current.clientWidth * 0.8,
      behavior: "smooth"
    })

  if (!recipes.length) return null

  return (
    <section className="row" data-tall={tall || undefined}>
      <header>
        <h2>{title}</h2>
        {category && (
          <Link
            to="/recipes"
            search={{ category }}
            aria-label={`Tout voir : ${title}`}
          >
            Tout voir
          </Link>
        )}
        <div>
          <button
            type="button"
            aria-label={`${title} : reculer`}
            onClick={() => scroll(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label={`${title} : avancer`}
            onClick={() => scroll(1)}
          >
            ›
          </button>
        </div>
      </header>
      <ul ref={list}>
        {recipes.slice(0, ROW_SIZE).map((recipe) => (
          <li key={recipe._id}>
            <Link to="/recipes/$id" params={{ id: recipe._id }}>
              <div className="pic">
                {recipe.imageMediumUrl ? (
                  <img
                    src={recipe.imageMediumUrl}
                    alt={recipe.title}
                    loading="lazy"
                  />
                ) : (
                  <span className="nophoto" aria-hidden="true">
                    {recipe.title.charAt(0)}
                  </span>
                )}
              </div>
              <h3>{recipe.title}</h3>
              <RecipeFacts recipe={recipe} showCategory={false} />
            </Link>
            <div className="rcard-fav">
              <FavoriteButton
                recipeId={recipe._id}
                initialFavorited={recipe.isFavorited ?? false}
                initialCount={recipe.favoritesCount ?? 0}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
