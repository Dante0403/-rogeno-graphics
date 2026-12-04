import { useEffect, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useAnimationControls,
} from 'framer-motion';

import './IntroAnimation.css';

function IntroAnimation() {
  const [visible, setVisible] = useState(false);

  const mascot = useAnimationControls();
  const logo = useAnimationControls();
  const message = useAnimationControls();
  const leftArm = useAnimationControls();
  const rightArm = useAnimationControls();
  const alienReaction = useAnimationControls();

  useEffect(() => {
    if (sessionStorage.getItem('rogeno-intro')) return;

    let cancelled = false;
    setVisible(true);

    const wait = (ms) =>
      new Promise((resolve) => setTimeout(resolve, ms));

    const playIntro = async () => {
      await wait(100);
      if (cancelled) return;

      // MASCOT RUNS IN
      await Promise.all([
        mascot.start({
          x: 0,
          y: [0, -20, 0],
          transition: { duration: 1, ease: 'easeOut' },
        }),
        message.start({
          opacity: 1,
          y: 0,
          transition: { duration: 0.5 },
        }),
      ]);

      if (cancelled) return;

      // LOGO APPEARS
      await Promise.all([
        logo.start({
          opacity: 1,
          scale: 1,
          transition: { duration: 0.5 },
        }),
        message.start({
          opacity: 0,
          transition: { duration: 0.3 },
        }),
      ]);

      if (cancelled) return;

      // ALIEN NOTICES LOGO
      await message.start({
        opacity: 1,
        transition: { duration: 0.3 },
      });

      await wait(600);
      if (cancelled) return;

      // ALIEN REACHES FOR LOGO
      await Promise.all([
        mascot.start({
          x: 70,
          y: -20,
          rotate: -12,
          transition: { duration: 0.5 },
        }),

        leftArm.start({
          rotate: 65,
          y: -10,
          transition: { duration: 0.4 },
        }),

        rightArm.start({
          rotate: -75,
          y: -15,
          transition: { duration: 0.4 },
        }),
      ]);

      if (cancelled) return;

      // ALIEN CELEBRATES CATCHING LOGO
      await Promise.all([
        alienReaction.start({
          scale: [1, 1.2, 0.95, 1.1, 1],
          rotate: [0, -8, 8, 0],
          transition: {
            duration: 0.8,
            ease: 'easeInOut',
          },
        }),

        mascot.start({
          y: -30,
          transition: { duration: 0.3 },
        }),
      ]);

      await wait(350);
      if (cancelled) return;

      await message.start({
        opacity: 0,
        transition: { duration: 0.2 },
      });

      // ALIEN THROWS LOGO
      await Promise.all([
        logo.start({
          x: 0,
          y: -30,
          rotate: -8,
          scale: 1.3,
          transition: { duration: 0.4 },
        }),

        mascot.start({
          x: 150,
          y: -80,
          rotate: -35,
          scale: 0.8,
          transition: { duration: 0.5 },
        }),
      ]);

      if (cancelled) return;

      // CINEMATIC LOGO ZOOM
      await logo.start({
        scale: 25,
        opacity: 0,
        transition: {
          duration: 0.7,
          ease: 'easeIn',
        },
      });

      if (!cancelled) {
        sessionStorage.setItem('rogeno-intro', 'true');
        setVisible(false);
      }
    };

    playIntro();

    return () => {
      cancelled = true;
    };
  }, [mascot, logo, message, leftArm, rightArm, alienReaction]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="intro-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="playground-scene">

            {/* ROGENO ALIEN */}
            <motion.div
              className="playground-mascot"
              initial={{ x: -250, y: 0 }}
              animate={mascot}
            >
              <div className="alien-antenna">
                <span />
              </div>

              {/* ALIEN BODY */}
              <motion.div
                className="alien-body"
                animate={alienReaction}
                style={{ transformOrigin: 'center bottom' }}
              >
                <div className="alien-eye alien-eye-left">
                  <span />
                </div>

                <div className="alien-eye alien-eye-right">
                  <span />
                </div>

                <div className="alien-cheek alien-cheek-left" />
                <div className="alien-cheek alien-cheek-right" />
                <div className="alien-mouth" />
                <div className="alien-belly" />
              </motion.div>

              {/* ANIMATED ARMS */}
              <motion.div
                className="alien-arm alien-arm-left"
                initial={{ rotate: 25 }}
                animate={leftArm}
              />

              <motion.div
                className="alien-arm alien-arm-right"
                initial={{ rotate: -25 }}
                animate={rightArm}
              />

              {/* FEET */}
              <div className="alien-foot alien-foot-left" />
              <div className="alien-foot alien-foot-right" />
            </motion.div>

            {/* ROGENO LOGO */}
            <motion.div
              className="playground-logo"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={logo}
            >
              ROGENO<span>.</span>
              <small>GRAPHICS</small>
            </motion.div>

            {/* ANIMATION MESSAGE */}
            <motion.p
              className="playground-message"
              initial={{ opacity: 0, y: 10 }}
              animate={message}
            >
              HERE WE GO...
            </motion.p>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default IntroAnimation;