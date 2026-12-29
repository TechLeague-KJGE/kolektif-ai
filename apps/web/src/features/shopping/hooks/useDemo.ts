import { useQuery, useMutation } from '@tanstack/react-query'
import { getPrices, estimate, isMock } from '../api/demo'
export function useDemo() {
  const prices = useQuery({
    queryKey: ['demo', 'prices', isMock],
    queryFn: ({ signal }) => getPrices(signal),
  })
  const calculation = useMutation({ mutationFn: estimate })
  return { prices, calculation }
}
