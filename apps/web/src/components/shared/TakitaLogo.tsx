import brandMark from '@/assets/takita/brand/warung-dan-grafik.svg'
import pinkDot from '@/assets/takita/brand/titik-pink.svg'

export function TakitaLogo() {
  return (
    <span role="img" aria-label="Takita" className="inline-flex shrink-0 items-center gap-[9px]">
      <img src={brandMark} width={47} height={47} alt="" />
      <span
        aria-hidden="true"
        className="font-brand text-[39px] leading-[51px] tracking-[-1.365px] text-action"
      >
        <span className="text-action">t</span>aki
        <span className="text-action">t</span>a
        
      </span>
    </span>
  )   
}