import { describe, expect, test } from 'vitest';
import { getArcPoint, getCrossingProgress, getMoonriseHour, getSkyPosition, SUNRISE_HOUR } from './sky';

const at = (hours: number, minutes = 0, seconds = 0) => new Date(2026, 11, 15, hours, minutes, seconds);

describe('getCrossingProgress', () => {
    test.each([
        [6, 0, 0],
        [9, 0, 0.25],
        [12, 0, 0.5],
        [15, 0, 0.75],
        [18, 0, 1],
        [0, 0, 1.5],
        [5, 30, 23.5 / 12]
    ])('should put the sun at %d:%d hours %d of the way through its day', (hours, minutes, progress) => {
        expect(getCrossingProgress(at(hours, minutes), SUNRISE_HOUR)).toBeCloseTo(progress);
    });

    test('should handle bodies that rise late in the evening', () => {
        expect(getCrossingProgress(at(23), 22)).toBeCloseTo(1 / 12);
        expect(getCrossingProgress(at(3), 22)).toBeCloseTo(5 / 12);
        expect(getCrossingProgress(at(21), 22)).toBeCloseTo(23 / 12);
    });

    test('should keep moving until the moment the body sets', () => {
        expect(getCrossingProgress(at(17, 59, 59), SUNRISE_HOUR)).toBeGreaterThan(0.999);
        expect(getCrossingProgress(at(17, 59, 59), SUNRISE_HOUR)).toBeLessThan(1);
    });
});

describe('getMoonriseHour', () => {
    test.each([
        [0, 6],
        [0.25, 12],
        [0.5, 18],
        [0.75, 0],
        [0.2, 10.8]
    ])('should raise the moon at cycle %d around %d:00', (cycle, hour) => {
        expect(getMoonriseHour(cycle)).toBeCloseTo(hour);
    });
});

describe('getArcPoint', () => {
    test('should rise on the horizon at the left, peak in the middle and set on the horizon at the right', () => {
        expect(getArcPoint(0).x).toBeCloseTo(0);
        expect(getArcPoint(0).y).toBeCloseTo(1);
        expect(getArcPoint(0.5).x).toBeCloseTo(0.5);
        expect(getArcPoint(0.5).y).toBeCloseTo(0);
        expect(getArcPoint(1).x).toBeCloseTo(1);
        expect(getArcPoint(1).y).toBeCloseTo(1);
    });

    test('should be symmetric around the top of the arc', () => {
        for (const progress of [0.1, 0.25, 0.4]) {
            const before = getArcPoint(progress);
            const after = getArcPoint(1 - progress);
            expect(after.x).toBeCloseTo(1 - before.x);
            expect(after.y).toBeCloseTo(before.y);
        }
    });

    test('should always move to the right, climbing until the peak and descending after it', () => {
        const points = Array.from({ length: 101 }, (_, i) => getArcPoint(i / 100));

        for (let i = 1; i < points.length; i++) {
            expect(points[i].x).toBeGreaterThan(points[i - 1].x);
            if (i <= 50) {
                expect(points[i].y).toBeLessThan(points[i - 1].y);
            } else {
                expect(points[i].y).toBeGreaterThan(points[i - 1].y);
            }
        }
    });
});

describe('getSkyPosition', () => {
    test('should show the sun at the top of the arc at noon', () => {
        const sun = getSkyPosition(at(12), SUNRISE_HOUR);
        expect(sun.isUp).toBe(true);
        expect(sun.x).toBeCloseTo(0.5);
        expect(sun.y).toBeCloseTo(0);
    });

    test('should keep the sun below the horizon at night, waiting where it rises', () => {
        const sun = getSkyPosition(at(23), SUNRISE_HOUR);
        expect(sun.isUp).toBe(false);
        expect(sun.x).toBeCloseTo(0);
        expect(sun.y).toBeCloseTo(1);
    });

    test('should have the full moon up all night and down all day', () => {
        const fullMoonrise = getMoonriseHour(0.5);
        expect(getSkyPosition(at(0), fullMoonrise)).toMatchObject({ isUp: true, x: expect.closeTo(0.5), y: expect.closeTo(0) });
        expect(getSkyPosition(at(12), fullMoonrise).isUp).toBe(false);
    });

    test('should have the first quarter moon up from noon until midnight', () => {
        const firstQuarterMoonrise = getMoonriseHour(0.25);
        expect(getSkyPosition(at(11), firstQuarterMoonrise).isUp).toBe(false);
        expect(getSkyPosition(at(18), firstQuarterMoonrise)).toMatchObject({ isUp: true, x: expect.closeTo(0.5), y: expect.closeTo(0) });
        expect(getSkyPosition(at(1), firstQuarterMoonrise).isUp).toBe(false);
    });
});
