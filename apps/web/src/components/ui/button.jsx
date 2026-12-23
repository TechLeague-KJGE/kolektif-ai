import {cn} from '@/lib/utils'
export function Button({className,...props}) {
  return <button className={cn('rounded-xl bg-emerald-900 text-white px-5 py-3 font-semibold hover:bg-emerald-800 disabled:opacity-60 cursor-pointer',className)} {...props}/>
}
