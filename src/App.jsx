import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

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

    console.table(data);
setArtworks(data || []);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // LOGIN
  const handleLogin = async (event) => {
    event.preventDefault();

    setMessage('Signing in...');

    const { data, error } = await supabase.auth.signInWithPassword({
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

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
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
          !['youtube.com', 'www.youtube.com', 'youtu.be', 'm.youtube.com'].includes(
            parsedUrl.hostname
          )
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
            youtube_url: category === 'Music' ? youtubeUrl.trim() : null,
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

    if (editCategory === 'Music' && !editYoutubeUrl.trim()) {
      setMessage('Please enter the YouTube video URL.');
      return;
    }

    if (editCategory === 'Music') {
      try {
        const parsedUrl = new URL(editYoutubeUrl.trim());

        if (
          !['youtube.com', 'www.youtube.com', 'youtu.be', 'm.youtube.com'].includes(
            parsedUrl.hostname
          )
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
          editCategory === 'Music' ? editYoutubeUrl.trim() : null,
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
      : artworks.filter((art) => art.category === activeCategory);

  // DASHBOARD STATISTICS
  const totalProjects = artworks.length;

  const totalCategories = new Set(
    artworks.map((art) => art.category)
  ).size;

  const latestProject = artworks[0]?.title || 'No uploads yet';

  return (
    <div className="app">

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

            /* LOGIN SCREEN */

            <div className="login-container">

              <div className="guardian-area">

                <div className="guardian-characters">

                  <div
                    className={`crewmate red ${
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

                  <div
                    className={`crewmate yellow ${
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

                  <div
                    className={`crewmate cyan ${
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
                    {showPassword
                      ? <EyeOff size={19} />
                      : <Eye size={19} />}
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

            /* AUTHENTICATED ADMIN */

            <>

              <div className="admin-logged-in">

                <p>
                  Logged in as <strong>{session.user.email}</strong>
                </p>

                <button
                  className="admin-nav-btn"
                  onClick={handleLogout}
                >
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
                  <h3 className="latest-project">
                    {latestProject}
                  </h3>
                  <p>Most recently uploaded artwork</p>
                </div>

              </div>

              {/* UPLOAD PROJECT FORM */}

              <form
                className="upload-form"
                onSubmit={handleAddProject}
              >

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

                  <div
                    className="admin-project-item"
                    key={art.id}
                  >

                    <div className="admin-project-row">

                      <img
                        src={art.image_url}
                        alt={art.title}
                      />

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

                          <button
                            type="submit"
                            disabled={savingEdit}
                          >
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
          className="hero"
          id="home"
          initial="hidden"
          animate="visible"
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

          {/* STATIC PORTRAIT */}

          <div className="hero-portrait">
            <img
              src="/images/profile.png"
              alt="Portrait of Rajat"
            />
          </div>

          {/* HERO CONTENT */}

          <div className="hero-content">

            <motion.p
              className="eyebrow"
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.7 }}
            >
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
              <span>Visual Stories.</span>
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

            <motion.a
              href="#work"
              className="primary-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.7 }}
            >
              Explore My Work <ArrowUpRight size={18} />
            </motion.a>

          </div>

          {/* BOTTOM TEXT */}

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

          <div className="filter-buttons">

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
              </button>

            ))}

          </div>

          {/* PROJECTS */}

          <div className="artwork-grid">

            {filteredArtworks.map((art, index) => (

              <motion.article
                className="art-card"
                key={art.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                whileHover={{ y: -8 }}
                transition={{
                  duration: 0.6,
                  ease: 'easeOut',
                }}
              >

                {/* ARTWORK IMAGE */}

                <div className="art-image">

                  {art.category === 'Music' && art.youtube_url ? (

                    <a
                      href={art.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="art-image-link"
                      aria-label={`Watch ${art.title} on YouTube`}
                    >

                      <motion.img
                        src={art.image_url}
                        alt={art.title}
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.6 }}
                      />

                      <span className="art-arrow">
                        <ArrowUpRight />
                      </span>

                    </a>

                  ) : (

                    <>
                      <motion.img
                        src={art.image_url}
                        alt={art.title}
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.6 }}
                      />

                      <span className="art-arrow">
                        <ArrowUpRight />
                      </span>
                    </>

                  )}

                </div>

                {/* ARTWORK INFORMATION */}

                <div className="art-info">

                  <div>

                    <h3>

                      {art.category === 'Music' && art.youtube_url ? (

                        <a
                          href={art.youtube_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="music-title-link"
                        >
                          {art.title}
                        </a>

                      ) : (

                        art.title

                      )}

                    </h3>

                    <p>{art.category}</p>

                  </div>

                  <span className="art-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>

                </div>

              </motion.article>

            ))}

          </div>

          {filteredArtworks.length === 0 && (
            <p className="empty-projects">
              No projects in this category yet.
            </p>
          )}

        </section>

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

          <motion.a
            href="mailto:bhandarerajat@email.com"
            className="primary-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
          >
            Get In Touch <ArrowUpRight size={18} />
          </motion.a>

        </motion.section>

      </main>

      {/* FOOTER */}

      <footer>

        <a href="#home" className="logo">
          ROGENO<span> GRAPHICS.</span>
        </a>

        <p>© 2026 Rogeno Graphics. All rights reserved.</p>

        <a
          href="https://instagram.com/"
          target="_blank"
          rel="noreferrer"
        >
          Instagram
        </a>

      </footer>

    </div>
  );
}

export default App;