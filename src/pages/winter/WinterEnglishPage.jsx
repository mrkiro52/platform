import WinterTracks from '../../components/winter/WinterTracks'
import { winterDirectionOf } from '../../data/winter'
import '../../winter.css'

// Английский: раздел временно закрыт до открытия.
export default function WinterEnglishPage({ user }) {
  if (!user?.isWinterCamp2027) return null

  return (
    <section className="page active prg-page is-winter">
      <WinterTracks active="english" direction={winterDirectionOf(user)} />
      <div className="prg-hero">
        <span className="prg-tag">Английский · скоро</span>
        <h1 className="prg-title">Раздел пока закрыт</h1>
        <p className="prg-lead">Материалы по английскому для айтишников откроются позже — сообщим об этом в чате лагеря.</p>
      </div>
    </section>
  )
}
