import { z } from 'zod'
import { ingredientSchema, quantitySchema, recipeSchema } from './schemas'

export const onboardingIngredientSchema = ingredientSchema.and(
  z.object({ quantity: quantitySchema.positive() }),
)
export const onboardingMenuSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  ingredients: z.array(onboardingIngredientSchema).min(1),
})
export type OnboardingMenu = z.infer<typeof onboardingMenuSchema>
export const initialKitchenSchema = z
  .object({ ingredients: z.array(ingredientSchema), recipe: recipeSchema.nullable() })
  .superRefine((v, ctx) => {
    if (new Set(v.ingredients.map((i) => i.id)).size !== v.ingredients.length)
      ctx.addIssue({ code: 'custom', message: 'Bahan tidak boleh berulang.' })
    if (v.recipe?.lines.some((l) => !v.ingredients.some((i) => i.id === l.ingredientId)))
      ctx.addIssue({ code: 'custom', message: 'Bahan resep belum dicatat.' })
  })
export type InitialKitchen = z.infer<typeof initialKitchenSchema>
