import { useState, useRef, useEffect } from 'react';

import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
} from 'framer-motion';

import {
  ArrowUpRight,
  Shuffle,
  Copy,
  Check,
  RotateCcw,
} from 'lucide-react';

import './Playground.css';

const modes = ['TYPE', 'COLOR', 'MOTION', 'MEME', 'CHAOS'];

const palettes = [
  ['#E52525', '#080808', '#F5F5F5'],
  ['#FF3030', '#181818', '#FFFFFF'],
  ['#B91C1C', '#111111', '#F5F5F5'],
  ['#FF4D4D', '#292929', '#FFFFFF'],
  ['#C1121F', '#080808', '#EDEDED'],
  ['#E52525', '#1A1A1A', '#888888'],
];

const shapes = ['circle', 'square', 'diamond'];

const random = (min, max) =>
  Math.random() * (max - min) + min;


// PARTICLE BACKGROUND

function ParticleField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    let particles = [];
    let animationFrame;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;

      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      particles = Array.from({ length: 65 }, () => ({
        x: Math.random() * rect.width,
        y: Math.random() * rect.height,
        vx: random(-0.3, 0.3),
        vy: random(-0.3, 0.3),
        size: random(0.5, 2),
      }));
    };

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

        // Soft white particles
        ctx.fillStyle = 'rgba(245, 245, 245, 0.35)';
        ctx.fill();
      });

      animationFrame = requestAnimationFrame(draw);
    };

    resize();
    draw();

    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="particle-field"
    />
  );
}


// GENERATIVE ART

const artItems = [
  {
    category: 'MEME',
    label: 'MONDAY ENERGY',
    title: 'I NEED A BREAK',
    subtitle: 'FROM THE BREAK I JUST TOOK.',
    emoji: '🥲',
    background: '#E52525',
    textColor: '#FFFFFF',
    visual: 'meme-face',
  },
  {
    category: 'FUNNY ART',
    label: 'CREATIVE THINKING',
    title: 'BRAIN.exe',
    subtitle: 'Too many tabs open. Not enough RAM.',
    emoji: '🧠',
    background: '#181818',
    textColor: '#F5F5F5',
    visual: 'art-face',
  },
  {
    category: 'MEME',
    label: 'REALITY CHECK',
    title: 'I HAVE A PLAN.',
    subtitle: 'The plan: figure out the plan.',
    emoji: '🫠',
    background: '#B91C1C',
    textColor: '#FFFFFF',
    visual: 'meme-face',
  },
  {
    category: 'FUNNY ART',
    label: 'LOADING...',
    title: 'HUMAN MODE',
    subtitle: 'Currently running on 2% motivation.',
    emoji: '🤖',
    background: '#292929',
    textColor: '#FFFFFF',
    visual: 'art-face',
  },
  {
    category: 'MEME',
    label: 'EXPECTATION VS REALITY',
    title: 'NEW ME.',
    subtitle: 'Same old me after 10 minutes.',
    emoji: '😭',
    background: '#C1121F',
    textColor: '#FFFFFF',
    visual: 'meme-face',
  },
];

function GenerativeArt({ seed }) {
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [activeIndex, setActiveIndex] = useState(0);

  const filteredItems = artItems.filter(
    (item) =>
      activeFilter === 'ALL' || item.category === activeFilter
  );

  useEffect(() => {
    setActiveIndex((prev) => (prev + 1) % filteredItems.length);
  }, [seed]);

  useEffect(() => {
    setActiveIndex(0);
  }, [activeFilter]);

  const currentArt = filteredItems[activeIndex];

  const nextArt = () => {
    setActiveIndex((prev) => (prev + 1) % filteredItems.length);
  };

  if (!currentArt) return null;

  return (
    <div className="meme-studio">

      <div className="meme-filters">
        {['ALL', 'MEME', 'FUNNY ART'].map((filter) => (
          <button
            key={filter}
            className={activeFilter === filter ? 'selected' : ''}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentArt.title}
          className="meme-card"
          initial={{ opacity: 0, y: 25, rotate: -2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          exit={{ opacity: 0, y: -20, rotate: 2 }}
          transition={{ duration: 0.35 }}
          style={{
            background: currentArt.background,
            color: currentArt.textColor,
          }}
        >

          <div className="meme-card-top">
            <span>ROGENO / {currentArt.category}</span>
            <span>#{String(activeIndex + 1).padStart(2, '0')}</span>
          </div>

          <div className={`meme-illustration ${currentArt.visual}`}>
            <span>{currentArt.emoji}</span>
          </div>

          <div className="meme-card-bottom">
            <span>{currentArt.label}</span>
            <h3>{currentArt.title}</h3>
            <p>{currentArt.subtitle}</p>
          </div>

          <span className="meme-watermark">RG®</span>

        </motion.div>
      </AnimatePresence>

      <div className="meme-navigation">
        <span>
          {String(activeIndex + 1).padStart(2, '0')}
          {' / '}
          {String(filteredItems.length).padStart(2, '0')}
        </span>

        <button onClick={nextArt}>
          NEXT ART <ArrowUpRight size={15} />
        </button>
      </div>

    </div>
  );
}


// MAIN PLAYGROUND

function Playground() {
  const [activeMode, setActiveMode] = useState('TYPE');
  const [shuffle, setShuffle] = useState(0);
  const [palette, setPalette] = useState(palettes[0]);
  const [shapeIndex, setShapeIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [experimentCount, setExperimentCount] = useState(1);

  const stageRef = useRef(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, {
    stiffness: 100,
    damping: 20,
  });

  const smoothY = useSpring(mouseY, {
    stiffness: 100,
    damping: 20,
  });

  const handleMouseMove = (e) => {
    if (!stageRef.current) return;

    const rect = stageRef.current.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    mouseX.set(((x / rect.width) - 0.5) * 35);
    mouseY.set(((y / rect.height) - 0.5) * 35);

    stageRef.current.style.setProperty('--mouse-x', `${x}px`);
    stageRef.current.style.setProperty('--mouse-y', `${y}px`);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);

    if (stageRef.current) {
      stageRef.current.style.setProperty('--mouse-x', '50%');
      stageRef.current.style.setProperty('--mouse-y', '50%');
    }
  };

  const changeMode = (mode) => {
    setActiveMode(mode);
    setShuffle((prev) => prev + 1);
  };

  const randomize = () => {
    setShuffle((prev) => prev + 1);
    setExperimentCount((prev) => prev + 1);

    if (activeMode === 'COLOR') {
      const available = palettes.filter((p) => p !== palette);

      setPalette(
        available[Math.floor(Math.random() * available.length)]
      );
    }

    if (activeMode === 'MOTION') {
      setShapeIndex((prev) => (prev + 1) % shapes.length);
    }

    if (activeMode === 'CHAOS' || activeMode === 'MEME') {
      setPalette(palettes[Math.floor(Math.random() * palettes.length)]);
    }
  };

  const copyColor = async (color) => {
    try {
      await navigator.clipboard.writeText(color);

      setCopied(true);

      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error('Clipboard error:', error);
    }
  };

  const resetStage = () => {
    setActiveMode('TYPE');
    setPalette(palettes[0]);
    setShapeIndex(0);
    setShuffle(0);
    setExperimentCount(1);
    setCopied(false);

    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section className="playground-section" id="playground">

      {/* HEADER */}

      <div className="playground-heading">
        <div>
          <p className="eyebrow">
            THE EXPERIMENTAL SIDE / 001
          </p>

          <h2>
            Rogeno <span>Lab.</span>
          </h2>
        </div>

        <p className="playground-intro">
          A playground for curious minds.
          <br />
          Nothing is ordinary here.
        </p>
      </div>


      {/* LAB CONTAINER */}

      <div className="playground-container">

        <div className="playground-topbar">
          <span>
            <i />
            ROGENO CREATIVE LAB
          </span>

          <span>
            EXPERIMENT WITHOUT LIMITS
          </span>

          <span className="experiment-counter">
            EXP. {String(experimentCount).padStart(3, '0')}
          </span>
        </div>


        {/* STAGE */}

        <div
          className="playground-stage"
          ref={stageRef}
          onPointerMove={handleMouseMove}
          onPointerLeave={handleMouseLeave}
        >

          <ParticleField />

          <div className="stage-glow" />

          <AnimatePresence mode="wait">

            <motion.div
              key={`${activeMode}-${shuffle}`}
              className={`playground-visual ${activeMode.toLowerCase()}-mode`}
              initial={{
                opacity: 0,
                scale: 0.94,
                filter: 'blur(12px)',
              }}
              animate={{
                opacity: 1,
                scale: 1,
                filter: 'blur(0px)',
              }}
              exit={{
                opacity: 0,
                scale: 0.96,
                filter: 'blur(8px)',
              }}
              transition={{ duration: 0.5 }}
            >

              {/* TYPE LAB */}

              {activeMode === 'TYPE' && (
                <div className="type-art">

                  <span className="type-small">
                    IDEAS HAVE NO LIMITS
                  </span>

                  <motion.h3
                    style={{
                      x: smoothX,
                      y: smoothY,
                    }}
                  >
                    THINK
                    <br />
                    <span>DIFFERENT.</span>
                  </motion.h3>

                  <span className="type-index">
                    MOVE YOUR CURSOR TO INTERACT
                  </span>

                </div>
              )}


              {/* COLOR LAB */}

              {activeMode === 'COLOR' && (
                <div className="color-art">

                  <span className="experiment-caption">
                    GENERATIVE COLOR SYSTEM
                  </span>

                  <motion.div
                    className="color-orb"
                    animate={{
                      rotate: 360,
                      scale: [1, 1.08, 1],
                      background: [
                        `linear-gradient(135deg, ${palette[0]}, ${palette[1]})`,
                        `linear-gradient(225deg, ${palette[1]}, ${palette[0]})`,
                        `linear-gradient(135deg, ${palette[0]}, ${palette[1]})`,
                      ],
                    }}
                    transition={{
                      rotate: {
                        duration: 18,
                        repeat: Infinity,
                        ease: 'linear',
                      },
                      scale: {
                        duration: 3,
                        repeat: Infinity,
                      },
                      background: {
                        duration: 4,
                        repeat: Infinity,
                      },
                    }}
                  />

                  <div className="color-palette">
                    {palette.map((color) => (
                      <button
                        key={color}
                        className="palette-swatch"
                        style={{ background: color }}
                        onClick={() => copyColor(color)}
                        aria-label={`Copy ${color}`}
                      />
                    ))}
                  </div>

                  <span className="color-copy-status">
                    {copied ? (
                      <>
                        <Check size={13} />
                        COPIED TO CLIPBOARD
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        CLICK A COLOR TO COPY HEX
                      </>
                    )}
                  </span>

                </div>
              )}


              {/* MOTION LAB */}

              {activeMode === 'MOTION' && (
                <div className="motion-art">

                  <span className="experiment-caption">
                    PHYSICS / MOVEMENT / FORM
                  </span>

                  <motion.div
                    key={shapeIndex}
                    className={`motion-object ${shapes[shapeIndex]}`}
                    drag
                    dragConstraints={stageRef}
                    dragElastic={0.2}
                    dragMomentum={false}
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    animate={{
                      rotate: [0, 180, 360],
                    }}
                    transition={{
                      duration: 12,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />

                  <span className="motion-hint">
                    GRAB IT. MOVE IT. BREAK THE RULES.
                  </span>

                  <button
                    className="shape-change"
                    onClick={() =>
                      setShapeIndex((prev) => (prev + 1) % shapes.length)
                    }
                  >
                    CHANGE FORM <ArrowUpRight size={14} />
                  </button>

                </div>
              )}


              {/* MEME STUDIO */}

              {activeMode === 'MEME' && (
                <div className="art-mode">

                  <div className="MEME-heading">
                    <span className="experiment-caption">
                      THE INTERNET MEETS CREATIVITY
                    </span>

                    <h3>
                      MEME
                      <br />
                      <span>STUDIO.</span>
                    </h3>
                  </div>

                  <GenerativeArt seed={shuffle} />

                  <span className="art-caption">
                    ORIGINAL HUMOUR / UNEXPECTED ART
                  </span>

                </div>
              )}


              {/* CHAOS MODE */}

              {activeMode === 'CHAOS' && (
                <div className="chaos-art">

                  <span className="experiment-caption">
                    CONTROLLED UNPREDICTABILITY
                  </span>

                  <div className="chaos-composition">

                    <motion.span
                      className="chaos-outline"
                      animate={{
                        rotate: [0, 180, 360],
                        scale: [1, 1.15, 1],
                      }}
                      transition={{
                        duration: 9,
                        repeat: Infinity,
                      }}
                    />

                    <motion.h3
                      key={shuffle}
                      initial={{ opacity: 0, y: 40, rotate: -5 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        rotate: random(-5, 5),
                      }}
                      transition={{ duration: 0.6 }}
                    >
                      NO
                      <br />
                      <span>RULES.</span>
                    </motion.h3>

                    <motion.div
                      className="chaos-shape"
                      animate={{
                        rotate: [0, 360],
                        x: [0, 25, -20, 0],
                      }}
                      transition={{
                        duration: 7,
                        repeat: Infinity,
                      }}
                      style={{
                        background: palette[0],
                      }}
                    />

                  </div>

                  <span className="chaos-caption">
                    MAKE SOMETHING UNEXPECTED.
                  </span>

                </div>
              )}

            </motion.div>

          </AnimatePresence>


          {/* STAGE DECORATION */}

          <span className="stage-corner stage-corner-tl">+</span>
          <span className="stage-corner stage-corner-tr">+</span>
          <span className="stage-corner stage-corner-bl">+</span>
          <span className="stage-corner stage-corner-br">+</span>

          <div className="stage-coordinate">
            RG — 001 / EXPERIMENTAL SPACE
          </div>

        </div>


        {/* CONTROLS */}

        <div className="playground-controls">

          <div className="mode-controls">
            {modes.map((mode, index) => (
              <button
                key={mode}
                className={
                  activeMode === mode
                    ? 'mode-btn active'
                    : 'mode-btn'
                }
                onClick={() => changeMode(mode)}
              >
                <span>0{index + 1}</span>
                {mode}
              </button>
            ))}
          </div>

          <div className="action-controls">

            <button
              className="reset-btn"
              onClick={resetStage}
              aria-label="Reset experiment"
            >
              <RotateCcw size={15} />
            </button>

            <button
              className="shuffle-btn"
              onClick={randomize}
            >
              <Shuffle size={15} />
              GENERATE
              <ArrowUpRight size={15} />
            </button>

          </div>

        </div>


        {/* FOOTER */}

        <div className="playground-footer">
          <span>BUILT FOR THE CURIOUS.</span>

          <span>
            FIVE EXPERIMENTS / ONE CREATIVE MIND
            <ArrowUpRight size={15} />
          </span>
        </div>

      </div>

    </section>
  );
}

export default Playground;