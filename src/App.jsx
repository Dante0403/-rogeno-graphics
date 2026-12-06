import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import IntroAnimation from './IntroAnimation';
import RGScene from './RGScene';
import Playground from './Playground';
import { FaPinterestP } from 'react-icons/fa';

import {
  ArrowUpRight,
  Pencil,
  Menu,
  X,
  Plus,
  Trash2,
  Upload,
  LayoutDashboard,
  LogOut,
  LoaderCircle,
   Eye,
  EyeOff,
} from 'lucide-react';

import { supabase } from './supabase';
import './App.css';

const categories = [
  'All Projects',
  'Graphic Design',
  'Music',
  'Digital Art',
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All Projects');
  const [selectedProject, setSelectedProject] = useState(null);

  const [artworks, setArtworks] = useState([]);

  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Graphic Design');
  const [youtubeUrl, setYoutubeUrl] = useState('');

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [message, setMessage] = useState('');

  // SCROLL PROGRESS STATE
  const [scrollProgress, setScrollProgress] = useState(0);

  // EDIT PROJECT STATES
  const [editingProject, setEditingProject] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('Graphic Design');
  const [editYoutubeUrl, setEditYoutubeUrl] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // AUTHENTICATION SESSION
  useEffect(() => {
    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error(error);
      }

      setSession(data?.session || null);
      setLoading(false);
    };

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  // FETCH PORTFOLIO PROJECTS
  const fetchProjects = async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('FETCH ERROR:', error);
      setMessage('Unable to load projects.');
      return;
    }

    setArtworks(data || []);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // CUSTOM CURSOR + MAGNETIC INTERACTIONS
  useEffect(() => {
    const cursor = document.querySelector('.custom-cursor');

    if (!cursor) return;

    const finePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    );

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    if (!finePointer.matches || reducedMotion.matches) {
      return;
    }

    document.documentElement.classList.add(
      'custom-cursor-enabled'
    );

    let activeMagnet = null;

    const resetMagnet = () => {
      if (!activeMagnet) return;

      activeMagnet.style.setProperty('--mag-x', '0px');
      activeMagnet.style.setProperty('--mag-y', '0px');

      activeMagnet = null;
    };

    const handlePointerMove = (e) => {
      cursor.style.left = `${e.clientX}px`;
      cursor.style.top = `${e.clientY}px`;

      const target =
        e.target instanceof Element ? e.target : null;

      if (!target) return;

      const interactive = target.closest(
        'a, button, [role="button"]'
      );

      cursor.classList.toggle(
        'is-hovering',
        Boolean(interactive)
      );

      const magnet = target.closest(
        '.hero-magnetic-btn, .hero-secondary-btn'
      );

      if (magnet !== activeMagnet) {
        resetMagnet();
        activeMagnet = magnet;
      }

      if (magnet) {
        const rect = magnet.getBoundingClientRect();

        const x =
          e.clientX - (rect.left + rect.width / 2);

        const y =
          e.clientY - (rect.top + rect.height / 2);

        const moveX = Math.max(
          -10,
          Math.min(10, x * 0.15)
        );

        const moveY = Math.max(
          -8,
          Math.min(8, y * 0.15)
        );

        magnet.style.setProperty(
          '--mag-x',
          `${moveX}px`
        );

        magnet.style.setProperty(
          '--mag-y',
          `${moveY}px`
        );
      }
    };

    const handlePointerLeave = () => {
      cursor.classList.remove('is-hovering');
      resetMagnet();
    };

    document.addEventListener(
      'pointermove',
      handlePointerMove
    );

    document.addEventListener(
      'pointerleave',
      handlePointerLeave
    );

    return () => {
      document.removeEventListener(
        'pointermove',
        handlePointerMove
      );

      document.removeEventListener(
        'pointerleave',
        handlePointerLeave
      );

      resetMagnet();

      document.documentElement.classList.remove(
        'custom-cursor-enabled'
      );
    };
  }, []);

  // SCROLL PROGRESS
  useEffect(() => {
    const handleScroll = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight -
        window.innerHeight;

      const progress =
        scrollableHeight > 0
          ? (window.scrollY / scrollableHeight) * 100
          : 0;

      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    });

    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // LOGIN
  const handleLogin = async (event) => {
    event.preventDefault();

    setMessage('Signing in...');

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (error) {
      console.error('SUPABASE LOGIN ERROR:', error);
      setMessage(error.message);
      return;
    }

    setLoginSuccess(true);
    setSession(data.session);
    setMessage('Login successful!');

    setPassword('');
    setShowPassword(false);

    setTimeout(() => {
      setLoginSuccess(false);
    }, 2500);
  };

  // LOGOUT
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
      return;
    }

    setSession(null);
    setMessage('');
    setAdminOpen(false);
    setPassword('');
    setShowPassword(false);
  };

  // HANDLE IMAGE SELECTION
  const handleFileSelection = (file) => {
    if (!file) return;

    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(
        file.type
      )
    ) {
      setMessage('Please select JPG, PNG or WEBP.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('Image must be smaller than 5 MB.');
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setMessage('');
  };

  // NORMAL FILE INPUT
  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];

    handleFileSelection(file);

    event.target.value = '';
  };

  // DRAG OVER
  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  // DRAG LEAVE
  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  // DROP IMAGE
  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];

    handleFileSelection(file);
  };

  // REMOVE IMAGE PREVIEW
  const removeImagePreview = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(null);
    setImagePreview('');
  };

  // UPLOAD PROJECT
  const handleAddProject = async (event) => {
    event.preventDefault();

    if (!title.trim() || !imageFile) {
      setMessage('Enter a title and select an image.');
      return;
    }

    if (category === 'Music' && !youtubeUrl.trim()) {
      setMessage('Please enter the YouTube video URL.');
      return;
    }

    if (category === 'Music') {
      try {
        const parsedUrl = new URL(youtubeUrl.trim());

        if (
          ![
            'youtube.com',
            'www.youtube.com',
            'youtu.be',
            'm.youtube.com',
          ].includes(parsedUrl.hostname)
        ) {
          setMessage('Please enter a valid YouTube URL.');
          return;
        }
      } catch {
        setMessage('Please enter a valid YouTube URL.');
        return;
      }
    }

    if (!session) {
      setMessage('Please log in first.');
      return;
    }

    setUploading(true);
    setMessage('Uploading artwork...');

    try {
      const fileExtension = imageFile.name.split('.').pop();

      const filePath = `${Date.now()}-${crypto.randomUUID()}.${fileExtension}`;

      const { error: uploadError } = await supabase.storage
        .from('portfolio-images')
        .upload(filePath, imageFile);

      if (uploadError) {
        setMessage(`Upload failed: ${uploadError.message}`);
        return;
      }

      const { data: publicData } = supabase.storage
        .from('portfolio-images')
        .getPublicUrl(filePath);

      const imageUrl = publicData.publicUrl;

      const { error: databaseError } = await supabase
        .from('projects')
        .insert([
          {
            title: title.trim(),
            category,
            image_url: imageUrl,
            image_path: filePath,
            youtube_url:
              category === 'Music' ? youtubeUrl.trim() : null,
          },
        ]);

      if (databaseError) {
        await supabase.storage
          .from('portfolio-images')
          .remove([filePath]);

        setMessage(`Database error: ${databaseError.message}`);
        return;
      }

      setTitle('');
      setCategory('Graphic Design');
      setYoutubeUrl('');
      setImageFile(null);

      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }

      setImagePreview('');

      setMessage('Project uploaded successfully!');

      await fetchProjects();
    } catch (error) {
      console.error('UPLOAD ERROR:', error);
      setMessage('Something went wrong while uploading.');
    } finally {
      setUploading(false);
    }
  };

  // DELETE PROJECT
  const handleDeleteProject = async (project) => {
    const confirmed = window.confirm(
      `Delete "${project.title}" permanently?`
    );

    if (!confirmed) return;

    setMessage('Deleting project...');

    const { error: databaseError } = await supabase
      .from('projects')
      .delete()
      .eq('id', project.id);

    if (databaseError) {
      setMessage(databaseError.message);
      return;
    }

    if (project.image_path) {
      const { error: storageError } = await supabase.storage
        .from('portfolio-images')
        .remove([project.image_path]);

      if (storageError) {
        console.error(storageError);
      }
    }

    setMessage('Project deleted.');

    if (selectedProject?.id === project.id) {
      setSelectedProject(null);
    }

    await fetchProjects();
  };

  // START EDITING PROJECT
  const handleEditProject = (project) => {
    setEditingProject(project.id);
    setEditTitle(project.title);
    setEditCategory(project.category);
    setEditYoutubeUrl(project.youtube_url || '');
    setMessage('');
  };

  // SAVE EDITED PROJECT
  const handleUpdateProject = async (event) => {
    event.preventDefault();

    if (!editTitle.trim()) {
      setMessage('Project title cannot be empty.');
      return;
    }

    if (!session) {
      setMessage('Please log in first.');
      return;
    }

    if (
      editCategory === 'Music' &&
      !editYoutubeUrl.trim()
    ) {
      setMessage('Please enter the YouTube video URL.');
      return;
    }

    if (editCategory === 'Music') {
      try {
        const parsedUrl = new URL(editYoutubeUrl.trim());

        if (
          ![
            'youtube.com',
            'www.youtube.com',
            'youtu.be',
            'm.youtube.com',
          ].includes(parsedUrl.hostname)
        ) {
          setMessage('Please enter a valid YouTube URL.');
          return;
        }
      } catch {
        setMessage('Please enter a valid YouTube URL.');
        return;
      }
    }

    setSavingEdit(true);
    setMessage('Updating project...');

    const { error } = await supabase
      .from('projects')
      .update({
        title: editTitle.trim(),
        category: editCategory,
        youtube_url:
          editCategory === 'Music'
            ? editYoutubeUrl.trim()
            : null,
      })
      .eq('id', editingProject);

    if (error) {
      setMessage(`Update failed: ${error.message}`);
      setSavingEdit(false);
      return;
    }

    setMessage('Project updated successfully!');

    setEditingProject(null);
    setEditTitle('');
    setEditCategory('Graphic Design');
    setEditYoutubeUrl('');

    await fetchProjects();

    setSavingEdit(false);
  };

  // FILTER PROJECTS
  const filteredArtworks =
    activeCategory === 'All Projects'
      ? artworks
      : artworks.filter(
          (art) => art.category === activeCategory
        );

  // DASHBOARD STATISTICS
  const totalProjects = artworks.length;

  const totalCategories = new Set(
    artworks.map((art) => art.category)
  ).size;

  const latestProject =
    artworks[0]?.title || 'No uploads yet';

  return (
    <div className="app">
         <IntroAnimation />

      {/* CUSTOM CURSOR */}
      <div className="custom-cursor" aria-hidden="true">
        <span />
      </div>

      {/* SCROLL PROGRESS BAR */}
      <div className="scroll-progress" aria-hidden="true">
        <div
          className="scroll-progress-bar"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
      
      {/* DESKTOP EXPERIENCE NOTICE */}
<div className="desktop-experience-notice">
  <span className="desktop-notice-dot" />
  <div>
    <strong>BEST EXPERIENCED ON DESKTOP</strong>
    <p>
      Explore Rogeno Graphics on a larger screen
      for the full creative experience.
    </p>
  </div>
</div>

      {/* LOGIN SUCCESS ANIMATION */}
      {loginSuccess && (
        <div className="login-success-overlay">
          <div className="success-content">
            <div className="success-crewmates">
              <div className="success-crewmate red"></div>
              <div className="success-crewmate yellow"></div>
              <div className="success-crewmate cyan"></div>
            </div>

            <h2>
              MISSION <span>ACCOMPLISHED!</span>
            </h2>

            <p>Welcome back, Admin.</p>

            <div className="success-loader"></div>
          </div>
        </div>
      )}

      {/* NAVIGATION */}
      <nav className="navbar">
        <a href="#home" className="logo">
          ROGENO<span> GRAPHICS.</span>
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <div className={`nav-links ${menuOpen ? 'active' : ''}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>
            Home
          </a>

          <a href="#work" onClick={() => setMenuOpen(false)}>
            My Work
          </a>
          <a href="#rogeno-lab" onClick={() => setMenuOpen(false)}>
  Rogeno Lab
</a>

          <a href="#about" onClick={() => setMenuOpen(false)}>
            About
          </a>

          <a href="#contact" onClick={() => setMenuOpen(false)}>
            Contact
          </a>

          <button
            className="admin-nav-btn"
            onClick={() => {
              setAdminOpen(!adminOpen);
              setMenuOpen(false);
              setMessage('');
            }}
          >
            <LayoutDashboard size={15} />
            {adminOpen ? 'Close Admin' : 'Manage Work'}
          </button>
        </div>
      </nav>

      {/* ADMIN DASHBOARD */}
      {adminOpen && (
        <section className="admin-section">
          <div className="admin-header">
            <div>
              <p className="eyebrow">ROGENO CONTROL PANEL</p>

              <h2>
                Admin <span>Dashboard.</span>
              </h2>

              <p>Manage your creative projects.</p>
            </div>

            <button
              className="admin-close"
              onClick={() => setAdminOpen(false)}
              aria-label="Close dashboard"
            >
              <X />
            </button>
          </div>

          {loading ? (
            <p>Checking authentication...</p>
          ) : !session ? (
            <div className="login-container">
              <div className="guardian-area">
                <div className="guardian-characters">
                  {['red', 'yellow', 'cyan'].map((color) => (
                    <div
                      key={color}
                      className={`crewmate ${color} ${
                        password.length > 0 ? 'covering' : ''
                      }`}
                    >
                      <div className="backpack" />
                      <div className="visor">
                        <div className="visor-glare" />
                      </div>
                      <div className="left-hand" />
                      <div className="right-hand" />
                      <div className="leg left-leg" />
                      <div className="leg right-leg" />
                    </div>
                  ))}
                </div>

                <p className="guardian-caption">
                  {password.length > 0
                    ? '🙈 Privacy mode activated!'
                    : '👀 The crew is watching...'}
                </p>
              </div>

              <form
                className="upload-form login-form"
                onSubmit={handleLogin}
              >
                <h3>Admin Login</h3>

                <label>Email</label>

                <input
                  type="email"
                  placeholder="Your admin email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <label>Password</label>

                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    className="show-password-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    title={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                <button type="submit" className="upload-submit">
                  Login to Dashboard
                </button>

                {message && (
                  <p className="admin-message">{message}</p>
                )}
              </form>
            </div>
          ) : (
            <>
              <div className="admin-logged-in">
                <p>
                  Logged in as{' '}
                  <strong>{session.user.email}</strong>
                </p>

                <button className="admin-nav-btn" onClick={handleLogout}>
                  <LogOut size={15} />
                  Logout
                </button>
              </div>

              {/* DASHBOARD STATISTICS */}
              <div className="dashboard-stats">
                <div className="stat-card">
                  <span className="stat-label">TOTAL PROJECTS</span>
                  <h3>{totalProjects}</h3>
                  <p>Creative works uploaded</p>
                </div>

                <div className="stat-card">
                  <span className="stat-label">ACTIVE CATEGORIES</span>
                  <h3>{totalCategories}</h3>
                  <p>Categories with projects</p>
                </div>

                <div className="stat-card">
                  <span className="stat-label">LATEST UPLOAD</span>
                  <h3 className="latest-project">{latestProject}</h3>
                  <p>Most recently uploaded artwork</p>
                </div>
              </div>

              {/* UPLOAD PROJECT FORM */}
              <form className="upload-form" onSubmit={handleAddProject}>
                <label>Project Title</label>

                <input
                  type="text"
                  placeholder="Enter project name"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />

                <label>Project Category</label>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.slice(1).map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                {category === 'Music' && (
                  <div className="form-group">
                    <label>YouTube Video URL</label>

                    <input
                      type="url"
                      placeholder="Paste your YouTube video link"
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      required
                    />
                  </div>
                )}

                <label>Upload Artwork</label>

                <div
                  className={`upload-box ${
                    isDragging ? 'drag-active' : ''
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <Upload size={30} />

                  <span>
                    {imageFile
                      ? imageFile.name
                      : 'Drag & drop your artwork here'}
                  </span>

                  <small>JPG, PNG or WEBP · Maximum 5 MB</small>

                  <label className="browse-file-btn">
                    Browse Files

                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleImageUpload}
                      hidden
                    />
                  </label>
                </div>

                {imagePreview && (
                  <div className="image-preview">
                    <div className="preview-header">
                      <span>ARTWORK PREVIEW</span>
                      <span>LIVE PREVIEW</span>
                    </div>

                    <div className="preview-artwork">
                      <img
                        src={imagePreview}
                        alt="Selected artwork preview"
                      />
                    </div>

                    <div className="preview-footer">
                      <div>
                        <h4>{title || 'Untitled Artwork'}</h4>
                        <p>{category}</p>
                      </div>

                      <button
                        type="button"
                        onClick={removeImagePreview}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="upload-submit"
                  disabled={uploading}
                >
                  {uploading ? (
                    <>
                      <LoaderCircle size={18} />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      Add Project
                    </>
                  )}
                </button>

                {message && (
                  <p className="admin-message">{message}</p>
                )}
              </form>

              {/* PROJECT MANAGEMENT */}
              <div className="admin-projects">
                <h3>Your Projects ({artworks.length})</h3>

                {artworks.length === 0 && (
                  <p>No projects uploaded yet.</p>
                )}

                {artworks.map((art) => (
                  <div className="admin-project-item" key={art.id}>
                    <div className="admin-project-row">
                      <img src={art.image_url} alt={art.title} />

                      <div>
                        <h4>{art.title}</h4>
                        <p>{art.category}</p>
                      </div>

                      <div className="project-actions">
                        <button
                          type="button"
                          onClick={() => handleEditProject(art)}
                          aria-label={`Edit ${art.title}`}
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteProject(art)}
                          aria-label={`Delete ${art.title}`}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                    {editingProject === art.id && (
                      <form
                        className="edit-project-form"
                        onSubmit={handleUpdateProject}
                      >
                        <h4>Edit Project</h4>

                        <label>Project Title</label>

                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          required
                        />

                        <label>Category</label>

                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                        >
                          {categories.slice(1).map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>

                        {editCategory === 'Music' && (
                          <div className="form-group">
                            <label>YouTube Video URL</label>

                            <input
                              type="url"
                              placeholder="Paste your YouTube video link"
                              value={editYoutubeUrl}
                              onChange={(e) =>
                                setEditYoutubeUrl(e.target.value)
                              }
                              required
                            />
                          </div>
                        )}

                        <div className="edit-actions">
                          <button type="submit" disabled={savingEdit}>
                            {savingEdit ? 'Saving...' : 'Save Changes'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingProject(null);
                              setEditTitle('');
                              setEditCategory('Graphic Design');
                              setEditYoutubeUrl('');
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          <p className="admin-notice">
            Your projects and images are stored online using Supabase.
          </p>
        </section>
      )}

      {/* MAIN WEBSITE */}
      <main>
        {/* HERO SECTION */}
        <motion.section
          className="hero hero-interactive"
          id="home"
          initial="hidden"
          animate="visible"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();

            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;

            e.currentTarget.style.setProperty('--pointer-x', x);
            e.currentTarget.style.setProperty('--pointer-y', y);
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.setProperty('--pointer-x', 0.5);
            e.currentTarget.style.setProperty('--pointer-y', 0.5);
          }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.2,
                delayChildren: 0.2,
              },
            },
          }}
        >
          <div className="hero-glow" />
          <div className="hero-grid" />
          <div className="hero-orbit" />

          <motion.div
            className="hero-portrait"
            initial={{ opacity: 0, x: 100, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{
              duration: 1.2,
              ease: 'easeOut',
              delay: 0.5,
            }}
          >
            <img
              src="/images/profile.png"
              alt="Portfolio portrait"
            />
          </motion.div>

          <div className="hero-content">
            <motion.p
              className="eyebrow"
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.7 }}
            >
              <span className="hero-status-dot" />
              INDEPENDENT CREATIVE STUDIO
            </motion.p>

            <motion.h1
              variants={{
                hidden: { opacity: 0, y: 50 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            >
              Ideas into
              <br />
              <span className="hero-gradient-text">
                Visual Stories.
              </span>
            </motion.h1>

            <motion.p
              className="hero-description"
              variants={{
                hidden: { opacity: 0, y: 25 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.8 }}
            >
              A creative studio exploring graphic design,
              music artwork, YouTube thumbnails and
              digital experiences.
            </motion.p>

            <motion.div
              className="hero-actions"
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
            >
              <motion.a
                href="#work"
                className="primary-btn hero-magnetic-btn"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
              >
                Explore My Work
                <ArrowUpRight size={18} />
              </motion.a>

              <a href="#about" className="hero-secondary-btn">
                Discover Studio
              </a>
            </motion.div>

            <motion.div
              className="hero-mini-label"
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1 },
              }}
            >
              DESIGN <span>•</span> MUSIC <span>•</span> DIGITAL ART
            </motion.div>
          </div>

          <motion.div
            className="hero-bottom"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1 },
            }}
            transition={{ duration: 1 }}
          >
            CREATIVE MINDS CREATE DIFFERENT WORLDS.
          </motion.div>

          <div className="hero-scroll-indicator">
            <span />
            SCROLL TO EXPLORE
          </div>
        </motion.section>

        {/* PORTFOLIO SECTION */}
        <section className="work-section" id="work">
          <motion.div
            className="section-heading"
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div>
              <p className="eyebrow">SELECTED CREATIONS</p>

              <h2>
                Featured <span>Work.</span>
              </h2>
            </div>

            <p>
              A collection of visual experiments
              and creative projects.
            </p>
          </motion.div>

          {/* CATEGORY FILTERS */}
          <motion.div
            className="filter-buttons"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {categories.map((item) => (
              <button
                key={item}
                className={
                  activeCategory === item
                    ? 'filter-btn active'
                    : 'filter-btn'
                }
                onClick={() => setActiveCategory(item)}
              >
                {item}

                {activeCategory === item && (
                  <motion.span
                    className="filter-active-line"
                    layoutId="activeFilter"
                    transition={{
                      type: 'spring',
                      stiffness: 350,
                      damping: 30,
                    }}
                  />
                )}
              </button>
            ))}
          </motion.div>

          {/* PROJECT GALLERY */}
          <motion.div className="artwork-grid" layout>
            <AnimatePresence mode="popLayout">
              {filteredArtworks.map((art, index) => (
                <motion.article
                  className="art-card"
                  key={art.id}
                  layout
                  initial={{ opacity: 0, y: 40, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{
                    duration: 0.45,
                    delay: index * 0.06,
                    layout: { duration: 0.4 },
                  }}
                  whileHover={{ y: -8 }}
                >
                  <button
                    type="button"
                    className="art-preview-trigger"
                    onClick={() => setSelectedProject(art)}
                    aria-label={`Preview ${art.title}`}
                  >
                    <div className="art-image">
                      <motion.img
                        src={art.image_url}
                        alt={art.title}
                        loading="lazy"
                        whileHover={{ scale: 1.08 }}
                        transition={{ duration: 0.7 }}
                      />

                      <span className="art-overlay" />

                      <span className="art-arrow">
                        <ArrowUpRight size={22} />
                      </span>

                      <span className="art-view-label">
                        VIEW PROJECT
                      </span>
                    </div>
                  </button>

                  <div className="art-info">
                    <div>
                      <h3>{art.title}</h3>
                      <p>{art.category}</p>
                    </div>

                    <span className="art-number">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>

          {filteredArtworks.length === 0 && (
            <p className="empty-projects">
              No projects in this category yet.
            </p>
          )}

          {/* CINEMATIC PROJECT PREVIEW */}
          <AnimatePresence>
            {selectedProject && (
              <motion.div
                className="project-modal-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedProject(null)}
              >
                <motion.div
                  className="project-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-label={`${selectedProject.title} project preview`}
                  initial={{ opacity: 0, scale: 0.9, y: 30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  transition={{ duration: 0.35 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="project-modal-close"
                    onClick={() => setSelectedProject(null)}
                    aria-label="Close project preview"
                  >
                    <X size={22} />
                  </button>

                  <div className="project-modal-image">
                    <img
                      src={selectedProject.image_url}
                      alt={selectedProject.title}
                    />
                  </div>

                  <div className="project-modal-info">
                    <div>
                      <p className="eyebrow">
                        {selectedProject.category}
                      </p>

                      <h2>{selectedProject.title}</h2>
                    </div>

                    {selectedProject.category === 'Music' &&
                      selectedProject.youtube_url && (
                        <a
                          href={selectedProject.youtube_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="primary-btn"
                        >
                          Watch on YouTube
                          <ArrowUpRight size={18} />
                        </a>
                      )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

               {/* ROGENO LAB - INTERACTIVE 3D EXPERIENCE */}
        <RGScene />

        {/* INTERACTIVE EXPERIMENTS */}
        <Playground />
        {/* ABOUT SECTION */}
        <motion.section
          className="about-section"
          id="about"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8 }}
        >
          <p className="eyebrow">A LITTLE ABOUT ME</p>

          <h2>
            Creativity has
            <br />
            no <span>boundaries.</span>
          </h2>

          <p>
            I'm a creative individual passionate about
            visual storytelling, music, graphic design
            and technology. This space showcases my
            creative journey.
          </p>
        </motion.section>

        {/* CONTACT SECTION */}
        <motion.section
          className="contact-section"
          id="contact"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8 }}
        >
          <p className="eyebrow">HAVE A PROJECT IN MIND?</p>

          <h2>
            Let's create
            <br />
            something <span>great.</span>
          </h2>

          <div className="contact-actions">
            {/* WhatsApp */}
            <motion.a
              href="https://wa.me/919663221451"
              className="primary-btn"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
            >
              Chat on WhatsApp
              <ArrowUpRight size={18} />
            </motion.a>

            {/* Email */}
            <motion.a
              href="mailto:bhandarerajat@email.com"
              className="contact-email-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
            >
              Send an Email
              <ArrowUpRight size={18} />
            </motion.a>
          </div>
        </motion.section>
      </main>

      {/* FOOTER */}
      <footer>
        <a href="#home" className="logo">
          ROGENO<span> GRAPHICS.</span>
        </a>

        <p>
          © 2026 Rogeno Graphics. All rights reserved.
        </p>

        <div className="social-links">

  {/* INSTAGRAM */}
  <motion.a
    href="https://www.instagram.com/rogeno_graphics?utm_source=qr&jplx=MTAxYnhkbDRtbmlkZA=="
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Instagram"
    title="Instagram"
    className="social-icon instagram-icon"
    whileHover={{ scale: 1.2, rotate: -8 }}
    whileTap={{ scale: 0.9 }}
  >
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="18" cy="6" r="1" fill="currentColor" />
    </svg>
  </motion.a>

  {/* PINTEREST */}
  <motion.a
    href="https://pin.it/1XCOjDWDY"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Pinterest"
    title="Pinterest"
    className="social-icon pinterest-icon"
    whileHover={{ scale: 1.2, rotate: -8 }}
    whileTap={{ scale: 0.9 }}
  >
    <FaPinterestP size={19} />
  </motion.a>

  {/* LINKEDIN */}
  <motion.a
    href="https://www.linkedin.com/in/rajat-bhandare-3b53a029a?utm_source=share_via&utm_content=profile&utm_medium=member_android"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="LinkedIn"
    title="LinkedIn"
    className="social-icon linkedin-icon"
    whileHover={{ scale: 1.2, rotate: 8 }}
    whileTap={{ scale: 0.9 }}
  >
    <svg
      width="21"
      height="22"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.35V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124ZM3.555 20.452h3.564V9H3.555v11.452Z" />
    </svg>
  </motion.a>

  {/* YOUTUBE */}
  <motion.a
    href="https://www.youtube.com/@RajatMusicVerse"
    target="_blank"
    rel="noopener noreferrer"
    aria-label="YouTube"
    title="YouTube"
    className="social-icon youtube-icon"
    whileHover={{ scale: 1.2, rotate: 8 }}
    whileTap={{ scale: 0.9 }}
  >
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
    </svg>
  </motion.a>

</div>
      </footer>
    </div>
  );
}

export default App;