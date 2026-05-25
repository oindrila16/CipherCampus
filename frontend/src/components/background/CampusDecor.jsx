import React from 'react';
import { motion } from 'framer-motion';

export const MountainRange = ({ reduceMotion = false }) => (
    <div className="animated-background__mountains" aria-hidden="true">
        <motion.svg
            className="animated-background__mountains-layer animated-background__mountains-layer--far"
            viewBox="0 0 1440 320"
            preserveAspectRatio="none"
            animate={reduceMotion ? false : { x: [0, 5, 0] }}
            transition={{ duration: 32, repeat: Infinity, ease: 'easeInOut' }}
        >
            <defs>
                <linearGradient id="mtFar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#c8dce8" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#e8f0f5" stopOpacity="0.3" />
                </linearGradient>
            </defs>
            <path
                d="M-40 210 Q120 130 280 175 Q420 95 560 155 Q700 110 860 165 Q1000 85 1140 150 Q1280 120 1480 175 L1480 320 L-40 320 Z"
                fill="url(#mtFar)"
            />
            <ellipse cx="560" cy="158" rx="26" ry="11" fill="#f8fbfd" opacity="0.4" />
            <ellipse cx="1140" cy="152" rx="22" ry="9" fill="#f8fbfd" opacity="0.35" />
        </motion.svg>

        <motion.svg
            className="animated-background__mountains-layer animated-background__mountains-layer--mid"
            viewBox="0 0 1440 320"
            preserveAspectRatio="none"
            animate={reduceMotion ? false : { x: [0, -6, 0] }}
            transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
        >
            <defs>
                <linearGradient id="mtMid" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#b8d0e0" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#d8e6ee" stopOpacity="0.38" />
                </linearGradient>
            </defs>
            <path
                d="M-20 235 Q180 165 340 205 Q500 135 680 195 Q820 155 980 210 Q1120 175 1260 220 Q1360 200 1460 235 L1460 320 L-20 320 Z"
                fill="url(#mtMid)"
            />
        </motion.svg>

        <svg
            className="animated-background__mountains-layer animated-background__mountains-layer--near"
            viewBox="0 0 1440 320"
            preserveAspectRatio="none"
        >
            <defs>
                <linearGradient id="mtNear" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#b8ccc0" stopOpacity="0.38" />
                    <stop offset="100%" stopColor="#d0e0d8" stopOpacity="0.32" />
                </linearGradient>
            </defs>
            <path
                d="M0 255 Q200 210 380 238 Q520 195 720 248 Q900 215 1080 252 Q1240 230 1440 262 L1440 320 L0 320 Z"
                fill="url(#mtNear)"
            />
        </svg>
    </div>
);

export const SunGlow = ({ reduceMotion = false }) => (
    <motion.div
        className="animated-background__sun"
        animate={reduceMotion ? false : { scale: [1, 1.08, 1], opacity: [0.55, 0.75, 0.55] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden="true"
    />
);

const CLOUDS = [
    { id: 'c1', top: '10%', width: 128, opacity: 0.62, duration: 52, delay: 0 },
    { id: 'c2', top: '20%', width: 98, opacity: 0.56, duration: 68, delay: 10, reverse: true },
    { id: 'c3', top: '6%', width: 76, opacity: 0.52, duration: 58, delay: 22 },
    { id: 'c4', top: '28%', width: 108, opacity: 0.54, duration: 74, delay: 18, reverse: true },
    { id: 'c5', top: '14%', width: 62, opacity: 0.5, duration: 62, delay: 32 },
];

const DRIFTING_LEAVES = [
    { id: 'lf1', left: '10%', color: '#f5b4c4', duration: 16, delay: 0, size: 12 },
    { id: 'lf2', left: '75%', color: '#b8d4f0', duration: 20, delay: 5, size: 10 },
    { id: 'lf3', left: '45%', color: '#f4d03f', duration: 18, delay: 9, size: 11 },
    { id: 'lf4', left: '88%', color: '#c8e6c0', duration: 22, delay: 14, size: 9 },
];

const BirdIcon = ({ scale = 1, flapDuration = 0.35, reduceMotion }) => {
    const wingTransition = {
        duration: flapDuration,
        repeat: Infinity,
        ease: 'easeInOut',
    };

    return (
        <svg
            className="animated-background__bird-icon"
            viewBox="0 0 24 12"
            width={32 * scale}
            height={16 * scale}
            aria-hidden="true"
        >
            <motion.path
                d="M2 6 C5.5 2.5, 9 2.5, 12 6"
                stroke="rgba(70, 90, 105, 0.78)"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                style={{ transformOrigin: '12px 6px', transformBox: 'fill-box' }}
                animate={reduceMotion ? false : { rotate: [8, -10, 8] }}
                transition={wingTransition}
            />
            <motion.path
                d="M12 6 C15.5 2.5, 19 2.5, 22 6"
                stroke="rgba(70, 90, 105, 0.78)"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                style={{ transformOrigin: '12px 6px', transformBox: 'fill-box' }}
                animate={reduceMotion ? false : { rotate: [-8, 10, -8] }}
                transition={wingTransition}
            />
        </svg>
    );
};

const ButterflyIcon = ({ wingA, wingB, delay, reduceMotion }) => {
    const flap = reduceMotion
        ? false
        : { duration: 0.48, repeat: Infinity, ease: 'easeInOut', delay };

    return (
        <svg viewBox="0 0 28 20" width={30} height={22} aria-hidden="true">
            <motion.path
                d="M14 10 C10 4, 4 2, 2 8 C4 12, 10 12, 14 10"
                fill={wingA}
                opacity="0.92"
                style={{ transformOrigin: '14px 10px' }}
                animate={flap ? { rotate: [6, -14, 6], scaleX: [1, 0.82, 1] } : false}
                transition={flap}
            />
            <motion.path
                d="M14 10 C18 4, 24 2, 26 8 C24 12, 18 12, 14 10"
                fill={wingB}
                opacity="0.85"
                style={{ transformOrigin: '14px 10px' }}
                animate={flap ? { rotate: [-6, 14, -6], scaleX: [1, 0.82, 1] } : false}
                transition={flap}
            />
            <ellipse cx="14" cy="10" rx="1" ry="4.5" fill="#6b7a8a" opacity="0.45" />
        </svg>
    );
};

const BalloonIcon = ({ color, scale = 1 }) => (
    <svg
        viewBox="0 0 32 56"
        width={34 * scale}
        height={58 * scale}
        className="animated-background__balloon-icon"
        aria-hidden="true"
    >
        <ellipse cx="16" cy="16" rx="11" ry="13" fill={color} opacity="0.95" />
        <ellipse cx="13" cy="12" rx="4" ry="5" fill="#fff" opacity="0.45" />
        <path
            d="M16 29 Q14 32 16 34 Q18 32 16 29"
            fill={color}
            opacity="0.7"
        />
        <path
            d="M16 34 L16 50"
            stroke="rgba(120, 135, 145, 0.5)"
            strokeWidth="1"
            fill="none"
            strokeLinecap="round"
        />
        <path
            d="M16 50 Q19 53 16 55 Q13 53 16 50"
            stroke="rgba(120, 135, 145, 0.45)"
            strokeWidth="0.9"
            fill="none"
        />
    </svg>
);

const BIRDS = [
    { id: 'b1', top: '14%', duration: 38, delay: 0, scale: 1.08, reverse: false, flap: 0.32 },
    { id: 'b2', top: '22%', duration: 50, delay: 10, scale: 0.88, reverse: true, flap: 0.36 },
    { id: 'b3', top: '18%', duration: 44, delay: 18, scale: 0.72, reverse: false, flap: 0.34 },
    { id: 'b4', top: '28%', duration: 52, delay: 24, scale: 0.95, reverse: true, flap: 0.33 },
];

const BUTTERFLIES = [
    { id: 'bf1', top: '40%', left: '14%', wingA: '#f5b4c4', wingB: '#f0c8d8', duration: 24, delay: 0 },
    { id: 'bf2', top: '46%', left: '48%', wingA: '#b8d4f0', wingB: '#d8eaf8', duration: 28, delay: 6 },
    { id: 'bf3', top: '34%', left: '72%', wingA: '#f4d03f', wingB: '#f8e8a0', duration: 22, delay: 12 },
    { id: 'bf4', top: '52%', left: '32%', wingA: '#c8e6c0', wingB: '#e2f2dc', duration: 26, delay: 8 },
];

const BALLOONS = [
    { id: 'bl1', left: '12%', color: '#f5b4c4', scale: 1, duration: 42, delay: 0 },
    { id: 'bl2', left: '28%', color: '#b8d4f0', scale: 0.85, duration: 48, delay: 14 },
    { id: 'bl3', left: '68%', color: '#f4d03f', scale: 0.95, duration: 45, delay: 8 },
    { id: 'bl4', left: '84%', color: '#c8e6c0', scale: 0.8, duration: 52, delay: 22 },
];

export const DriftingLeaves = ({ reduceMotion = false }) => (
    <>
        {DRIFTING_LEAVES.map((leaf) => (
            <motion.span
                key={leaf.id}
                className="animated-background__drift-leaf"
                style={{
                    left: leaf.left,
                    width: leaf.size,
                    height: leaf.size * 1.4,
                    backgroundColor: leaf.color,
                }}
                animate={
                    reduceMotion
                        ? false
                        : {
                              y: ['-5vh', '105vh'],
                              x: [0, 30, -20, 40],
                              rotate: [0, 180, 360],
                              opacity: [0, 0.85, 0.7, 0],
                          }
                }
                transition={{
                    duration: leaf.duration,
                    repeat: Infinity,
                    ease: 'linear',
                    delay: leaf.delay,
                }}
            />
        ))}
    </>
);

export const SkyLife = ({ reduceMotion = false }) => (
  <>
    {BIRDS.map((bird) => (
      <motion.div
        key={bird.id}
        className="animated-background__bird"
        style={{ top: bird.top, scaleX: bird.reverse ? -1 : 1 }}
        animate={
          reduceMotion
            ? false
            : {
                x: bird.reverse
                  ? ['108vw', '70vw', '35vw', '0vw', '-12vw']
                  : ['-12vw', '30vw', '58vw', '85vw', '108vw'],
                y: [0, -8, 5, -6, 0],
              }
        }
        transition={{
          duration: bird.duration,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: bird.delay,
        }}
      >
        <BirdIcon scale={bird.scale} flapDuration={bird.flap} reduceMotion={reduceMotion} />
      </motion.div>
    ))}

    {BUTTERFLIES.map((bf) => (
      <motion.div
        key={bf.id}
        className="animated-background__butterfly"
        style={{ top: bf.top, left: bf.left }}
        animate={
          reduceMotion
            ? false
            : {
                x: [0, 28, -14, 40, 0],
                y: [0, -16, -4, -20, 0],
              }
        }
        transition={{
          duration: bf.duration,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: bf.delay,
        }}
      >
        <ButterflyIcon
          wingA={bf.wingA}
          wingB={bf.wingB}
          delay={bf.delay * 0.08}
          reduceMotion={reduceMotion}
        />
      </motion.div>
    ))}

    {BALLOONS.map((balloon) => (
      <motion.div
        key={balloon.id}
        className="animated-background__balloon"
        style={{ left: balloon.left }}
        animate={
          reduceMotion
            ? false
            : {
                y: ['105vh', '-18vh'],
                x: [0, 18, -12, 22, 0],
                rotate: [-4, 3, -2, 4, -4],
              }
        }
        transition={{
          duration: balloon.duration,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: balloon.delay,
        }}
      >
        <BalloonIcon color={balloon.color} scale={balloon.scale} />
      </motion.div>
    ))}
  </>
);

const SparkleIcon = () => (
    <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
        <path
            d="M6 0 L6.8 4.2 L11 5 L6.8 5.8 L6 10 L5.2 5.8 L1 5 L5.2 4.2 Z"
            fill="#fff8e8"
        />
    </svg>
);

const DandelionIcon = () => (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
        <circle cx="8" cy="8" r="2" fill="#fff" opacity="0.7" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
                key={deg}
                x1="8"
                y1="8"
                x2={8 + 5 * Math.cos((deg * Math.PI) / 180)}
                y2={8 + 5 * Math.sin((deg * Math.PI) / 180)}
                stroke="#fff"
                strokeWidth="0.8"
                opacity="0.5"
                strokeLinecap="round"
            />
        ))}
    </svg>
);

const PaperPlaneIcon = () => (
    <svg viewBox="0 0 24 16" width="22" height="14" aria-hidden="true">
        <path d="M2 8 L22 2 L14 8 L22 14 L2 8 Z" fill="#b8d4f0" opacity="0.75" />
        <path d="M14 8 L2 8" stroke="#9ab8d8" strokeWidth="0.8" fill="none" opacity="0.6" />
    </svg>
);

const KiteIcon = () => (
    <svg viewBox="0 0 28 40" width="24" height="34" aria-hidden="true">
        <path d="M14 4 L24 18 L14 22 L4 18 Z" fill="#f5b4c4" opacity="0.8" />
        <path d="M14 22 L14 36" stroke="rgba(120,135,145,0.45)" strokeWidth="1" />
        <path d="M14 30 L20 34 M14 34 L8 38" stroke="rgba(120,135,145,0.4)" strokeWidth="0.8" />
    </svg>
);

const MiniBookIcon = () => (
    <svg viewBox="0 0 18 14" width="16" height="12" aria-hidden="true">
        <rect x="1" y="1" width="7" height="12" rx="1.5" fill="#b8d4f0" opacity="0.75" />
        <rect x="10" y="1" width="7" height="12" rx="1.5" fill="#f5b4c4" opacity="0.75" />
        <line x1="9" y1="1" x2="9" y2="13" stroke="#9ab0c0" strokeWidth="0.6" />
    </svg>
);

const SPARKLES = [
    { id: 'sp1', top: '8%', left: '18%', delay: 0 },
    { id: 'sp2', top: '15%', left: '42%', delay: 0.8 },
    { id: 'sp3', top: '6%', left: '65%', delay: 1.6 },
    { id: 'sp4', top: '20%', left: '82%', delay: 0.4 },
    { id: 'sp5', top: '12%', left: '28%', delay: 2 },
    { id: 'sp6', top: '18%', left: '55%', delay: 1.2 },
];

const DANDELIONS = [
    { id: 'dn1', top: '55%', left: '8%', duration: 20, delay: 0 },
    { id: 'dn2', top: '48%', left: '90%', duration: 24, delay: 8 },
    { id: 'dn3', top: '62%', left: '75%', duration: 22, delay: 14 },
];

const PAPER_PLANES = [
    { id: 'pp1', top: '25%', duration: 32, delay: 0, reverse: false },
    { id: 'pp2', top: '32%', duration: 38, delay: 16, reverse: true },
];

export const CuteAccents = ({ reduceMotion = false }) => (
    <>
        <svg
            className="animated-background__rainbow"
            viewBox="0 0 400 120"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
        >
            <defs>
                <linearGradient id="rainbowStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#f5b4c4" stopOpacity="0.35" />
                    <stop offset="25%" stopColor="#f4d03f" stopOpacity="0.3" />
                    <stop offset="50%" stopColor="#c8e6c0" stopOpacity="0.32" />
                    <stop offset="75%" stopColor="#b8d4f0" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#e8d4f8" stopOpacity="0.28" />
                </linearGradient>
            </defs>
            <path
                d="M30 100 Q200 10 370 100"
                fill="none"
                stroke="url(#rainbowStroke)"
                strokeWidth="14"
                strokeLinecap="round"
                opacity="0.55"
            />
        </svg>

        {SPARKLES.map((sp) => (
            <motion.div
                key={sp.id}
                className="animated-background__sparkle"
                style={{ top: sp.top, left: sp.left }}
                animate={
                    reduceMotion
                        ? false
                        : { opacity: [0.15, 0.75, 0.2], scale: [0.85, 1.15, 0.9] }
                }
                transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: sp.delay,
                }}
            >
                <SparkleIcon />
            </motion.div>
        ))}

        {DANDELIONS.map((dn) => (
            <motion.div
                key={dn.id}
                className="animated-background__dandelion"
                style={{ top: dn.top, left: dn.left }}
                animate={
                    reduceMotion
                        ? false
                        : {
                              x: [0, 40, 80, 120],
                              y: [0, -20, -10, -35],
                              opacity: [0, 0.6, 0.5, 0],
                          }
                }
                transition={{
                    duration: dn.duration,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: dn.delay,
                }}
            >
                <DandelionIcon />
            </motion.div>
        ))}

        {PAPER_PLANES.map((plane) => (
            <motion.div
                key={plane.id}
                className="animated-background__paper-plane"
                style={{ top: plane.top }}
                animate={
                    reduceMotion
                        ? false
                        : {
                              x: plane.reverse
                                  ? ['105vw', '60vw', '20vw', '-10vw']
                                  : ['-10vw', '35vw', '70vw', '105vw'],
                              y: [0, -12, 8, -6],
                              rotate: plane.reverse ? [8, -4, 6, 8] : [-8, 4, -6, -8],
                          }
                }
                transition={{
                    duration: plane.duration,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: plane.delay,
                }}
            >
                <PaperPlaneIcon />
            </motion.div>
        ))}

        <motion.div
            className="animated-background__kite"
            style={{ top: '20%', left: '8%' }}
            animate={
                reduceMotion
                    ? false
                    : { y: [0, -14, 0], rotate: [-6, 6, -6], x: [0, 8, 0] }
            }
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        >
            <KiteIcon />
        </motion.div>

        <motion.div
            className="animated-background__mini-book"
            style={{ top: '28%', left: '88%' }}
            animate={
                reduceMotion
                    ? false
                    : {
                          y: [0, -18, 0],
                          rotate: [0, 8, -6, 0],
                          opacity: [0.45, 0.75, 0.45],
                      }
            }
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
        >
            <MiniBookIcon />
        </motion.div>
    </>
);

export const DriftingClouds = ({ reduceMotion = false }) => (
    <div className="animated-background__clouds" aria-hidden="true">
        {CLOUDS.map((cloud) => (
            <motion.div
                key={cloud.id}
                className="animated-background__cloud"
                style={{
                    top: cloud.top,
                    width: cloud.width,
                    opacity: cloud.opacity,
                }}
                animate={
                    reduceMotion
                        ? false
                        : {
                              x: cloud.reverse
                                  ? ['105vw', '55vw', '5vw', '-15vw']
                                  : ['-15vw', '35vw', '70vw', '105vw'],
                              y: [0, -6, 4, 0],
                          }
                }
                transition={{
                    duration: cloud.duration,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: cloud.delay,
                }}
            />
        ))}
    </div>
);
