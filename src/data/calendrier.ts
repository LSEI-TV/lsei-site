// ============================================================
//  AUTRES RENDEZ-VOUS DU PROGRAMME (saisis à la main)
//  Dates connues qui ne viennent d'aucun calendrier automatique du site.
//  Elles s'affichent « Au calendrier » sur /programme/ ; dès qu'un direct YouTube du même
//  sport est programmé pendant ces jours, il les « confirme » (heure, image, lien).
//  Un rendez-vous passé disparaît tout seul. day / endDay au format AAAA-MM-JJ.
// ============================================================
import type { DisciplineSlug } from './site';

export interface ExtraEvent {
  sport: DisciplineSlug;
  kicker: string;     // ligne du dessus (sport · compétition)
  title: string;      // titre du rendez-vous
  day: string;        // premier jour
  endDay?: string;    // dernier jour (plusieurs jours)
  when?: string;      // libellé de dates lisible
  place?: string;     // lieu
  page?: string;      // page du site liée (facultatif)
}

export const extraCalendar: ExtraEvent[] = [
  {
    sport: 'billard',
    kicker: 'Blackball · Para-billard',
    title: '5ᵉ Tournoi international de Para-billard',
    day: '2027-04-23', endDay: '2027-04-25', when: '23-25 avril 2027',
    place: 'Gymnase Matarazzo, Joué-lès-Tours (37)',
  },
  {
    sport: 'football',
    kicker: 'Football · Ligue de Bretagne',
    title: 'Finales de la Coupe de Région Bretagne',
    day: '2027-06-12', endDay: '2027-06-13', when: '12-13 juin 2027',
    place: 'Ploufragan (22)',
  },
];
