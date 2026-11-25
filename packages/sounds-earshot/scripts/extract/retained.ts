/*
 * Members of earshot's sound bank that its site does not publish (their
 * names are only numbers: `m0`, `ding_1822`), kept from earshot 0.4.0, whose
 * site did. The bank is the same in 0.4.0 and 1.0.0
 * (`forge_v2r6+forge04r1+fit1+pluck1`). Their files are in `sources/`; they
 * come in only while the site does not list them.
 */

export interface RetainedSound {
  readonly id: string;
  /** The file, under `sources/`. */
  readonly source: string;
  readonly group: string;
  readonly says: string;
  readonly lengthS: number;
  /** earshot's flags: 4 is cut. */
  readonly flags: number;
  readonly version: string;
}

export const RETAINED: readonly RetainedSound[] = [
  {
    id: 'notify/m0',
    source: 'earshot-0.4.0/notify-m0.mp3',
    group: 'Interface',
    says: 'a long notification bell from earshot’s bank (member m0), cut at 1.8 s with a fade',
    lengthS: 1.8,
    flags: 4,
    version: '0.4.0',
  },
  {
    id: 'notify/m3',
    source: 'earshot-0.4.0/notify-m3.mp3',
    group: 'Interface',
    says: 'a long notification bell from earshot’s bank (member m3), cut at 1.8 s with a fade',
    lengthS: 1.8,
    flags: 4,
    version: '0.4.0',
  },
  {
    id: 'pro_notify/ding_1822',
    source: 'earshot-0.4.0/pro_notify-ding_1822.mp3',
    group: 'Interface',
    says: 'a notification ding from earshot’s bank (member ding_1822)',
    lengthS: 0.29,
    flags: 0,
    version: '0.4.0',
  },
];
