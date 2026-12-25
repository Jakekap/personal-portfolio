import './fonts.css'
import './scenes.css'
import { Teolote, Evolucion } from './creatures'
import { Brick, Leyendas } from './films'
import { Avp, Novena } from './nights'
import { Radar, Tree3 } from './signals'
import { Machine, Commissions } from './studies'
import { Moreha } from './moreha'
import { DailyCare, SpaceTourism, Findy, FlightApp } from './apps'
import { Where, Invacion, Anubis, Bilbo } from './games'

// Keyed by the project id in content.json. Projects without a scene use the plain viewer.
export default {
  teolote: Teolote,
  evolucion: Evolucion,
  brick: Brick,
  leyendas: Leyendas,
  avp: Avp,
  novena: Novena,
  moreha: Moreha,
  radar: Radar,
  tree3: Tree3,
  machine: Machine,
  commissions: Commissions,
  dailyCare: DailyCare,
  spaceTourism: SpaceTourism,
  findy: Findy,
  flightApp: FlightApp,
  where: Where,
  invacion: Invacion,
  anubis: Anubis,
  bilbo: Bilbo,
}
