import { Link } from "@tanstack/react-router"
import { DISH_TYPES } from "@recipes/constants/dish-types"
import type { Recipe } from "@recipes/contract"
import { getBestRated } from "./selection"

/** One photo per type of dish, to jump straight to it. */
export default function CategoryRail({ recipes }: { recipes: Recipe[] }) {
  const ranked = [...getBestRated(recipes), ...recipes]

  return (
    <nav className="rounds" aria-label="Types de plats">
      {DISH_TYPES.map(([value, label]) => {
        const photo = ranked.find(
          (recipe) => recipe.category === value && recipe.imageMediumUrl
        )?.imageMediumUrl
        return (
          <Link key={value} to="/recipes" search={{ category: value }}>
            {photo && <img src={photo} alt="" />}
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
