import type { Role } from "@/features/auth/contract"

type TopRecipe = { _id: string; title: string }

export type AdminStats = {
  usersCount: number
  recipesCount: number
  reviewsCount: number
  newUsersThisWeek: number
  newUsersThisMonth: number
  newRecipesThisWeek: number
  newRecipesThisMonth: number
  topRatedRecipes: (TopRecipe & {
    averageRating: number
    ratingsCount: number
  })[]
  topFavoritedRecipes: (TopRecipe & { favoritesCount: number })[]
}

export type AdminUser = {
  _id: string
  name: string
  email: string
  role: Role
  createdAt: string
  recipesCount: number
}

export type AdminReview = {
  _id: string
  rating: number
  comment?: string
  createdAt: string
  user?: { _id: string; name: string }
  recipe?: { _id: string; title: string }
}

export type Page<T> = { data: T[]; total: number }
