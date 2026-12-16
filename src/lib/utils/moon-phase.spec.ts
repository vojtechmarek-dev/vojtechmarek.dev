import { describe, expect, test } from 'vitest';
import { getIlluminatedFraction, getMoonLitPath, getMoonPhase, MoonPhase, toMoonPhase } from './moon-phase';

describe('toMoonPhase', () => {
    test.each([
        [0, MoonPhase.NewMoon],
        [0.02, MoonPhase.NewMoon],
        [0.98, MoonPhase.NewMoon],
        [0.1, MoonPhase.WaxingCrescent],
        [0.2, MoonPhase.WaxingCrescent],
        [0.25, MoonPhase.FirstQuarter],
        [0.27, MoonPhase.FirstQuarter],
        [0.37, MoonPhase.WaxingGibbous],
        [0.47, MoonPhase.FullMoon],
        [0.5, MoonPhase.FullMoon],
        [0.6, MoonPhase.WaningGibbous],
        [0.75, MoonPhase.LastQuarter],
        [0.85, MoonPhase.WaningCrescent],
        [1, MoonPhase.NewMoon]
    ])('should name cycle %d %s', (cycle, phase) => {
        expect(toMoonPhase(cycle)).toBe(phase);
    });
});

describe('getMoonPhase', () => {
    // Principal phases of January 2024, from the published almanac times
    test.each([
        ['2024-01-04T03:30:00Z', MoonPhase.LastQuarter],
        ['2024-01-11T11:57:00Z', MoonPhase.NewMoon],
        ['2024-01-14T12:00:00Z', MoonPhase.WaxingCrescent],
        ['2024-01-18T03:52:00Z', MoonPhase.FirstQuarter],
        ['2024-01-21T12:00:00Z', MoonPhase.WaxingGibbous],
        ['2024-01-25T17:54:00Z', MoonPhase.FullMoon],
        ['2024-01-29T12:00:00Z', MoonPhase.WaningGibbous]
    ])('should be %s on %s', (date, phase) => {
        expect(getMoonPhase(new Date(date))).toBe(phase);
    });
});

describe('getIlluminatedFraction', () => {
    test.each([
        [0, 0],
        [0.25, 0.5],
        [0.5, 1],
        [0.75, 0.5]
    ])('should light up cycle %d by %d', (cycle, fraction) => {
        expect(getIlluminatedFraction(cycle)).toBeCloseTo(fraction);
    });
});

describe('getMoonLitPath', () => {
    const litPath = (cycle: number) => getMoonLitPath(cycle, 75, 75, 60);

    test('should light nothing at new moon: the terminator runs back along the outline', () => {
        expect(litPath(0)).toBe('M 75 15 A 60 60 0 0 1 75 135 A 60 60 0 0 0 75 15 Z');
    });

    test('should light a thin right-hand crescent while waxing', () => {
        expect(litPath(0.1)).toBe('M 75 15 A 60 60 0 0 1 75 135 A 48.541 60 0 0 0 75 15 Z');
    });

    test('should light the right half at first quarter', () => {
        expect(litPath(0.25)).toBe('M 75 15 A 60 60 0 0 1 75 135 A 0 60 0 0 0 75 15 Z');
    });

    test('should light the whole disc at full moon', () => {
        expect(litPath(0.5)).toBe('M 75 15 A 60 60 0 0 1 75 135 A 60 60 0 0 1 75 15 Z');
    });

    test('should light the left half at last quarter', () => {
        expect(litPath(0.75)).toBe('M 75 15 A 60 60 0 0 0 75 135 A 0 60 0 0 0 75 15 Z');
    });

    test('should light a thin left-hand crescent while waning', () => {
        expect(litPath(0.9)).toBe('M 75 15 A 60 60 0 0 0 75 135 A 48.541 60 0 0 1 75 15 Z');
    });

    test('should wrap cycles outside of 0 to 1', () => {
        expect(litPath(1.1)).toBe(litPath(0.1));
        expect(litPath(-0.1)).toBe(litPath(0.9));
    });
});
