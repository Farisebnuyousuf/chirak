import type { Scheme } from '@/domain/schemas'
import aictePragatiDiploma from './aicte-pragati-diploma.json'
import aicteSakshamDiploma from './aicte-saksham-diploma.json'
import aicteSwanathDiploma from './aicte-swanath-diploma.json'
import depwdPostMatricDisability from './depwd-post-matric-disability.json'
import egrantzScPostMatric from './egrantz-sc-post-matric.json'
import egrantzStPostMatric from './egrantz-st-post-matric.json'
import oecPostMatricKerala from './oec-post-matric-kerala.json'
import oecPostMatricOutsideKerala from './oec-post-matric-outside-kerala.json'
import yasasviObcPostMatric from './yasasvi-obc-post-matric.json'
import momaMinoritiesPostMatric from './moma-minorities-post-matric.json'

const schemes: Scheme[] = [
  aictePragatiDiploma as Scheme,
  aicteSakshamDiploma as Scheme,
  aicteSwanathDiploma as Scheme,
  depwdPostMatricDisability as Scheme,
  egrantzScPostMatric as Scheme,
  egrantzStPostMatric as Scheme,
  oecPostMatricKerala as Scheme,
  oecPostMatricOutsideKerala as Scheme,
  yasasviObcPostMatric as Scheme,
  momaMinoritiesPostMatric as Scheme,
]

export { schemes }
