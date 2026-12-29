// import { Package } from 'lucide-react'
// import chicken from '@/assets/takita/ingredients/ayam-ras.svg'
// import chili from '@/assets/takita/ingredients/cabai-merah.svg'
// import rice from '@/assets/takita/ingredients/beras.svg'
// import oil from '@/assets/takita/ingredients/minyak-goreng.svg'
// import egg from '@/assets/takita/ingredients/telur-ayam.png'
// import onion from '@/assets/takita/ingredients/bawang-merah.png'
// import garlic from '@/assets/takita/ingredients/bawang-putih.png'
// import { cn } from '@/lib/utils'

// const images = [
//   ['ayam', chicken],
//   ['cabai', chili],
//   ['beras', rice],
//   ['minyak', oil],
//   ['telur', egg],
//   ['bawang merah', onion],
//   ['bawang putih', garlic],
// ]
// export function IngredientIcon({ name, className }: { name: string; className?: string }) {
//   const image = images.find(([word]) => name.toLowerCase().includes(word))?.[1]
//   return image ? (
//     <img src={image} alt="" className={cn('size-10 shrink-0 object-contain', className)} />
//   ) : (
//     <Package
//       aria-hidden="true"
//       className={cn('size-10 shrink-0 rounded-control bg-blue-soft p-2 text-action', className)}
//     />
//   )
// }
