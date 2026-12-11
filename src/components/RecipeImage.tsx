import { useState } from 'react'
import type { Recipe } from '../lib/types'
import { PlateArt } from './PlateArt'

/** Shows the recipe photo if one is configured and loads; otherwise the generated plate. */
export function RecipeImage({ recipe, className = '' }: { recipe: Recipe; className?: string }) {
  const [failed, setFailed] = useState(false)
  if (recipe.image && !failed) {
    return (
      <img src={recipe.image} alt={recipe.title} loading="lazy" onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${className}`} />
    )
  }
  return <PlateArt recipe={recipe} className={`h-full w-full ${className}`} />
}
