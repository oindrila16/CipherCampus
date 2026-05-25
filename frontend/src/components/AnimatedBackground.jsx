import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import '../styles/animatedBackground.css';
import {
    MountainRange,
    SunGlow,
    CuteAccents,
    DriftingClouds,
    DriftingLeaves,
    SkyLife,
} from './background/CampusDecor';

const AnimatedBackground = () => {
    const reduceMotion = useReducedMotion();

    return (
        <div className="animated-background" aria-hidden="true">
            <div className="animated-background__sky" />
            <SunGlow reduceMotion={reduceMotion} />
            <MountainRange reduceMotion={reduceMotion} />
            <DriftingClouds reduceMotion={reduceMotion} />
            <DriftingLeaves reduceMotion={reduceMotion} />
            <CuteAccents reduceMotion={reduceMotion} />

            <motion.div
                className="animated-background__scene-wrap"
                animate={reduceMotion ? false : { y: [0, -3, 0] }}
                transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            >
                <div className="animated-background__scene-blend">
                    <img
                        className="animated-background__scene"
                        src="/assets/campus-scene.png"
                        alt=""
                        draggable={false}
                    />
                </div>
            </motion.div>

            <SkyLife reduceMotion={reduceMotion} />
            <div className="animated-background__fade" />
        </div>
    );
};

export default AnimatedBackground;
