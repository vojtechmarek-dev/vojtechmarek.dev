import * as SunCalc from 'suncalc';

export enum MoonPhase {
    NewMoon = 'New Moon',
    WaxingCrescent = 'Waxing Crescent',
    FirstQuarter = 'First Quarter',
    WaxingGibbous = 'Waxing Gibbous',
    FullMoon = 'Full Moon',
    WaningGibbous = 'Waning Gibbous',
    LastQuarter = 'Last Quarter',
    WaningCrescent = 'Waning Crescent'
}

/** The phases in the order the moon goes through them, starting at the new moon. */
const PHASES_IN_ORDER = [
    MoonPhase.NewMoon,
    MoonPhase.WaxingCrescent,
    MoonPhase.FirstQuarter,
    MoonPhase.WaxingGibbous,
    MoonPhase.FullMoon,
    MoonPhase.WaningGibbous,
    MoonPhase.LastQuarter,
    MoonPhase.WaningCrescent
];

/** How close to its exact moment (as a share of the cycle) a new moon, quarter or full moon still gets its name: a day either side. */
const PRINCIPAL_PHASE_WINDOW = 1 / 29.53;

const round = (value: number): number => Math.round(value * 1000) / 1000;

/** Wraps any number into the 0 (inclusive) to 1 (exclusive) range of one cycle. */
const wrapCycle = (cycle: number): number => ((cycle % 1) + 1) % 1;

/**
 * Where the moon is in its ~29.5 day cycle, from 0 to 1:
 * 0 = new moon, 0.25 = first quarter, 0.5 = full moon, 0.75 = last quarter.
 * (This is SunCalc's `phase`.)
 */
export const getMoonCycle = (date: Date = new Date()): number => SunCalc.getMoonIllumination(date).phase;

/**
 * Names a point of the lunar cycle. New moon, the quarters and full moon are moments, so they keep their
 * name for about a day either side; the crescent and gibbous phases fill the time in between.
 */
export const toMoonPhase = (cycle: number): MoonPhase => {
    const position = wrapCycle(cycle);
    // Nearest principal phase: 0 new moon, 1 first quarter, 2 full moon, 3 last quarter, 4 the next new moon
    const nearest = Math.round(position * 4);

    if (Math.abs(position - nearest / 4) <= PRINCIPAL_PHASE_WINDOW) {
        return PHASES_IN_ORDER[(nearest % 4) * 2];
    }

    return PHASES_IN_ORDER[Math.floor(position * 4) * 2 + 1];
};

export const getMoonPhase = (date: Date = new Date()): MoonPhase => toMoonPhase(getMoonCycle(date));

/** How much of the moon's disc is lit: 0 at new moon, 0.5 at the quarters, 1 at full moon. */
export const getIlluminatedFraction = (cycle: number): number => (1 - Math.cos(2 * Math.PI * cycle)) / 2;

/**
 * SVG path of the lit part of a moon drawn as a circle of radius `r` centred on `cx`, `cy`,
 * as seen from the northern hemisphere: a waxing moon is lit from the right, a waning one from the left.
 *
 * The lit part is bounded by half of the moon's outline and by the terminator (the line between
 * day and night), which shows as half of an ellipse whose width follows the cycle.
 */
export const getMoonLitPath = (cycle: number, cx: number, cy: number, r: number): string => {
    const position = wrapCycle(cycle);
    const isWaxing = position <= 0.5;
    // 1 at new moon, 0 at the quarters, -1 at full moon
    const terminatorBulge = Math.cos(2 * Math.PI * position);
    const terminatorWidth = round(Math.abs(terminatorBulge) * r);

    // Arc directions (SVG sweep flags): the outline runs through the lit side, while the terminator
    // bulges towards it for a crescent and away from it for a gibbous moon.
    const outlineSweep = isWaxing ? 1 : 0;
    const terminatorSweep = isWaxing === terminatorBulge > 0 ? 0 : 1;

    const top = `${round(cx)} ${round(cy - r)}`;
    const bottom = `${round(cx)} ${round(cy + r)}`;

    return `M ${top} A ${round(r)} ${round(r)} 0 0 ${outlineSweep} ${bottom} A ${terminatorWidth} ${round(r)} 0 0 ${terminatorSweep} ${top} Z`;
};
