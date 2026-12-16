/** Local hour at which the sun rises over the hills. */
export const SUNRISE_HOUR = 6;

/** Hours the sun and the moon each spend above the horizon on a day. */
export const CROSSING_HOURS = 12;

/**
 * Half of the angle the arc spans. 90° would make it half an ellipse, where the bodies rise straight up;
 * a smaller angle makes them rise at a slant and keeps the top of the arc flatter.
 */
const ARC_HALF_ANGLE = Math.PI / 3;

export interface ArcPoint {
    /** From 0 (where the body rises) to 1 (where it sets). */
    x: number;
    /** From 0 (the top of the arc) to 1 (the horizon). */
    y: number;
}

export interface SkyPosition extends ArcPoint {
    /** Whether the body is above the horizon. While it is not, it waits where it will rise. */
    isUp: boolean;
}

const getLocalHours = (date: Date): number =>
    date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600 + date.getMilliseconds() / 3_600_000;

/**
 * Local hour at which the moon rises. It falls behind the sun by a whole day over its cycle, so it rises
 * with the sun at new moon, around noon at first quarter, at sunset at full moon and around midnight at last quarter.
 * (Real moonrise also depends on the season and on where you are, which can move it by an hour or two.)
 */
export const getMoonriseHour = (moonCycle: number): number => (SUNRISE_HOUR + moonCycle * 24) % 24;

/**
 * How far a body that rises at `riseHour` is through its day, by the visitor's local time:
 * from 0 when it rises to 1 when it sets, then on to 2 while it is below the horizon, until it rises again.
 */
export const getCrossingProgress = (date: Date, riseHour: number): number => {
    const hoursSinceRise = (((getLocalHours(date) - riseHour) % 24) + 24) % 24;
    return hoursSinceRise / CROSSING_HOURS;
};

/** Where on the arc the body is at a given progress, as fractions of the box the arc spans. */
export const getArcPoint = (progress: number): ArcPoint => {
    // From -ARC_HALF_ANGLE when rising, through 0 at the top, to ARC_HALF_ANGLE when setting
    const angle = (2 * progress - 1) * ARC_HALF_ANGLE;

    return {
        x: (1 + Math.sin(angle) / Math.sin(ARC_HALF_ANGLE)) / 2,
        y: (1 - Math.cos(angle)) / (1 - Math.cos(ARC_HALF_ANGLE))
    };
};

/** Whether a body that rises at `riseHour` is up at `date`, and where on the arc it is. */
export const getSkyPosition = (date: Date, riseHour: number): SkyPosition => {
    const progress = getCrossingProgress(date, riseHour);
    const isUp = progress < 1;

    return { isUp, ...getArcPoint(isUp ? progress : 0) };
};
