import Abdalonymus from '@civ-clone/base-civilizations/Sidonian/Leaders/Abdalonymus';
import Ahiram from '@civ-clone/base-civilizations/Giblite/Leaders/Ahiram';
import AlbertIOfMonaco from '@civ-clone/base-civilizations/Monegasque/Leaders/AlbertIOfMonaco';
import Amoashtart from '@civ-clone/base-civilizations/Sidonian/Leaders/Amoashtart';
import BahauddinAyaz from '@civ-clone/base-civilizations/Hormuzi/Leaders/BahauddinAyaz';
import EnricoDandolo from '@civ-clone/base-civilizations/Venetian/Leaders/EnricoDandolo';
import EshmunazarII from '@civ-clone/base-civilizations/Sidonian/Leaders/EshmunazarII';
import FrancescoFoscari from '@civ-clone/base-civilizations/Venetian/Leaders/FrancescoFoscari';
import JohnXXIII from '@civ-clone/base-civilizations/Vatican/Leaders/JohnXXIII';
import JuliusII from '@civ-clone/base-civilizations/Vatican/Leaders/JuliusII';
import LeeKuanYew from '@civ-clone/base-civilizations/Singaporean/Leaders/LeeKuanYew';
import LouiseHippolyte from '@civ-clone/base-civilizations/Monegasque/Leaders/LouiseHippolyte';
import PietroIIOrseolo from '@civ-clone/base-civilizations/Venetian/Leaders/PietroIIOrseolo';
import PiusXI from '@civ-clone/base-civilizations/Vatican/Leaders/PiusXI';
import RainierIII from '@civ-clone/base-civilizations/Monegasque/Leaders/RainierIII';
import RectorOfRagusa from '@civ-clone/base-civilizations/Ragusan/Leaders/RectorOfRagusa';
import RibHadda from '@civ-clone/base-civilizations/Giblite/Leaders/RibHadda';
import SaifAdDin from '@civ-clone/base-civilizations/Hormuzi/Leaders/SaifAdDin';
import SangNilaUtama from '@civ-clone/base-civilizations/Singaporean/Leaders/SangNilaUtama';
import TuranShah from '@civ-clone/base-civilizations/Hormuzi/Leaders/TuranShah';
import Yehawmilk from '@civ-clone/base-civilizations/Giblite/Leaders/Yehawmilk';
import YusofIshak from '@civ-clone/base-civilizations/Singaporean/Leaders/YusofIshak';
import Aggressive from '@civ-clone/base-leader-trait-aggression/Aggression/Aggressive';
import Civilized from '@civ-clone/base-leader-trait-militarism/Militarism/Civilized';
import Expansionist from '@civ-clone/base-leader-trait-development/Development/Expansionist';
import Friendly from '@civ-clone/base-leader-trait-aggression/Aggression/Friendly';
import Leader from '@civ-clone/core-civilization/Leader';
import Militaristic from '@civ-clone/base-leader-trait-militarism/Militarism/Militaristic';
import NormalAggression from '@civ-clone/base-leader-trait-aggression/Aggression/Normal';
import NormalDevelopment from '@civ-clone/base-leader-trait-development/Development/Normal';
import NormalMilitarism from '@civ-clone/base-leader-trait-militarism/Militarism/Normal';
import Perfectionist from '@civ-clone/base-leader-trait-development/Development/Perfectionist';

export type AttitudeTrait =
  | typeof Friendly
  | typeof NormalAggression
  | typeof Aggressive
  | typeof Perfectionist
  | typeof NormalDevelopment
  | typeof Expansionist
  | typeof Civilized
  | typeof NormalMilitarism
  | typeof Militaristic;

/**
 * The attitudes of the city states' leaders, on the three axes Civilization and Civilization II both give theirs:
 *  aggression, development and militarism. With one city to look after, most improve what they have.
 */
export const cityStateAttitudes: [
  typeof Leader,
  AttitudeTrait,
  AttitudeTrait,
  AttitudeTrait
][] = [
  [LouiseHippolyte, Friendly, Perfectionist, Civilized],
  [AlbertIOfMonaco, Friendly, Perfectionist, Civilized],
  [RainierIII, NormalAggression, Perfectionist, Civilized],
  [Ahiram, NormalAggression, Perfectionist, NormalMilitarism],
  [RibHadda, Friendly, Perfectionist, NormalMilitarism],
  [Yehawmilk, Friendly, Perfectionist, Civilized],
  [BahauddinAyaz, NormalAggression, Perfectionist, Militaristic],
  [TuranShah, NormalAggression, Perfectionist, NormalMilitarism],
  [SaifAdDin, Friendly, Perfectionist, NormalMilitarism],
  [PietroIIOrseolo, NormalAggression, Perfectionist, NormalMilitarism],
  [EnricoDandolo, Aggressive, NormalDevelopment, Militaristic],
  [FrancescoFoscari, Aggressive, Perfectionist, Militaristic],
  [LeeKuanYew, NormalAggression, Perfectionist, NormalMilitarism],
  [YusofIshak, Friendly, Perfectionist, Civilized],
  [SangNilaUtama, NormalAggression, NormalDevelopment, NormalMilitarism],
  [EshmunazarII, NormalAggression, Perfectionist, NormalMilitarism],
  [Amoashtart, Friendly, Perfectionist, Civilized],
  [Abdalonymus, Friendly, Perfectionist, Civilized],
  [RectorOfRagusa, Friendly, Perfectionist, Civilized],
  [JohnXXIII, Friendly, Perfectionist, Civilized],
  [JuliusII, Aggressive, Perfectionist, Militaristic],
  [PiusXI, NormalAggression, Perfectionist, Civilized],
];

export default cityStateAttitudes;
